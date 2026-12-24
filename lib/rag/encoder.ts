// A small question encoder that runs inside the server: MongoDB's LEAF-IR
// (23M parameters, 8-bit ONNX, arXiv:2509.12539), about 3 ms per question on
// one CPU thread. It was distilled into the vector space of a model five times
// its size, Snowflake's Arctic-embed-m v1.5, which encoded the library offline
// (scripts/encode_library.py). So passages get the better model for free.
//
// Its cosine similarity is blended with the learned sparse score (sparse.ts).
// The blend and the 256 dimensions were chosen on the tuning and terms sets of
// bench/; docs/low-compute-rag.md has the comparison.
//
// Uploads (encodeUploads in hybrid.ts) use the same model for both sides, but
// only on the passages BM25 likes best, when a question is asked.
//
// The model file is fetched at build time (scripts/fetch-encoder.ts). If it or
// the ONNX runtime is missing, or LEMMA_ENCODER=off, search uses the sparse
// index alone.

import {existsSync} from 'node:fs';
import path from 'node:path';
import type {InferenceSession} from 'onnxruntime-node';

export const ENCODER_MODEL = 'mdbr-leaf-ir';
/** Share of the blended library score that comes from the encoder; the rest is sparse. */
const LIBRARY_WEIGHT = 0.8;
/** The question side's prompt; passages have none. */
export const QUERY_PROMPT = 'Represent this sentence for searching relevant passages: ';
const MAX_TOKENS = 512;
const CLS = 101;
const SEP = 102;

/** content/dense/library.json, written by scripts/encode_library.py. */
export interface DenseFile {
  model: string;
  dim: number;
  /** Vectors are signed 8-bit, base64; only their direction matters. */
  passages: {id: string; hash: string; vector: string}[];
}

/** The first `dim` values, scaled to length 1. */
export function unit(v: ArrayLike<number>, dim = v.length): Float32Array {
  const out = new Float32Array(dim);
  let n = 0;
  for (let i = 0; i < dim; i++) n += v[i] * v[i];
  n = Math.sqrt(n) || 1;
  for (let i = 0; i < dim; i++) out[i] = v[i] / n;
  return out;
}

/** Passage vectors in chunk order. */
export class DenseIndex {
  private readonly vectors: Float32Array[];
  private readonly dim: number;

  constructor(file: DenseFile, chunks: {id: string}[]) {
    this.dim = file.dim;
    const byId = new Map(file.passages.map((p) => [p.id, p.vector]));
    this.vectors = chunks.map((c) => unit(new Int8Array(Buffer.from(byId.get(c.id)!, 'base64')), file.dim));
  }

  /** Cosine similarity of every passage to a question vector. */
  scores(question: ArrayLike<number>): Float64Array {
    const q = unit(question, this.dim);
    return Float64Array.from(this.vectors, (v) => {
      let s = 0;
      for (let i = 0; i < q.length; i++) s += q[i] * v[i];
      return s;
    });
  }
}

export function encoderPath(): string {
  return path.join(process.cwd(), 'generated', 'encoder', 'model_quantized.onnx');
}

type Encode = (text: string, tokenize: (text: string) => number[]) => Promise<Float32Array | null>;
let encoder: Promise<Encode | null> | undefined;

async function load(): Promise<Encode | null> {
  if (/^(off|0|false|no)$/i.test(process.env.LEMMA_ENCODER ?? '')) return null;
  try {
    const {InferenceSession: Session, Tensor} = await import('onnxruntime-node');
    const session: InferenceSession = await Session.create(encoderPath(), {intraOpNumThreads: 1, interOpNumThreads: 1});
    return async (text, tokenize) => {
      const ids = [CLS, ...tokenize(text).slice(0, MAX_TOKENS - 2), SEP];
      const row = (value: (id: number) => number) =>
        new Tensor('int64', BigInt64Array.from(ids, (id) => BigInt(value(id))), [1, ids.length]);
      try {
        const out = await session.run(
          {input_ids: row((id) => id), attention_mask: row(() => 1), token_type_ids: row(() => 0)},
          ['sentence_embedding'],
        );
        return out.sentence_embedding.data as Float32Array;
      } catch (error) {
        console.warn('[lemmaslop] question encoder failed, searching without it:', error);
        return null;
      }
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message.split('\n')[0] : error;
    console.warn('[lemmaslop] question encoder unavailable, searching without it:', reason);
    return null;
  }
}

/** Loads the model once per process (about 50 ms). */
export function questionEncoder(): Promise<Encode | null> {
  return (encoder ??= load());
}

/** Loads the model ahead of the first question, if this deployment has it. */
export async function warmEncoder(): Promise<void> {
  if (existsSync(encoderPath())) await questionEncoder();
}

/** For tests: load again on the next call (after changing LEMMA_ENCODER). */
export function resetEncoder() {
  encoder = undefined;
}

/** Shifts and scales scores so the average passage is 0 and the best is 1. */
function spread(scores: Float64Array): Float64Array {
  let max = -Infinity;
  let sum = 0;
  for (const s of scores) {
    max = Math.max(max, s);
    sum += s;
  }
  const mean = sum / scores.length;
  return scores.map((s) => (max > mean ? (s - mean) / (max - mean) : 0));
}

/**
 * Blends encoder scores with sparse or BM25 scores, best passage first.
 * @param matches Passages the other ranking found; the rest count as 0 there.
 * @param weight The encoder's share.
 */
export function blend(
  dense: Float64Array,
  matches: {index: number; score: number}[],
  weight = LIBRARY_WEIGHT,
): {index: number; score: number}[] {
  const lexical = new Float64Array(dense.length);
  for (const {index, score} of matches) lexical[index] = score;
  const d = spread(dense);
  const l = spread(lexical);
  return Array.from(d, (x, index) => ({index, score: weight * x + (1 - weight) * l[index]})).sort(
    (a, b) => b.score - a.score || a.index - b.index,
  );
}
