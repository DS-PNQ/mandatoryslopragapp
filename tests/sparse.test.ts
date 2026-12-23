import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {searchLibrary} from '../lib/rag/hybrid';
import {getRetriever} from '../lib/rag/load';
import {checkEncoding, SparseIndex, type SparseFile} from '../lib/rag/sparse';
import {wordpiece} from '../lib/rag/wordpiece';

// These tests cover the sparse index alone; tests/encoder.test.ts adds the encoder.
process.env.LEMMA_ENCODER = 'off';

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
const file: SparseFile = JSON.parse(read('../content/sparse/library.json'));
const vocabList = read('../content/sparse/vocab.txt').trimEnd().split('\n');
const vocab = new Map(vocabList.map((t, i) => [t, i]));
const chunks = getRetriever().chunks;

test('WordPiece matches the Hugging Face tokenizer on every evaluation question', () => {
  // Ids written by transformers' AutoTokenizer for the document encoder.
  const reference: Record<string, number[]> = JSON.parse(read('./fixtures/wordpiece.json'));
  assert.equal(Object.keys(reference).length, 114);
  for (const [text, ids] of Object.entries(reference)) assert.deepEqual(wordpiece(text, vocab), ids, text);
});

test('WordPiece handles accents, unknown characters, empty and over-long input', () => {
  const tokens = (s: string) => wordpiece(s, vocab).map((i) => vocabList[i]);
  assert.deepEqual(tokens('Bézout'), tokens('bezout'));
  assert.deepEqual(tokens(''), []);
  assert.deepEqual(tokens('\u{1F9EE}'), []);
  assert.deepEqual(tokens('a'.repeat(101)), []);
});

test('the committed encoding is complete and current', () => {
  // Fails after a note is edited: run scripts/encode_library.py.
  assert.deepEqual(checkEncoding(file, chunks), {missing: [], stale: []});
  assert.equal(file.passages.length, chunks.length);
});

test('an edited passage is reported as stale and a new one as missing', () => {
  const edited = [{...chunks[0], text: `${chunks[0].text} More.`}, {...chunks[1], id: 'new#passage'}];
  assert.deepEqual(checkEncoding(file, edited), {stale: [chunks[0].id], missing: ['new#passage']});
});

test('scores are the sum of idf x weight over shared tokens', () => {
  const tiny = new SparseIndex(
    {
      vocab: ['tree', 'graph', 'the'],
      file: {model: 'test', scale: 0.5, idf: {0: 2, 1: 3}, passages: [
        {id: chunks[0].id, hash: '', terms: [0, 1], weights: [2, 4]},
        {id: chunks[1].id, hash: '', terms: [0], weights: [10]},
      ]},
    },
    chunks.slice(0, 2),
  );
  assert.deepEqual(tiny.rank('tree tree'), [{index: 1, score: 10}, {index: 0, score: 2}]);
  assert.deepEqual(tiny.rank('graph'), [{index: 0, score: 6}]);
  assert.deepEqual(tiny.rank('the unknown'), []);
});

test('the library is searched by meaning without a model', async () => {
  // Shares no content word with the passage's own title.
  const {passages, neural} = await searchLibrary('Does 1 + 1/2 + 1/3 + ... converge?', 6);
  assert.equal(neural.embedder, null);
  assert.ok(passages.some((p) => p.chunk.id === 'series#divergence-test-and-the-harmonic-series'));
});

test('off-topic questions find nothing', async () => {
  for (const q of ['quokka husbandry', 'how do I cook rice', 'zzqx vorpal', 'asdfgh qwerty', 'photosynthesis', '']) assert.deepEqual((await searchLibrary(q, 6)).passages, [], q);
});

test('retrieval quality stays above the measured floor', async () => {
  for (const [set, floor] of [['retrieval-eval', 0.92], ['retrieval-eval-heldout', 0.78], ['retrieval-eval-terms', 1]] as const) {
    const items: {q: string; gold: string[]}[] = JSON.parse(read(`../bench/${set}.json`));
    let hits = 0;
    for (const it of items) if ((await searchLibrary(it.q, 6)).passages.some((p) => it.gold.includes(p.chunk.id))) hits++;
    assert.ok(hits / items.length >= floor, `${set}: recall@6 ${(hits / items.length).toFixed(3)} < ${floor}`);
  }
});
