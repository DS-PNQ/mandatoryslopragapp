// Hybrid retrieval with optional neural stages (see lib/rag/neural.ts):
//
//   library:  one ranking decides the order: neural embeddings when a server is
//             configured, else a small in-process question encoder blended
//             with the learned sparse index (encoder.ts, sparse.ts), else the
//             sparse index alone, which needs no model at query time. LSA + e-means IVF and BM25 only
//             break ties and backfill (weighted RRF, NEURAL_FUSION in
//             retrieve.ts) into 20 candidates, then the cross-encoder reranks
//             them down to k. With neither, LSA and BM25 are fused with equal
//             weights.
//   uploads:  with an embedding server the same, with BM25 as the lexical list;
//             else the question encoder reorders the best BM25 matches.
//
// Why dense-first: on bench/retrieval-eval.json (52 questions) equal-weight
// fusion cut Qwen3-Embedding's hit@1 from 92% to 69%; see bench/fusion-eval.ts.
//
// The same holds for the sparse ranking (bench/builtin-eval.ts): fusing LSA and
// BM25 in at equal weight took its hit@1 from 71% to 62%.
//
// Nothing here needs a server or the network: without the encoder's files the
// app still runs anywhere (Vercel, a laptop, the tests).

import {openings, rankUploads, sendsWhole, uploadSelection, type Attachment, type RankedUploadChunk} from '../uploads/retrieve';
import {blend, ENCODER_MODEL, QUERY_PROMPT, questionEncoder, unit} from './encoder';
import {getDense, getRetriever, getSparse} from './load';
import {cosine, denseRanking, embedConfig, embedPassages, embedQuery, passageForEmbedding, rerankConfig, rerankOrder} from './neural';
import {neuralFusion, type RetrievalResult} from './retrieve';

const CANDIDATES = 20;
/** Off-topic text scored up to 0.94 on whole words; the one evaluation question with no library word, 5.9. */
const SPARSE_FLOOR = 4;
const RRF_K = 60;
/**
 * Upload passages the encoder reads per question, about 20 ms each the first
 * time, and its share of the score. Reading every passage was no better, even
 * with 1,200 of them (docs/low-compute-rag.md).
 */
const UPLOAD_CANDIDATES = 30;
const UPLOAD_WEIGHT = 0.6;

export interface NeuralTrace {
  /** Model name of the embedder, when its ranking was fused in. */
  embedder: string | null;
  /** Model name of the reranker, when it reordered the candidates. */
  reranker: string | null;
}

let libraryVectors: Promise<Float32Array[] | null> | null = null;

/** Embeds the library once per process (163 passages, a second or two on a GPU). */
function libraryEmbeddings(signal?: AbortSignal): Promise<Float32Array[] | null> {
  if (!embedConfig()) return Promise.resolve(null);
  libraryVectors ??= embedPassages(
    getRetriever().chunks.map((c) => passageForEmbedding(`${c.noteTitle} § ${c.heading}`, c.text)),
    signal,
  ).then((v) => {
    if (!v) libraryVectors = null; // try again on a later question
    return v;
  });
  return libraryVectors;
}

/** For tests and the evaluation: forget the embedded library. */
export function resetLibraryEmbeddings() {
  libraryVectors = null;
}

/** Embeds the library ahead of the first question (called at server start). */
export async function warmLibraryEmbeddings(): Promise<void> {
  await libraryEmbeddings();
}

export async function searchLibrary(
  query: string,
  k: number,
  signal?: AbortSignal,
): Promise<RetrievalResult & {neural: NeuralTrace}> {
  const retriever = getRetriever();
  const neural: NeuralTrace = {embedder: null, reranker: null};
  let ranking: {index: number; score: number}[] | undefined;
  if (embedConfig()) {
    const [q, vectors] = await Promise.all([embedQuery(query, signal), libraryEmbeddings(signal)]);
    if (q && vectors) {
      ranking = denseRanking(q, vectors, CANDIDATES);
      neural.embedder = embedConfig()!.model;
    }
  }
  // LEMMA_SPARSE=off compares against LSA + BM25 alone (bench/builtin-eval.ts).
  if (!ranking && process.env.LEMMA_SPARSE !== 'off') {
    // Word pieces make almost any text match something. A question with no library
    // vocabulary must match on whole words, and well, or it is off-topic.
    const familiar = retriever.embed(query).known.length > 0;
    const index = getSparse();
    const sparse = index?.rank(query, retriever.chunks.length, !familiar) ?? [];
    if (index && sparse.length && (familiar || sparse[0].score >= SPARSE_FLOOR)) {
      ranking = sparse;
      const dense = getDense();
      const encode = dense && (await questionEncoder());
      const question = await encode?.(QUERY_PROMPT + query, (text) => index.tokenize(text));
      if (dense && question) {
        ranking = blend(dense.scores(question), sparse);
        neural.embedder = ENCODER_MODEL;
      }
      ranking = ranking.slice(0, CANDIDATES);
    }
  }
  const wide = retriever.search(query, rerankConfig() ? CANDIDATES : k, undefined, ranking, ranking ? neuralFusion() : undefined);
  if (wide.passages.length > 1 && rerankConfig()) {
    const reranked = await rerankOrder(
      query,
      wide.passages,
      (p) => `${p.chunk.noteTitle}, ${p.chunk.heading}\n${p.chunk.text}`,
      signal,
    );
    if (reranked) {
      neural.reranker = rerankConfig()!.model;
      return {
        passages: reranked.slice(0, k).map(({item, score}) => ({...item, rerankScore: score})),
        trace: wide.trace,
        neural,
      };
    }
  }
  return {passages: wide.passages.slice(0, k), trace: wide.trace, neural};
}

