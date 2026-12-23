// Retrieval evaluation of the built-in path (no servers), on three sets:
//   tuning    52 paraphrased questions on the original notes (bench/retrieval-eval.json)
//   held-out  50 on the ten newer notes, written before any tuning
//   terms     12 names and acronyms
//
//   npx tsx bench/builtin-eval.ts                      question encoder + sparse index
//   LEMMA_ENCODER=off npx tsx bench/builtin-eval.ts    sparse index alone
//   LEMMA_SPARSE=off npx tsx bench/builtin-eval.ts     LSA + BM25

import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {searchLibrary} from '../lib/rag/hybrid';

const SETS = [
  ['tuning', 'retrieval-eval.json'],
  ['held-out', 'retrieval-eval-heldout.json'],
  ['terms', 'retrieval-eval-terms.json'],
] as const;

await searchLibrary('warm up', 6);
for (const [name, file] of SETS) {
  const items: {q: string; gold: string[]}[] = JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
  let h1 = 0, r6 = 0, mrr = 0;
  const misses: string[] = [];
  const started = performance.now();
  for (const it of items) {
    const {passages} = await searchLibrary(it.q, 20);
    const rank = passages.findIndex((p) => it.gold.includes(p.chunk.id));
    if (rank === 0) h1++;
    if (rank >= 0 && rank < 6) r6++;
    else misses.push(it.q);
    if (rank >= 0 && rank < 10) mrr += 1 / (rank + 1);
  }
  const ms = (performance.now() - started) / items.length;
  const n = items.length;
  console.log(`${name.padEnd(9)} n=${n}  hit@1 ${((100 * h1) / n).toFixed(1)}%  recall@6 ${((100 * r6) / n).toFixed(1)}%  MRR@10 ${(mrr / n).toFixed(3)}  ${ms.toFixed(2)} ms/query`);
  if (process.env.EVAL_MISSES) for (const m of misses) console.log(`    missed: ${m}`);
}
