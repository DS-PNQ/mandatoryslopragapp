// Learned sparse retrieval with no model at query time ("inference-free",
// arXiv:2411.04403). A document encoder ran once, offline, over every library
// passage (scripts/encode_library.py) and gave it weights on vocabulary terms,
// including terms the passage never uses. A question is only split into
// WordPiece tokens; its score for a passage is the sum of idf x weight over the
// tokens they share.

import {createHash} from 'node:crypto';
import type {Chunk} from './types';
import {wordpiece} from './wordpiece';

/** content/sparse/library.json, written by scripts/encode_library.py. */
export interface SparseFile {
  model: string;
  /** Weights are stored as 0-255; multiply by this. */
  scale: number;
  /** Token id -> inverse document frequency, for tokens some passage uses. */
  idf: Record<string, number>;
  passages: {id: string; hash: string; terms: number[]; weights: number[]}[];
}

export interface SparseIndexFile {
  file: SparseFile;
  vocab: string[];
}

/** Must match passage_text() in scripts/encode_library.py. */
export function sparsePassageText(c: Pick<Chunk, 'noteTitle' | 'heading' | 'text'>): string {
  return `${c.noteTitle} § ${c.heading}\n${c.text}`;
}

/** Passages with no encoding, and passages edited since they were encoded. */
export function checkEncoding(file: {passages: {id: string; hash: string}[]}, chunks: Chunk[]): {missing: string[]; stale: string[]} {
  const hashes = new Map(file.passages.map((p) => [p.id, p.hash]));
  const missing: string[] = [];
  const stale: string[] = [];
  for (const c of chunks) {
    const hash = hashes.get(c.id);
    if (hash === undefined) missing.push(c.id);
    else if (hash !== createHash('sha256').update(sparsePassageText(c)).digest('hex').slice(0, 16)) stale.push(c.id);
  }
  return {missing, stale};
}

export class SparseIndex {
  private readonly vocab: Map<string, number>;
  /** Token id -> [passage, idf x weight][]. */
  private readonly postings = new Map<number, [number, number][]>();
  private readonly n: number;

  constructor({file, vocab}: SparseIndexFile, chunks: Chunk[]) {
    this.vocab = new Map(vocab.map((t, i) => [t, i]));
    this.n = chunks.length;
    const position = new Map(chunks.map((c, i) => [c.id, i]));
    for (const p of file.passages) {
      const doc = position.get(p.id);
      if (doc === undefined) continue;
      p.terms.forEach((t, i) => {
        const score = (file.idf[t] ?? 0) * p.weights[i] * file.scale;
        const list = this.postings.get(t);
        if (list) list.push([doc, score]);
        else this.postings.set(t, [[doc, score]]);
      });
    }
  }

  tokenize(text: string, wholeWords = false): number[] {
    return wordpiece(text, this.vocab, wholeWords);
  }

  /**
   * Best passages first, as chunk indices; empty when no token is known.
   * @param wholeWords Ignore words the vocabulary only knows in pieces.
   */
  rank(query: string, limit = 20, wholeWords = false): {index: number; score: number}[] {
    const scores = new Float64Array(this.n);
    for (const t of new Set(this.tokenize(query, wholeWords))) {
      for (const [doc, s] of this.postings.get(t) ?? []) scores[doc] += s;
    }
    return Array.from(scores, (score, index) => ({index, score}))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .slice(0, limit);
  }
}
