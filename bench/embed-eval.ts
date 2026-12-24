// Retrieval evaluation over the notes library, comparing the built-in search
// with embedding and rerank servers on the three question sets of
// bench/builtin-eval.ts (tuning, held-out, terms). Runs the app's own searchLibrary() under each
// configuration, so prompt formats and fusion are exactly what the app does.
//
//   EVAL_GEMMA_URL=http://127.0.0.1:8201/v1 EVAL_QWEN_URL=http://127.0.0.1:8202/v1 \
//   EVAL_RERANK_URL=http://127.0.0.1:8203/v1 npx tsx bench/embed-eval.ts
//
// Any URL left out skips the configurations that need it. EVAL_ONLY="reranker"
// (a substring) runs only the matching configurations, EVAL_SET=held-out one set. EVAL_DUMP=file.json saves
// each question's rank, for paired comparisons.

import {readFileSync, writeFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {resetEncoder} from '../lib/rag/encoder';
import {resetLibraryEmbeddings, searchLibrary, warmLibraryEmbeddings} from '../lib/rag/hybrid';
import {denseRanking, embedPassages, embedQuery, passageForEmbedding, resetNeuralState} from '../lib/rag/neural';
import {getRetriever} from '../lib/rag/load';

interface Item {
  q: string;
  gold: string[];
}

const sets = Object.entries({tuning: 'retrieval-eval', 'held-out': 'retrieval-eval-heldout', terms: 'retrieval-eval-terms'}).map(
  ([name, file]) => ({name, items: JSON.parse(readFileSync(new URL(`./${file}.json`, import.meta.url), 'utf8')) as Item[]}),
);
const chunks = getRetriever().chunks;

interface Config {
  name: string;
  env: Record<string, string>;
  /** Score the embedder alone (dense cosine ranking), without fusion. */
  denseOnly?: boolean;
}

const G = process.env.EVAL_GEMMA_URL;
const Qw = process.env.EVAL_QWEN_URL;
const R = process.env.EVAL_RERANK_URL;
const gemma = (extra: Record<string, string> = {}) => ({LEMMA_EMBED_URL: G!, LEMMA_EMBED_MODEL: 'embeddinggemma-2', ...extra});
const qwen = {LEMMA_EMBED_URL: Qw!, LEMMA_EMBED_MODEL: 'qwen3-embedding-0.6b'};

const configs: Config[] = [
  {name: 'old baseline: LSA + e-means + BM25', env: {LEMMA_SPARSE: 'off'}},
  {name: 'built-in: learned sparse', env: {LEMMA_ENCODER: 'off'}},
  {name: 'built-in: question encoder + sparse', env: {}},
  ...(Qw ? [{name: 'Qwen3-Embedding alone', env: qwen, denseOnly: true}] : []),
  ...(G ? [{name: 'EmbeddingGemma 2 alone, QA task', env: gemma({LEMMA_EMBED_GEMMA_TASK: 'question answering'}), denseOnly: true}] : []),
  ...(G ? [{name: 'EmbeddingGemma 2 alone, search task', env: gemma({LEMMA_EMBED_GEMMA_TASK: 'search result'}), denseOnly: true}] : []),
  ...(G ? [{name: 'EmbeddingGemma 2 alone, search, 256-d', env: gemma({LEMMA_EMBED_GEMMA_TASK: 'search result', LEMMA_EMBED_DIM: '256'}), denseOnly: true}] : []),
  ...(Qw ? [{name: 'app: Qwen3, equal-weight RRF (old)', env: {...qwen, LEMMA_FUSION_WEIGHTS: '1,1,1'}}] : []),
  ...(Qw ? [{name: 'app: Qwen3, dense-first (new)', env: qwen}] : []),
  ...(G ? [{name: 'app: EmbeddingGemma 2, equal-weight RRF (old)', env: {...gemma({LEMMA_EMBED_GEMMA_TASK: 'search result'}), LEMMA_FUSION_WEIGHTS: '1,1,1'}}] : []),
  ...(G ? [{name: 'app: EmbeddingGemma 2, dense-first (new)', env: gemma({LEMMA_EMBED_GEMMA_TASK: 'search result'})}] : []),
  ...(R && Qw ? [{name: 'app: Qwen3, dense-first + reranker', env: {...qwen, LEMMA_RERANK_URL: R}}] : []),
  ...(R && G ? [{name: 'app: EmbeddingGemma 2, dense-first + reranker', env: {...gemma({LEMMA_EMBED_GEMMA_TASK: 'search result'}), LEMMA_RERANK_URL: R}}] : []),
];

const only = process.env.EVAL_ONLY?.toLowerCase();
const selected = only ? configs.filter((c) => c.name.toLowerCase().includes(only)) : configs;

const KEYS = ['LEMMA_EMBED_URL', 'LEMMA_EMBED_MODEL', 'LEMMA_EMBED_DIM', 'LEMMA_EMBED_GEMMA_TASK', 'LEMMA_RERANK_URL', 'LEMMA_FUSION_WEIGHTS', 'LEMMA_SPARSE', 'LEMMA_ENCODER'];

async function rankedIds(cfg: Config, q: string): Promise<string[]> {
  if (cfg.denseOnly) {
    const [qv, vectors] = await Promise.all([
      embedQuery(q),
      embedPassages(chunks.map((c) => passageForEmbedding(`${c.noteTitle} § ${c.heading}`, c.text))),
    ]);
    if (!qv || !vectors) throw new Error('embedding failed');
    return denseRanking(qv, vectors, 20).map(({index}) => chunks[index].id);
  }
  const r = await searchLibrary(q, 20);
  if (cfg.env.LEMMA_EMBED_URL && !r.neural.embedder) throw new Error('embedder was not used');
  if (cfg.env.LEMMA_RERANK_URL && !r.neural.reranker) throw new Error('reranker was not used');
  return r.passages.map((p) => p.chunk.id);
}

const dump: Record<string, number[]> = {};
console.log('| configuration | set | hit@1 | recall@6 | recall@20 | MRR@10 | per question | embed library |');
for (const cfg of selected) {
  for (const k of KEYS) delete process.env[k];
  Object.assign(process.env, cfg.env);
  resetNeuralState();
  resetEncoder();
  resetLibraryEmbeddings();
  let indexMs = 0;
  if (cfg.env.LEMMA_EMBED_URL && !cfg.denseOnly) {
    const t = performance.now();
    await warmLibraryEmbeddings();
    indexMs = performance.now() - t;
  }
  for (const {name, items} of sets) {
    if (process.env.EVAL_SET && process.env.EVAL_SET !== name) continue;
    const ranks: number[] = [];
    const t0 = performance.now();
    for (const it of items) {
      const ids = await rankedIds(cfg, it.q);
      ranks.push(ids.findIndex((id) => it.gold.includes(id)));
    }
    const perQuery = (performance.now() - t0) / items.length;
    dump[`${cfg.name}/${name}`] = ranks;
    const within = (k: number) => `${((100 * ranks.filter((r) => r >= 0 && r < k).length) / items.length).toFixed(1)}%`.padStart(6);
    const mrr = ranks.reduce((sum, r) => sum + (r >= 0 && r < 10 ? 1 / (r + 1) : 0), 0) / items.length;
    console.log(
      `| ${cfg.name.padEnd(40)} | ${name.padEnd(8)} | ${within(1)} | ${within(6)} | ${within(20)} | ${mrr.toFixed(3)} | ${perQuery.toFixed(0).padStart(5)} ms | ${indexMs ? `${(indexMs / 1000).toFixed(1)} s` : '-'} |`,
    );
  }
}
if (process.env.EVAL_DUMP) writeFileSync(process.env.EVAL_DUMP, JSON.stringify(dump));
