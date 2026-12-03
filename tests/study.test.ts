// Quiz and flashcard modes: the study bank, the A2UI messages they produce,
// and the session pipeline with and without a model (a local mock of the
// Messages API stands in for Opus, so no key or network is needed).

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer, type IncomingMessage} from 'node:http';
import type {AddressInfo} from 'node:net';
import {Catalog, MessageProcessor} from '@a2ui/web_core';
import {MATH_CATALOG_ID, MATH_COMPONENT_APIS, type QuizState} from '../lib/a2ui/catalog-api';
import {SurfaceWriter, type A2uiMessage} from '../lib/agent/surface-writer';
import {parseStudyFile} from '../lib/study/bank';
import {getStudyBank} from '../lib/study/load';
import {getIndex} from '../lib/rag/load';
import {isMixedTopic, parseStudyReply, pickFromBank, rng, shuffleChoices, study} from '../lib/study/session';

function run(messages: A2uiMessage[]) {
  const errors: unknown[] = [];
  const catalog = new Catalog(MATH_CATALOG_ID, '1.0', MATH_COMPONENT_APIS);
  const processor = new MessageProcessor([catalog], () => {}, {
    errorHandler: (e: unknown) => void errors.push(e),
  } as never);
  processor.processMessages(messages as never);
  return {processor, errors};
}

function clearModels() {
  for (const k of ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'LFM3_BASE_URL', 'OPENROUTER_API_KEY', 'BONSAI_BASE_URL', 'LEMMA_EMBED_URL', 'LEMMA_RERANK_URL'])
    delete process.env[k];
}

test('the study bank covers every note section and every item is well formed', () => {
  const bank = getStudyBank();
  const chunks = new Set(getIndex().chunks.map((c) => c.id));
  assert.ok(bank.cards.length >= chunks.size, 'at least one card per section');
  for (const id of chunks) assert.ok(bank.cards.some((c) => c.chunkId === id), `a card for ${id}`);
  assert.ok(bank.questions.length >= 80);
  for (const q of bank.questions) {
    assert.ok(chunks.has(q.chunkId), q.id);
    assert.ok(q.answer >= 0 && q.answer < q.choices.length, q.id);
    assert.equal(new Set(q.choices).size, q.choices.length, `${q.id} has distinct choices`);
  }
  assert.equal(new Set([...bank.cards, ...bank.questions].map((x) => x.id)).size, bank.cards.length + bank.questions.length, 'ids are unique');
});

test('study files are validated', () => {
  const ok = parseStudyFile('---\nnote: n\n---\n## A b\ncard: f\nback: b\n\nquiz: q\n- x\n+ y\nwhy: w\n');
  assert.equal(ok.cards[0].chunkId, 'n#a-b');
  assert.equal(ok.questions[0].answer, 1);
  assert.throws(() => parseStudyFile('---\nnote: n\n---\n## A\nquiz: q\n- x\n- y\nwhy: w\n'), /exactly one \+/);
  assert.throws(() => parseStudyFile('---\nnote: n\n---\n## A\ncard: f\n'), /card: and back:/);
  assert.throws(() => parseStudyFile('---\nnote: n\n---\n## A\nnonsense\n'), /starts with card: or quiz:/);
});

test('shuffling choices keeps the right answer', () => {
  const q = {prompt: 'p', choices: ['a', 'b', 'c', 'd'], answer: 2, why: 'w'};
  for (let i = 0; i < 20; i++) {
    const s = shuffleChoices(q, rng(`seed${i}`));
    assert.equal(s.choices[s.answer], 'c');
    assert.deepEqual([...s.choices].sort(), ['a', 'b', 'c', 'd']);
  }
});

test('bank picks follow retrieval: retrieved sections first, one per section, then the same notes', () => {
  const {questions} = getStudyBank();
  const picked = pickFromBank(questions, ['series#ratio-and-root-tests', 'series#geometric-series'], 4, rng('x'));
  assert.equal(picked[0].chunkId, 'series#ratio-and-root-tests');
  assert.equal(picked[1].chunkId, 'series#geometric-series');
  assert.ok(picked.every((q) => q.noteId === 'series'));
  assert.equal(new Set(picked.map((q) => q.chunkId)).size, picked.length);
  assert.deepEqual(pickFromBank(questions, [], 4, rng('x')), []);
  // A weaker note that matched only "theorem" waits until the top note is used up.
  const bayes = pickFromBank(questions, ['probability#conditional-probability-and-bayes-theorem', 'derivatives#rolle-s-theorem-and-the-mean-value-theorem'], 3, rng('y'));
  assert.equal(bayes[0].chunkId, 'probability#conditional-probability-and-bayes-theorem');
  assert.ok(bayes.every((q) => q.noteId === 'probability'), bayes.map((q) => q.chunkId).join());
  assert.ok(isMixedTopic('anything') && isMixedTopic('Surprise me!') && !isMixedTopic('eigenvalues'));
});

