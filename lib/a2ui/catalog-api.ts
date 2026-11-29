// Component APIs for the math answer catalog. Shared by the agent (which emits
// A2UI v1.0 messages using these names) and the React renderer (which
// implements them). No React imports here so the server and tests can use it.

import {z} from 'zod';
import {CommonSchemas} from '@a2ui/web_core/v1_0';

export const MATH_CATALOG_ID = 'https://lemmaslop.local/a2ui/catalogs/math/v1/catalog.json';

const Markdown = CommonSchemas.DynamicString.describe(
  'Markdown with inline math in $...$ and display math in $$...$$. Cite passages as [1], [2].',
);

export const PageApi = {
  name: 'Page',
  schema: z
    .object({
      body: CommonSchemas.ChildList.describe('Answer content, top to bottom.'),
      margin: CommonSchemas.ChildList.describe('Shown under the reply: the sources it drew on.'),
    })
    .strict(),
};

export const STUDY_MODES = ['quiz', 'flashcards'] as const;
export type StudyMode = (typeof STUDY_MODES)[number];

export const QuestionApi = {
  name: 'Question',
  schema: z
    .object({
      text: CommonSchemas.DynamicString,
      mode: z.enum(STUDY_MODES).optional().describe('Set when the turn is a study session rather than a question.'),
    })
    .strict(),
};

export const StatusApi = {
  name: 'Status',
  schema: z
    .object({
      text: CommonSchemas.DynamicString,
      busy: CommonSchemas.DynamicBoolean.optional(),
    })
    .strict(),
};

export const ProseApi = {
  name: 'Prose',
  schema: z.object({markdown: Markdown}).strict(),
};

export const EquationApi = {
  name: 'Equation',
  schema: z
    .object({
      tex: CommonSchemas.DynamicString.describe('Display-mode LaTeX without surrounding $$.'),
      number: CommonSchemas.DynamicString.optional().describe('Equation number shown in the margin, e.g. "1".'),
    })
    .strict(),
};

export const DerivationApi = {
  name: 'Derivation',
  allowedChildren: ['Step'],
  schema: z
    .object({
      title: CommonSchemas.DynamicString.optional(),
      steps: CommonSchemas.ChildList,
    })
    .strict(),
};

export const StepApi = {
  name: 'Step',
  allowedParents: ['Derivation'],
  schema: z
    .object({
      markdown: Markdown,
      tex: CommonSchemas.DynamicString.optional().describe('Optional display equation for this step.'),
    })
    .strict(),
};

export const STATEMENT_KINDS = ['Theorem', 'Definition', 'Lemma', 'Corollary', 'Proposition', 'Example', 'Remark'] as const;

export const StatementApi = {
  name: 'Statement',
  schema: z
    .object({
      kind: z.enum(STATEMENT_KINDS),
      title: CommonSchemas.DynamicString.optional(),
      markdown: Markdown,
      cite: CommonSchemas.DynamicString.optional().describe('Citation marker such as "2".'),
    })
    .strict(),
};

export const CaveatApi = {
  name: 'Caveat',
  schema: z.object({markdown: Markdown}).strict(),
};

export const SourcesApi = {
  name: 'Sources',
  schema: z
    .object({
      items: CommonSchemas.DynamicValue.describe('Bound to the retrieved passages, e.g. {"@path": "/sources"}.'),
    })
    .strict(),
};

export const FollowUpsApi = {
  name: 'FollowUps',
  allowedChildren: ['FollowUp'],
  schema: z.object({items: CommonSchemas.ChildList}).strict(),
};

export const FollowUpApi = {
  name: 'FollowUp',
  allowedParents: ['FollowUps'],
  schema: z
    .object({
      label: CommonSchemas.DynamicString,
      action: CommonSchemas.Action,
    })
    .strict(),
};

export const AnimationApi = {
  name: 'Animation',
  schema: z
    .object({
      title: CommonSchemas.DynamicString.optional(),
      data: CommonSchemas.DynamicValue.describe('Bound to the render state, e.g. {"@path": "/anims/b4"}.'),
    })
    .strict(),
};

// Study mode. The agent sends the questions and cards; the renderer keeps the
// learner's progress in the surface's data model (under the path bound to
// `state`), so the score and the deck position are ordinary A2UI data.

export const QuizApi = {
  name: 'Quiz',
  allowedChildren: ['QuizItem'],
  schema: z
    .object({
      title: CommonSchemas.DynamicString.optional(),
      items: CommonSchemas.ChildList,
      state: CommonSchemas.DynamicValue.describe('Bound to the quiz progress, e.g. {"@path": "/quiz"}.'),
    })
    .strict(),
};

