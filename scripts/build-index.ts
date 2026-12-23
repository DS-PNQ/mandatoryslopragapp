import {existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {buildIndex} from '../lib/rag/build';
import {parseNote, toChunks} from '../lib/rag/corpus';
import type {DenseFile} from '../lib/rag/encoder';
import {checkEncoding, type SparseFile} from '../lib/rag/sparse';
import {buildStudyBank} from '../lib/study/bank';

const root = process.cwd();
const notesDir = path.join(root, 'content', 'notes');
const studyDir = path.join(root, 'content', 'study');
const outDir = path.join(root, 'generated');

const files = readdirSync(notesDir)
  .filter((f) => f.endsWith('.md'))
  .sort();
const chunks = files.flatMap((f) => toChunks(parseNote(readFileSync(path.join(notesDir, f), 'utf8'))));

const started = performance.now();
const index = buildIndex(chunks);
const ms = Math.round(performance.now() - started);

mkdirSync(outDir, {recursive: true});
writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(index));

// The study bank (flashcards and quiz questions), checked against the notes' sections.
const studyFiles = readdirSync(studyDir)
  .filter((f) => f.endsWith('.md'))
  .sort()
  .map((name) => ({name, source: readFileSync(path.join(studyDir, name), 'utf8')}));
const bank = buildStudyBank(studyFiles, new Set(chunks.map((c) => c.id)));
writeFileSync(path.join(outDir, 'study.json'), JSON.stringify(bank));

// The passages' sparse and dense encodings are committed, not computed here: the
// build needs no model.
function encoding<T extends {passages: {id: string; hash: string}[]}>(kind: 'sparse' | 'dense'): T | null {
  const file = path.join(root, 'content', kind, 'library.json');
  if (!existsSync(file)) return null;
  const data: T = JSON.parse(readFileSync(file, 'utf8'));
  const {missing, stale} = checkEncoding(data, chunks);
  if (stale.length) console.warn(`${kind}: ${stale.length} passages changed since they were encoded; run scripts/encode_library.py`);
  if (missing.length === 0) return data;
  console.warn(`${kind}: off, ${missing.length} passages have no encoding (${missing[0]}, ...); run scripts/encode_library.py`);
  return null;
}
const sparse = encoding<SparseFile>('sparse');
const vocab = () => readFileSync(path.join(root, 'content', 'sparse', 'vocab.txt'), 'utf8').trimEnd().split('\n');
writeFileSync(path.join(outDir, 'sparse.json'), JSON.stringify(sparse && {file: sparse, vocab: vocab()}));
const dense = encoding<DenseFile>('dense');
writeFileSync(path.join(outDir, 'dense.json'), JSON.stringify(dense));

const t = index.training;
console.log(
  `index: ${files.length} notes, ${t.n} passages, ${index.vocab.length} terms, LSA rank ${t.d}\n` +
    `e-means: k=${t.k} T=${t.epochs} B=${t.batchSize} alpha0=${t.alpha0.toFixed(3)} updates=${t.updates} ` +
    `revived=${t.revived} mse=${t.finalLoss.toFixed(4)} (Lloyd@25 ${t.lloydLoss25.toFixed(4)}) in ${ms} ms\n` +
    `study: ${bank.cards.length} flashcards and ${bank.questions.length} quiz questions from ${studyFiles.length} files\n` +
    `sparse: ${sparse ? `${sparse.passages.length} passages encoded by ${sparse.model}` : 'off'}\n` +
    `dense: ${dense ? `${dense.passages.length} vectors by ${dense.model}` : 'off'}`,
);