test('quiz, flashcards and action follow-ups are valid A2UI', () => {
  const messages: A2uiMessage[] = [];
  const w = new SurfaceWriter('study-1', (m) => messages.push(m));
  w.begin('series', 'quiz');
  w.sources([{n: 1, chunkId: 'series#geometric-series', note: 'Series', area: 'Real analysis', section: 1, heading: 'Geometric series', excerpt: '…', fused: 0, denseRank: null, bm25Rank: null, cell: -1}], null);
  const quizId = w.quiz('Quiz: series', [
    {prompt: 'Sum of $\\sum 3^{-n}$?', choices: ['$1$', '$\\frac32$'], answer: 1, why: 'Geometric.', cite: 1, source: 'Series §1'},
    {prompt: 'Does $\\sum 1/n$ converge?', choices: ['Yes', 'No'], answer: 1, why: 'Harmonic.'},
  ]);
  const deckId = w.flashcards('Flashcards: series', [{front: 'Geometric series?', back: '$\\frac1{1-r}$', cite: 1}]);
  w.actions([
    {label: 'Flashcards on series', name: 'study', context: {mode: 'flashcards', topic: 'series'}},
    {label: 'Explain geometric series', name: 'ask', context: {question: 'Explain geometric series'}},
  ]);
  w.finish('done');

  const {processor, errors} = run(messages);
  assert.deepEqual(errors, []);
  const surface = processor.model.surfacesMap.get('study-1')!;
  assert.equal(surface.componentsModel.get(quizId)?.type, 'Quiz');
  assert.equal(surface.componentsModel.get(`${quizId}q1`)?.type, 'QuizItem');
  assert.equal(surface.componentsModel.get(deckId)?.type, 'Flashcards');
  assert.equal(surface.componentsModel.get(`${deckId}c1`)?.type, 'Flashcard');
  const quiz = surface.dataModel.get('/quiz') as QuizState;
  assert.deepEqual(quiz, {total: 2, picks: {}, results: {}, round: 1});
  assert.deepEqual(surface.dataModel.get('/deck/order'), [0]);
  // The renderer records progress by writing into the same data model.
  surface.dataModel.set('/quiz', {...quiz, picks: {q1: 1}, results: {q1: true}});
  assert.equal(surface.dataModel.get('/quiz/results/q1'), true);
});

