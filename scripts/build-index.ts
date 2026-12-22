import {existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {buildIndex} from '../lib/rag/build';
import {parseNote, toChunks} from '../lib/rag/corpus';
import {checkSparse, type SparseFile} from '../lib/rag/sparse';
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

// The learned sparse vectors are committed, not computed here: the build needs no model.
const sparseDir = path.join(root, 'content', 'sparse');
let sparse: SparseFile | null = existsSync(path.join(sparseDir, 'library.json'))
  ? JSON.parse(readFileSync(path.join(sparseDir, 'library.json'), 'utf8'))
  : null;
if (sparse) {
  const {missing, stale} = checkSparse(sparse, chunks);
  if (stale.length) console.warn(`sparse: ${stale.length} passages changed since they were encoded; run scripts/encode_sparse.py`);
  if (missing.length) {
    console.warn(`sparse: off, ${missing.length} passages have no encoding (${missing[0]}, ...); run scripts/encode_sparse.py`);
    sparse = null;
  }
}
writeFileSync(
  path.join(outDir, 'sparse.json'),
  JSON.stringify(sparse && {file: sparse, vocab: readFileSync(path.join(sparseDir, 'vocab.txt'), 'utf8').trimEnd().split('\n')}),
);

const t = index.training;
console.log(
  `index: ${files.length} notes, ${t.n} passages, ${index.vocab.length} terms, LSA rank ${t.d}\n` +
    `e-means: k=${t.k} T=${t.epochs} B=${t.batchSize} alpha0=${t.alpha0.toFixed(3)} updates=${t.updates} ` +
    `revived=${t.revived} mse=${t.finalLoss.toFixed(4)} (Lloyd@25 ${t.lloydLoss25.toFixed(4)}) in ${ms} ms\n` +
    `study: ${bank.cards.length} flashcards and ${bank.questions.length} quiz questions from ${studyFiles.length} files\n` +
    `sparse: ${sparse ? `${sparse.passages.length} passages encoded by ${sparse.model}` : 'off'}`,
);
