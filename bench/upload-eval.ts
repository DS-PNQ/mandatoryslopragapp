// Retrieval evaluation for uploads, through the app's own searchUploads():
//   notes    the library as one uploaded text file, with the 102 paraphrased questions
//   QASPER   questions on research papers with the evidence paragraphs marked by
//            readers (CC BY 4.0, https://huggingface.co/datasets/allenai/qasper),
//            when a qasper-*-v0.3.json file is given; one paper per upload
//
//   npx tsx bench/upload-eval.ts [qasper-test-v0.3.json [papers]]
//   LEMMA_ENCODER=off npx tsx bench/upload-eval.ts ...    BM25 alone
//   LEMMA_EMBED_URL=http://127.0.0.1:8202/v1 LEMMA_EMBED_TIMEOUT_MS=120000 npx tsx ...    an embedding server
//
// hit@k: some evidence is in the first k passages. The opening passage the app
// adds after the ranked six is not counted.

import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {searchUploads} from '../lib/rag/hybrid';
import {getRetriever} from '../lib/rag/load';
import {clearUploadCache, sendsWhole, type Attachment} from '../lib/uploads/retrieve';

interface Doc {
  text: string;
  items: {q: string; evidence: string[]}[];
}

const flat = (s: string) => s.replace(/\s+/g, ' ').trim();
const read = (url: URL | string) => JSON.parse(readFileSync(url, 'utf8'));

function notes(): Doc {
  const chunks = getRetriever().chunks;
  const text = new Map(chunks.map((c) => [c.id, c.text]));
  const items = ['retrieval-eval', 'retrieval-eval-heldout'].flatMap((f): {q: string; gold: string[]}[] => read(new URL(`${f}.json`, import.meta.url)));
  // The start of a section identifies it, in case the upload splitter cut it.
  return {text: chunks.map((c) => c.text).join('\n\n'), items: items.map((i) => ({q: i.q, evidence: i.gold.map((g) => flat(text.get(g)!.split('\n\n')[0]).slice(0, 200))}))};
}

function qasper(file: string, papers: number): Doc[] {
  return Object.values<any>(read(file))
    .slice(0, papers)
    .map((p) => ({
      text: [p.title, p.abstract, ...p.full_text.flatMap((s: any) => [s.section_name, ...s.paragraphs])].map((s) => s?.trim()).filter(Boolean).join('\n\n'),
      items: p.qas.flatMap((qa: any) => {
        const evidence = qa.answers
          .map((a: any) => a.answer.evidence.filter((e: string) => !e.startsWith('FLOAT SELECTED')).map((e: string) => flat(e).slice(0, 200)))
          .find((e: string[]) => e.length);
        return evidence ? [{q: qa.question.trim(), evidence}] : [];
      }),
    }));
}

async function run(name: string, docs: Doc[]) {
  const used = new Set<string>();
  let n = 0, h1 = 0, h6 = 0, mrr = 0, first = 0, later = 0, uploads = 0;
  for (const [i, doc] of docs.entries()) {
    const upload: Attachment = {id: `u${i}`, name: 'upload.txt', kind: 'text', text: doc.text};
    if (sendsWhole([upload]) || doc.items.length === 0) continue;
    uploads++;
    for (const [j, item] of doc.items.entries()) {
      const started = performance.now();
      const {chunks, neural} = await searchUploads(item.q, [upload], 6);
      used.add(neural.embedder ?? 'BM25');
      if (j === 0) first += performance.now() - started;
      else later += performance.now() - started;
      const rank = chunks.findIndex((c) => c.rank !== null && item.evidence.some((e) => flat(c.text).includes(e)));
      n++;
      if (rank === 0) h1++;
      if (rank >= 0) {
        h6++;
        mrr += 1 / (rank + 1);
      }
    }
    if (process.env.EVAL_PROGRESS) console.error(`${name} ${i + 1}/${docs.length}`);
  }
  clearUploadCache();
  const pct = (x: number) => `${((100 * x) / n).toFixed(1)}%`;
  console.log(
    `${name.padEnd(7)} n=${n} on ${uploads} uploads  hit@1 ${pct(h1)}  hit@6 ${pct(h6)}  MRR@6 ${(mrr / n).toFixed(3)}  ` +
      `first question ${(first / uploads).toFixed(0)} ms, later ${(later / Math.max(1, n - uploads)).toFixed(0)} ms  ranked by ${[...used].join(', ')}`,
  );
}

await searchUploads('warm up', [{id: 'w', name: 'w.txt', kind: 'text', text: 'warm up '.repeat(2500)}], 6);
await run('notes', [notes()]);
const [, , file, papers] = process.argv;
if (file) await run('QASPER', qasper(file, Number(papers) || 60));