test('without a model, a quiz comes from the study bank and cites library sections', async () => {
  clearModels();
  const events: any[] = [];
  await study({mode: 'quiz', topic: 'ratio test for series convergence', surfaceId: 'q1'}, (e) => events.push(e));
  const {processor, errors} = run(events.filter((e) => e.type === 'a2ui').map((e) => e.message));
  assert.deepEqual(errors, []);
  const done = events.at(-1);
  assert.equal(done.type, 'done');
  assert.equal(done.mode, 'retrieval-only');
  assert.match(done.transcript, /^\[Quiz on ratio test/);
  const surface = processor.model.surfacesMap.get('q1')!;
  const quiz = surface.dataModel.get('/quiz') as QuizState;
  assert.ok(quiz.total >= 3 && quiz.total <= 6, `quiz has ${quiz.total} questions`);
  const sources = surface.dataModel.get('/sources') as {chunkId: string; n: number}[];
  assert.ok(sources.some((s) => s.chunkId.startsWith('series#')), 'series sections are cited');
  assert.match(String(surface.dataModel.get('/status/text')), /from the study bank/);
});

test('flashcards on "anything" sample the whole bank; an unknown topic explains itself', async () => {
  clearModels();
  const events: any[] = [];
  await study({mode: 'flashcards', topic: 'anything', surfaceId: 'f1', count: 8}, (e) => events.push(e));
  const {processor, errors} = run(events.filter((e) => e.type === 'a2ui').map((e) => e.message));
  assert.deepEqual(errors, []);
  const deck = processor.model.surfacesMap.get('f1')!.dataModel.get('/deck') as {total: number};
  assert.equal(deck.total, 8);

  const none: any[] = [];
  await study({mode: 'quiz', topic: 'zzqx vorpal', surfaceId: 'n1'}, (e) => none.push(e));
  const r = run(none.filter((e) => e.type === 'a2ui').map((e) => e.message));
  assert.deepEqual(r.errors, []);
  assert.equal(r.processor.model.surfacesMap.get('n1')!.dataModel.get('/quiz'), undefined);
  assert.match(String(r.processor.model.surfacesMap.get('n1')!.dataModel.get('/status/text')), /Nothing to study/);
});

test('model replies are parsed leniently but strictly checked', () => {
  const reply = [
    '```jsonl',
    JSON.stringify({t: 'mcq', q: 'Q1', choices: ['a', 'b', 'c'], answer: 2, why: 'w', cite: 1}),
    JSON.stringify({t: 'mcq', q: 'bad index', choices: ['a', 'b'], answer: 5, why: 'w'}),
    JSON.stringify({t: 'mcq', q: 'dupes', choices: ['a', 'a'], answer: 0, why: 'w'}),
    'Here are your questions:',
    JSON.stringify({t: 'mcq', q: 'Q2', choices: ['a', 'b'], answer: 0, why: 'w', cite: 99}),
    '```',
  ].join('\n');
  const items = parseStudyReply('quiz', reply, 3) as {prompt: string; cite?: number}[];
  assert.deepEqual(items.map((i) => i.prompt), ['Q1', 'Q2']);
  assert.equal(items[0].cite, 1);
  assert.equal(items[1].cite, undefined, 'out-of-range citations are dropped');
});

async function readBody(req: IncomingMessage): Promise<any> {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return JSON.parse(raw);
}

test('with a model, the quiz is written from the retrieved passages', async () => {
  clearModels();
  let seen: any = null;
  const lines = [
    {t: 'mcq', q: 'For which $r$ does $\\sum r^n$ converge?', choices: ['$|r|<1$', '$|r|\\le 1$', '$r<1$', 'all $r$'], answer: 0, why: 'Geometric series [1].', cite: 1},
    {t: 'mcq', q: 'What is $\\sum_{n\\ge0} 2^{-n}$?', choices: ['$1$', '$2$', '$\\frac12$'], answer: 1, why: '$\\frac{1}{1-1/2}$.', cite: 1},
    {t: 'mcq', q: 'Does $\\sum 1/n$ converge?', choices: ['Yes', 'No'], answer: 1, why: 'Harmonic series.', cite: 2},
  ];
  const server = createServer(async (req, res) => {
    seen = await readBody(req);
    const sse = (event: string, data: unknown) => `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    const text = lines.map((l) => JSON.stringify(l)).join('\n');
    res.writeHead(200, {'content-type': 'text/event-stream'});
    res.write(sse('message_start', {type: 'message_start', message: {id: 'msg_study', type: 'message', role: 'assistant', model: seen.model, content: [], stop_reason: null, stop_sequence: null, usage: {input_tokens: 10, output_tokens: 0}}}));
    res.write(sse('content_block_start', {type: 'content_block_start', index: 0, content_block: {type: 'text', text: ''}}));
    for (const piece of text.match(/[\s\S]{1,40}/g)!) res.write(sse('content_block_delta', {type: 'content_block_delta', index: 0, delta: {type: 'text_delta', text: piece}}));
    res.write(sse('content_block_stop', {type: 'content_block_stop', index: 0}));
    res.write(sse('message_delta', {type: 'message_delta', delta: {stop_reason: 'end_turn', stop_sequence: null}, usage: {output_tokens: 50}}));
    res.write(sse('message_stop', {type: 'message_stop'}));
    res.end();
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  process.env.ANTHROPIC_API_KEY = 'test-key';
  try {
    const events: any[] = [];
    await study({mode: 'quiz', topic: 'geometric series', surfaceId: 'm1', engine: 'opus', count: 3}, (e) => events.push(e));
    assert.match(seen.system, /exactly 3 multiple-choice questions/);
    assert.match(seen.messages[0].content, /<passage n="1"/);
    assert.match(seen.messages[0].content, /<topic>geometric series<\/topic>/);
    const {processor, errors} = run(events.filter((e) => e.type === 'a2ui').map((e) => e.message));
    assert.deepEqual(errors, []);
    const surface = processor.model.surfacesMap.get('m1')!;
    assert.equal((surface.dataModel.get('/quiz') as QuizState).total, 3);
    assert.equal(surface.componentsModel.get('b1')?.type, 'Quiz');
    assert.equal(surface.componentsModel.get('b1q3')?.type, 'QuizItem');
    assert.equal(events.at(-1).mode, 'model');
    assert.match(String(surface.dataModel.get('/status/text')), /written by Opus 5\.5/);
  } finally {
    server.close();
    clearModels();
  }
});