export const QuizItemApi = {
  name: 'QuizItem',
  allowedParents: ['Quiz'],
  schema: z
    .object({
      qid: CommonSchemas.DynamicString.describe('Stable key of this question within the quiz, e.g. "q1".'),
      prompt: Markdown,
      choices: CommonSchemas.DynamicStringList.describe('Markdown choices, two to five.'),
      answer: CommonSchemas.DynamicNumber.describe('Index of the correct choice.'),
      explanation: Markdown,
      cite: CommonSchemas.DynamicString.optional(),
      source: CommonSchemas.DynamicString.optional().describe('Where the question comes from, e.g. "Series §1".'),
      state: CommonSchemas.DynamicValue.describe('Bound to the same quiz progress as the parent Quiz.'),
      action: CommonSchemas.Action.optional().describe('Asks for an explanation of this question.'),
    })
    .strict(),
};

export const FlashcardsApi = {
  name: 'Flashcards',
  allowedChildren: ['Flashcard'],
  schema: z
    .object({
      title: CommonSchemas.DynamicString.optional(),
      cards: CommonSchemas.ChildList,
      state: CommonSchemas.DynamicValue.describe('Bound to the deck progress, e.g. {"@path": "/deck"}.'),
    })
    .strict(),
};

export const FlashcardApi = {
  name: 'Flashcard',
  allowedParents: ['Flashcards'],
  schema: z
    .object({
      front: Markdown,
      back: Markdown,
      cite: CommonSchemas.DynamicString.optional(),
      source: CommonSchemas.DynamicString.optional(),
      state: CommonSchemas.DynamicValue.describe('Bound to the same deck progress as the parent Flashcards.'),
      action: CommonSchemas.Action.optional().describe('Asks for an explanation of this card.'),
    })
    .strict(),
};

export const MATH_COMPONENT_APIS = [
  PageApi,
  QuestionApi,
  StatusApi,
  ProseApi,
  EquationApi,
  DerivationApi,
  StepApi,
  StatementApi,
  CaveatApi,
  SourcesApi,
  FollowUpsApi,
  FollowUpApi,
  AnimationApi,
  QuizApi,
  QuizItemApi,
  FlashcardsApi,
  FlashcardApi,
];

/** Shape of one entry in the `/sources` data model array. */
export interface SourceEntry {
  n: number;
  chunkId: string;
  note: string;
  area: string;
  section: number;
  heading: string;
  excerpt: string;
  fused: number;
  denseRank: number | null;
  bm25Rank: number | null;
  /** e-means cell for library passages, -1 for uploads. */
  cell: number;
  /** Where the passage came from. Absent means the notes library. */
  origin?: 'library' | 'upload';
  /** For uploads: pdf, docx, doc, text or image. */
  kind?: string;
}

/** Shape of an `/anims/<id>` data model entry. */
export interface AnimationEntry {
  status: 'rendering' | 'ready' | 'failed' | 'unavailable';
  code: string;
  /** Video URL once ready. */
  src?: string;
  /** Still of the final frame, shown before the video plays. */
  poster?: string;
  /** WebVTT captions of the narration. */
  captions?: string;
  /** The spoken lines, shown as a transcript. */
  narration?: string[];
  /** True when the narration was voiced by MioTTS; false means captions only. */
  voiced?: boolean;
  /** The model's own scene did not render, so this is a storyboard of the answer. */
  fallback?: boolean;
  /** Why rendering failed or is unavailable. */
  message?: string;
  /** Short progress note while rendering, e.g. "Fixing a render error". */
  note?: string;
  seconds?: number;
}

/** Shape of the `/trace` data model object. */
export interface TraceEntry {
  cells: {id: number; distance: number; size: number; terms: string[]}[];
  k: number;
  scanned: number;
  total: number;
  denseRecall: number | null;
  elapsedMs: number;
  queryTerms: string[];
  unknownTerms: string[];
  model: string;
  /** Neural embedding model whose ranking was fused in, if any. */
  embedder?: string | null;
  /** Cross-encoder that reordered the candidates, if any. */
  reranker?: string | null;
}

/** Data model paths of study progress; one quiz or deck per surface. */
export const QUIZ_PATH = '/quiz';
export const DECK_PATH = '/deck';

/** One multiple-choice question as the agent sends it. */
export interface QuizEntry {
  prompt: string;
  choices: string[];
  answer: number;
  why: string;
  cite?: number;
  source?: string;
}

/** One flashcard as the agent sends it. */
export interface CardEntry {
  front: string;
  back: string;
  cite?: number;
  source?: string;
}

/**
 * The `/quiz` data model object. The agent seeds it; the renderer records
 * each pick (choice index by question key) as the learner answers.
 */
export interface QuizState {
  total: number;
  picks: Record<string, number>;
  /** Whether each pick was right, by question key. */
  results: Record<string, boolean>;
  /** Number of completed attempts, bumped by "Try again". */
  round: number;
}

/**
 * The `/deck` data model object. `order` lists card positions still to review;
 * a card marked "Again" goes back to the end of it.
 */
export interface DeckState {
  total: number;
  order: number[];
  pos: number;
  flipped: boolean;
  known: number[];
  reviews: number;
}
