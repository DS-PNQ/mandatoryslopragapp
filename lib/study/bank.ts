// The study bank: hand-written flashcards and multiple-choice questions, one
// file per note in content/study/. They let quiz and flashcard modes work
// without a model, and every item points at the note section it tests, so a
// study session can cite its passages like an answer does.
//
// File format (one per note):
//
//   ---
//   note: series
//   ---
//   ## Geometric series            <- a section heading of that note
//   card: front of the card
//   back: back of the card
//
//   quiz: the question
//   - a wrong choice
//   + the right choice             <- exactly one
//   why: the explanation
//
// Items are separated by blank lines; every field is a single line of
// Markdown with $…$ math.

import {slugify} from '../rag/corpus';

export interface StudyCard {
  id: string;
  /** Chunk id of the note section the card tests (noteId#slug). */
  chunkId: string;
  noteId: string;
  front: string;
  back: string;
}

export interface StudyQuestion {
  id: string;
  chunkId: string;
  noteId: string;
  prompt: string;
  choices: string[];
  answer: number;
  why: string;
}

export interface StudyBank {
  cards: StudyCard[];
  questions: StudyQuestion[];
}

/** Parses one study file. `headings` maps section slugs of the note to chunk ids, for validation. */
export function parseStudyFile(source: string, file = 'study file'): StudyBank & {noteId: string} {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`${file}: missing frontmatter`);
  const noteId = /^note:\s*(\S+)\s*$/m.exec(match[1])?.[1];
  if (!noteId) throw new Error(`${file}: frontmatter lacks note`);

  const cards: StudyCard[] = [];
  const questions: StudyQuestion[] = [];
  for (const part of match[2].split(/^## /m).slice(1)) {
    const nl = part.indexOf('\n');
    const heading = part.slice(0, nl).trim();
    const chunkId = `${noteId}#${slugify(heading)}`;
    const items = part
      .slice(nl + 1)
      .split(/\n\s*\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const item of items) {
      const lines = item.split('\n').map((l) => l.trim());
      const field = (name: string) => lines.find((l) => l.startsWith(`${name}:`))?.slice(name.length + 1).trim();
      const where = `${file} § ${heading}`;
      if (lines[0].startsWith('card:')) {
        const front = field('card');
        const back = field('back');
        if (!front || !back) throw new Error(`${where}: a card needs card: and back:`);
        cards.push({id: `${chunkId}/c${cards.filter((c) => c.chunkId === chunkId).length + 1}`, chunkId, noteId, front, back});
      } else if (lines[0].startsWith('quiz:')) {
        const prompt = field('quiz');
        const why = field('why');
        const choiceLines = lines.filter((l) => /^[+-] /.test(l));
        const answer = choiceLines.findIndex((l) => l.startsWith('+ '));
        if (!prompt || !why) throw new Error(`${where}: a quiz item needs quiz: and why:`);
        if (choiceLines.length < 2 || choiceLines.length > 5) throw new Error(`${where}: a quiz item needs 2 to 5 choices`);
        if (answer < 0 || choiceLines.filter((l) => l.startsWith('+ ')).length !== 1)
          throw new Error(`${where}: a quiz item needs exactly one + choice`);
        questions.push({
          id: `${chunkId}/q${questions.filter((q) => q.chunkId === chunkId).length + 1}`,
          chunkId,
          noteId,
          prompt,
          choices: choiceLines.map((l) => l.slice(2).trim()),
          answer,
          why,
        });
      } else {
        throw new Error(`${where}: an item starts with card: or quiz:, found "${lines[0].slice(0, 40)}"`);
      }
    }
  }
  return {noteId, cards, questions};
}

/** Parses every study file and checks each section against the notes' chunk ids. */
export function buildStudyBank(files: {name: string; source: string}[], chunkIds: Set<string>): StudyBank {
  const bank: StudyBank = {cards: [], questions: []};
  for (const f of files) {
    const parsed = parseStudyFile(f.source, f.name);
    for (const item of [...parsed.cards, ...parsed.questions]) {
      if (!chunkIds.has(item.chunkId)) throw new Error(`${f.name}: no note section matches ${item.chunkId}`);
    }
    bank.cards.push(...parsed.cards);
    bank.questions.push(...parsed.questions);
  }
  return bank;
}
