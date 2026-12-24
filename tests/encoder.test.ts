// The in-process question encoder (lib/rag/encoder.ts). Tests that need the
// model are skipped until `npm run encoder` has fetched it.

import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {afterEach, test} from 'node:test';
import {clearUploadCache, rankUploads, uploadSelection, type Attachment} from '../lib/uploads/retrieve';
import {blend, DenseIndex, ENCODER_MODEL, encoderPath, questionEncoder, resetEncoder, type DenseFile} from '../lib/rag/encoder';
import {searchLibrary, searchUploads} from '../lib/rag/hybrid';
import {getRetriever} from '../lib/rag/load';
import {checkEncoding} from '../lib/rag/sparse';

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
const file: DenseFile = JSON.parse(read('../content/dense/library.json'));
const chunks = getRetriever().chunks;
const skip = existsSync(encoderPath()) ? false : 'encoder not fetched';

afterEach(() => {
  delete process.env.LEMMA_ENCODER;
  resetEncoder();
});

test('the committed passage vectors are complete and current', () => {
  // Fails after a note is edited: run scripts/encode_library.py.
  assert.deepEqual(checkEncoding(file, chunks), {missing: [], stale: []});
  for (const p of file.passages) assert.equal(Buffer.from(p.vector, 'base64').length, file.dim, p.id);
});

test('vectors are compared by direction and longer question vectors are cut', () => {
  const vector = (...v: number[]) => Buffer.from(Int8Array.from(v)).toString('base64');
  const index = new DenseIndex(
    {model: 'test', dim: 2, passages: [{id: 'b', hash: '', vector: vector(0, -5)}, {id: 'a', hash: '', vector: vector(127, 0)}]},
    [{id: 'a'}, {id: 'b'}],
  );
  assert.deepEqual([...index.scores([3, 0, 99])], [1, 0]);
  assert.deepEqual([...index.scores([0, 2, 99])], [0, -1]);
});

test('the blend keeps every passage and lets a strong sparse match break a near tie', () => {
  const order = blend(Float64Array.from([0.5, 0.49, 0.1, 0.1]), [{index: 1, score: 9}]).map((r) => r.index);
  assert.deepEqual(order, [1, 0, 2, 3]);
  // Equal scores on one side must not divide by zero.
  assert.ok(blend(Float64Array.from([0.2, 0.2]), [{index: 0, score: 1}]).every((r) => Number.isFinite(r.score)));
});

test('search falls back to the sparse index when the encoder is off', async () => {
  process.env.LEMMA_ENCODER = 'off';
  assert.equal(await questionEncoder(), null);
  const {passages, neural} = await searchLibrary('Why does the harmonic series diverge?', 6);
  assert.equal(neural.embedder, null);
  assert.equal(passages.length, 6);
});

test('off-topic questions find nothing with the encoder on', {skip}, async () => {
  for (const q of ['quokka husbandry', 'how do I cook rice', 'zzqx vorpal', '\u{1F9EE}', '']) assert.deepEqual((await searchLibrary(q, 6)).passages, [], q);
});

test('a question longer than the model accepts is cut, not refused', {skip}, async () => {
  const {passages, neural} = await searchLibrary('eigenvalue '.repeat(2000), 6);
  assert.equal(neural.embedder, ENCODER_MODEL);
  assert.ok(passages[0].chunk.id.startsWith('linear-algebra-spectral#'));
});

test('retrieval quality with the encoder stays above the measured floor', {skip}, async () => {
  for (const [set, first, six] of [['retrieval-eval', 0.78, 0.98], ['retrieval-eval-heldout', 0.6, 0.9], ['retrieval-eval-terms', 0.9, 1]] as const) {
    const items: {q: string; gold: string[]}[] = JSON.parse(read(`../bench/${set}.json`));
    let h1 = 0, r6 = 0;
    for (const it of items) {
      const rank = (await searchLibrary(it.q, 6)).passages.findIndex((p) => it.gold.includes(p.chunk.id));
      if (rank === 0) h1++;
      if (rank >= 0) r6++;
    }
    assert.ok(h1 / items.length >= first, `${set}: hit@1 ${(h1 / items.length).toFixed(3)} < ${first}`);
    assert.ok(r6 / items.length >= six, `${set}: recall@6 ${(r6 / items.length).toFixed(3)} < ${six}`);
  }
});

/** The library as an uploaded text file: large enough to be ranked, not sent whole. */
const upload: Attachment = {id: 'notes', name: 'notes.txt', kind: 'text', text: chunks.map((c) => c.text).join('\n\n')};

test('uploads are reordered by meaning, reading 30 passages at most', {skip}, async () => {
  clearUploadCache();
  const question = 'Why do the terms 1/n shrink to zero but their total still grows without bound?';
  const first = await searchUploads(question, [upload], 6);
  assert.equal(first.neural.embedder, ENCODER_MODEL);
  // BM25 alone does not have the harmonic series in its first six.
  const harmonic = (c: {rank: number | null; text: string}) => c.rank !== null && /harmonic series/.test(c.text);
  assert.ok(!rankUploads(question, [upload], 6).some(harmonic));
  assert.ok(first.chunks.some(harmonic));
  assert.deepEqual(first.chunks.map((c) => c.rank), [1, 2, 3, 4, 5, 6, null], 'six ranked, then the opening');
  assert.equal(first.chunks[6].heading, 'Part 1');
  const {vectors} = uploadSelection([upload]);
  assert.equal(vectors.size, 30);
  // Asking again reuses the vectors.
  const kept = [...vectors.values()];
  assert.deepEqual((await searchUploads(question, [upload], 6)).chunks, first.chunks);
  assert.deepEqual([...uploadSelection([upload]).vectors.values()].map((v, i) => v === kept[i]), kept.map(() => true));
});

test('uploads keep the BM25 order when the encoder is off or no word matches', async () => {
  const question = 'eigenvalues of a symmetric matrix';
  process.env.LEMMA_ENCODER = 'off';
  const off = await searchUploads(question, [upload], 6);
  assert.equal(off.neural.embedder, null);
  assert.deepEqual(off.chunks, rankUploads(question, [upload], 6));
  delete process.env.LEMMA_ENCODER;
  resetEncoder();
  const none = await searchUploads('quokka husbandry', [upload], 6);
  assert.equal(none.neural.embedder, null);
  assert.deepEqual(none.chunks, rankUploads('quokka husbandry', [upload], 6));
});