/**
 * Reorders the best BM25 matches with the question encoder. Null when it is not
 * available, or when no word of the question is in the uploads: then the
 * openings that BM25 falls back to answer "what is this about?" better.
 */
async function encodeUploads(question: string, attachments: Attachment[], signal?: AbortSignal): Promise<RankedUploadChunk[] | null> {
  const {chunks, bm25, vectors} = uploadSelection(attachments);
  const matches = Array.from(bm25().scores(question), (score, index) => ({index, score}))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, UPLOAD_CANDIDATES);
  const index = getSparse(); // for its tokenizer; both models share a vocabulary
  const encode = index && matches[0]?.score > 0 ? await questionEncoder() : null;
  if (!index || !encode) return null;
  const vector = async (text: string) => {
    const v = await encode(text, (t) => index.tokenize(t));
    return v && unit(v);
  };
  const q = await vector(QUERY_PROMPT + question);
  if (!q) return null;
  const dense = new Float64Array(matches.length);
  for (const [i, m] of matches.entries()) {
    if (signal?.aborted) return null;
    const v = vectors.get(m.index) ?? (await vector(chunks[m.index].text));
    if (!v) return null;
    vectors.set(m.index, v);
    dense[i] = cosine(q, v);
  }
  return blend(dense, matches.map((m, i) => ({index: i, score: m.score})), UPLOAD_WEIGHT).map(({index: i, score}, r) => ({
    ...chunks[matches[i].index],
    score,
    rank: r + 1,
  }));
}

/**
 * Ranks upload passages. Small selections are still sent whole; larger ones
 * fuse BM25 with neural embeddings, from a server or the question encoder, and
 * are reranked when a server is set.
 */
export async function searchUploads(
  question: string,
  attachments: Attachment[],
  k: number,
  signal?: AbortSignal,
): Promise<{chunks: RankedUploadChunk[]; neural: NeuralTrace}> {
  const neural: NeuralTrace = {embedder: null, reranker: null};
  const lexical = rankUploads(question, attachments, CANDIDATES);
  if (lexical.length === 0 || sendsWhole(attachments)) return {chunks: lexical, neural};

  let candidates = lexical;
  if (embedConfig()) {
    const chunks = uploadSelection(attachments).chunks;
    const [q, vectors] = await Promise.all([
      embedQuery(question, signal),
      embedPassages(chunks.map((c) => passageForEmbedding(`${c.sourceName}, ${c.heading}`, c.text)), signal),
    ]);
    if (q && vectors) {
      neural.embedder = embedConfig()!.model;
      // Same weighting as the library: the dense order decides, BM25 backfills.
      const w = neuralFusion();
      const fused = new Map<number, number>();
      const keyOf = (c: {sourceId: string; heading: string}) => `${c.sourceId}\0${c.heading}`;
      const indexOf = new Map(chunks.map((c, i) => [keyOf(c), i]));
      lexical
        .filter((c) => c.rank !== null)
        .forEach((c, r) => {
          const i = indexOf.get(keyOf(c));
          if (i !== undefined) fused.set(i, (fused.get(i) ?? 0) + w.bm25 / (RRF_K + r + 1));
        });
      denseRanking(q, vectors, CANDIDATES).forEach(({index}, r) => fused.set(index, (fused.get(index) ?? 0) + w.neural / (RRF_K + r + 1)));
      candidates = [...fused.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, CANDIDATES)
        .map(([i, score], r) => ({...chunks[i], score, rank: r + 1}));
    }
  }
  if (!neural.embedder) {
    const encoded = await encodeUploads(question, attachments, signal);
    if (encoded) {
      neural.embedder = ENCODER_MODEL;
      candidates = encoded.slice(0, CANDIDATES);
    } else if (!rerankConfig()) return {chunks: rankUploads(question, attachments, k), neural};
  }

  let picked = candidates.slice(0, k);
  if (rerankConfig() && candidates.length > 1) {
    const reranked = await rerankOrder(question, candidates, (c) => `${c.sourceName}, ${c.heading}\n${c.text}`, signal);
    if (reranked) {
      neural.reranker = rerankConfig()!.model;
      picked = reranked.slice(0, k).map(({item}, r) => ({...item, rank: r + 1}));
    }
  }
  // Keep the opening chunk of each source, as the lexical ranking does.
  const seen = new Set(picked.map((c) => `${c.sourceId}\0${c.heading}`));
  const {chunks} = uploadSelection(attachments);
  for (const c of openings(chunks).map((i) => chunks[i])) {
    if (!seen.has(`${c.sourceId}\0${c.heading}`) && picked.length < k + 2) picked.push({...c, score: 0, rank: null});
  }
  return {chunks: picked, neural};
}
