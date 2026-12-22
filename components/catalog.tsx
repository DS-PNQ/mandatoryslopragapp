'use client';

import {createComponentImplementation, useA2uiSurface} from '@a2ui/react';
import {Catalog} from '@a2ui/web_core';
import {useCallback, useEffect, useMemo, useReducer, useRef, useState, type KeyboardEvent} from 'react';
import {
  AnimationApi,
  CaveatApi,
  DECK_PATH,
  FlashcardApi,
  FlashcardsApi,
  QUIZ_PATH,
  QuizApi,
  QuizItemApi,
  type DeckState,
  type QuizState,
  DerivationApi,
  EquationApi,
  FollowUpApi,
  FollowUpsApi,
  MATH_CATALOG_ID,
  PageApi,
  ProseApi,
  QuestionApi,
  SourcesApi,
  StatementApi,
  StatusApi,
  StepApi,
  type AnimationEntry,
  type SourceEntry,
} from '@/lib/a2ui/catalog-api';
import {renderMathMarkdown, renderTex} from '@/lib/markdown-math';
import {
  AlertCircle,
  BookOpen,
  Check,
  Code,
  Copy,
  Download,
  FileText,
  Film,
  ImageIcon,
  Layers,
  ListChecks,
  Mark,
  MessageSquare,
  RotateCcw,
  Shuffle,
  Spinner,
  Volume,
  X,
} from './icons';

function ids(list: unknown): string[] {
  return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : [];
}

function useCiteHref(): (n: number) => string {
  const surface = useA2uiSurface();
  const sid = surface?.id ?? 'answer';
  return (n: number) => `#${sid}-src-${n}`;
}

function MathMarkdown({source, inline, className}: {source: string; inline?: boolean; className?: string}) {
  const citeHref = useCiteHref();
  const html = useMemo(() => renderMathMarkdown(source, {citeHref, inline}), [source, inline, citeHref]);
  const Tag = inline ? 'span' : 'div';
  return <Tag className={className} dangerouslySetInnerHTML={{__html: html}} />;
}

// One chat turn: the question as the user's message, then LemmaSlop's reply with
// its sources folded underneath.
const Page = createComponentImplementation(PageApi, ({props, buildChild}) => {
  // The writer always puts the question first; the runtime renames child ids,
  // so it is picked by position.
  const [question, ...reply] = ids(props.body);
  return (
    <article className="turn">
      {question ? buildChild(question) : null}
      <div className="reply">
        <span className="reply-avatar" aria-hidden="true">
          <Mark size={22} />
        </span>
        <div className="reply-body">
          {reply.map((id) => (
            <div key={id} className="page-block">
              {buildChild(id)}
            </div>
          ))}
          {ids(props.margin).map((id) => (
            <div key={id}>{buildChild(id)}</div>
          ))}
        </div>
      </div>
    </article>
  );
});

const Question = createComponentImplementation(QuestionApi, ({props}) => (
  <div className="ask" data-mode={props.mode}>
    {props.mode ? (
      <p className="ask-mode">
        {props.mode === 'quiz' ? <ListChecks size={14} /> : <Layers size={14} />}
        {props.mode === 'quiz' ? 'Quiz' : 'Flashcards'}
      </p>
    ) : null}
    <h2 className="question">{props.text}</h2>
  </div>
));

const Status = createComponentImplementation(StatusApi, ({props}) => (
  <p className="status" data-busy={props.busy ? 'true' : 'false'} role="status" aria-live="polite">
    <span className="status-mark" aria-hidden="true" />
    {props.text}
  </p>
));

const Prose = createComponentImplementation(ProseApi, ({props}) => (
  <MathMarkdown className="prose" source={props.markdown ?? ''} />
));

const Equation = createComponentImplementation(EquationApi, ({props}) => {
  const html = useMemo(() => renderTex(props.tex ?? '', true), [props.tex]);
  return (
    <figure className="equation">
      <div className="equation-tex" dangerouslySetInnerHTML={{__html: html}} />
      {props.number ? <figcaption className="equation-number">({props.number})</figcaption> : null}
    </figure>
  );
});

const Derivation = createComponentImplementation(DerivationApi, ({props, buildChild}) => (
  <section className="derivation" aria-label={props.title ?? 'Derivation'}>
    {props.title ? <h3 className="derivation-title">{props.title}</h3> : null}
    <ol className="steps">
      {ids(props.steps).map((id) => (
        <li key={id}>{buildChild(id)}</li>
      ))}
    </ol>
  </section>
));

const Step = createComponentImplementation(StepApi, ({props}) => {
  const tex = useMemo(() => (props.tex ? renderTex(props.tex, true) : ''), [props.tex]);
  return (
    <div className="step">
      <MathMarkdown source={props.markdown ?? ''} />
      {tex ? <div className="step-tex" dangerouslySetInnerHTML={{__html: tex}} /> : null}
    </div>
  );
});

const Statement = createComponentImplementation(StatementApi, ({props}) => {
  const citeHref = useCiteHref();
  const cite = props.cite ? Number(props.cite) : null;
  return (
    <section className="statement" data-kind={props.kind}>
      <p className="statement-head">
        <span className="statement-kind">{props.kind}</span>
        {props.title ? <span className="statement-title"> ({props.title})</span> : null}
        {cite ? (
          <a className="cite" href={citeHref(cite)} aria-label={`Source ${cite}`}>
            {cite}
          </a>
        ) : null}
        <span className="statement-dot">.</span>
      </p>
      <MathMarkdown className="statement-body" source={props.markdown ?? ''} />
    </section>
  );
});

const Caveat = createComponentImplementation(CaveatApi, ({props}) => (
  <aside className="caveat">
    <MathMarkdown source={props.markdown ?? ''} />
  </aside>
));

function isSourceList(v: unknown): v is SourceEntry[] {
  return Array.isArray(v) && v.every((s) => s && typeof s === 'object' && 'chunkId' in s);
}

const Sources = createComponentImplementation(SourcesApi, ({props}) => {
  const surface = useA2uiSurface();
  const items = isSourceList(props.items) ? props.items : [];
  if (items.length === 0) return null;
  return (
    <details className="sources">
      <summary className="sources-summary">
        <BookOpen size={15} />
        <span>
          {items.length} {items.length === 1 ? 'source' : 'sources'}
        </span>
        <span className="sources-peek" aria-hidden="true">
          {[...new Set(items.map((s) => s.note))].slice(0, 3).join(' · ')}
        </span>
      </summary>
      <ol className="source-list">
        {items.map((s) => {
          const upload = s.origin === 'upload';
          const visual = upload && s.chunkId.endsWith(':visual');
          return (
            <li key={s.chunkId} id={`${surface?.id ?? 'answer'}-src-${s.n}`} className="source" data-origin={s.origin ?? 'library'}>
              <span className="source-n">{s.n}</span>
              <div className="source-text">
                <p className="source-heading">{upload ? s.note : s.heading}</p>
                <p className="source-note">
                  {upload ? (s.kind === 'image' ? <ImageIcon size={13} /> : <FileText size={13} />) : <BookOpen size={13} />}
                  <span>{upload ? s.heading : `${s.note}, §${s.section}`}</span>
                </p>
                {visual ? null : (
                  <details className="source-excerpt">
                    <summary>Passage</summary>
                    <MathMarkdown source={s.excerpt} />
                  </details>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </details>
  );
});

const FollowUps = createComponentImplementation(FollowUpsApi, ({props, buildChild}) => (
  <nav className="followups" aria-label="Follow-up questions">
    <h3 className="followups-title">Ask next</h3>
    <ul>
      {ids(props.items).map((id) => (
        <li key={id}>{buildChild(id)}</li>
      ))}
    </ul>
  </nav>
));

const FollowUp = createComponentImplementation(FollowUpApi, ({props}) => {
  const animate = props.label === 'Animate this with Manim';
  const quiz = /^(Quiz me|Another quiz)/.test(props.label ?? '');
  const cards = /^(Flashcards on|A new deck)/.test(props.label ?? '');
  return (
    <button
      type="button"
      className="followup"
      data-kind={animate ? 'animate' : quiz || cards ? 'study' : undefined}
      onClick={() => props.action?.()}
    >
      {animate ? <Film size={16} /> : quiz ? <ListChecks size={16} /> : cards ? <Layers size={16} /> : null}
      {props.label}
    </button>
  );
});

// ---------- Study mode ----------
// The agent sends the questions and cards. Progress is written back into the
// surface's data model, so the parent (score, deck position) and the children
// (picked choice, flipped side) share state through A2UI data, not React state.

/** Reads a data model path and re-renders on any change at or below it. */
function useDataPath<T>(path: string): [T | undefined, (value: T) => void] {
  const surface = useA2uiSurface();
  const [, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    if (!surface) return;
    const sub = surface.dataModel.subscribe(path, () => bump());
    return () => sub.unsubscribe();
  }, [surface, path]);
  const set = useCallback((value: T) => void surface?.dataModel.set(path, value), [surface, path]);
  return [surface?.dataModel.get(path) as T | undefined, set];
}

function SourceTag({source, cite}: {source?: string; cite?: string}) {
  const citeHref = useCiteHref();
  const n = cite ? Number(cite) : null;
  if (!source && !n) return null;
  return (
    <span className="study-source">
      <BookOpen size={13} />
      {source ? <span>{source}</span> : null}
      {n ? (
        <a className="cite" href={citeHref(n)} aria-label={`Source ${n}`}>
          {n}
        </a>
      ) : null}
    </span>
  );
}

function scoreLine(right: number, total: number): string {
  const ratio = total ? right / total : 0;
  if (ratio === 1) return 'Every answer right.';
  if (ratio >= 0.75) return 'Strong. Review the ones you missed below.';
  if (ratio >= 0.5) return 'Halfway there. The explanations show where each one turns.';
  return 'Worth another pass. Read the explanations, then try again.';
}

/** The end-of-proof square, filled to the score. */
function Tally({ratio}: {ratio: number}) {
  return (
    <span className="tally" aria-hidden="true">
      <span style={{'--ratio': ratio} as React.CSSProperties} />
    </span>
  );
}

const Quiz = createComponentImplementation(QuizApi, ({props, buildChild}) => {
  const [state, setState] = useDataPath<QuizState>(QUIZ_PATH);
  const items = ids(props.items);
  const total = state?.total ?? items.length;
  const results = state?.results ?? {};
  const answered = Object.keys(results).length;
  const right = Object.values(results).filter(Boolean).length;
  const done = total > 0 && answered >= total;
  const missed = answered - right;

  const reset = (onlyMissed: boolean) => {
    if (!state) return;
    const keep = (r: Record<string, unknown>) =>
      onlyMissed ? Object.fromEntries(Object.entries(r).filter(([k]) => results[k])) : {};
    setState({...state, picks: keep(state.picks) as QuizState['picks'], results: keep(state.results) as QuizState['results'], round: state.round + 1});
  };

  return (
    <section className="quiz" aria-label={props.title ?? 'Quiz'}>
      <header className="study-head">
        {props.title ? <h3 className="study-title">{props.title.replace(/^Quiz:\s*/, '')}</h3> : null}
        <span className="study-count" aria-live="polite">
          {answered} of {total} answered{answered ? `, ${right} right` : ''}
        </span>
      </header>
      <div
        className="study-progress"
        role="progressbar"
        aria-label="Questions answered"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answered}
      >
        <span className="study-progress-right" style={{width: `${total ? (right / total) * 100 : 0}%`}} />
        <span className="study-progress-wrong" style={{width: `${total ? (missed / total) * 100 : 0}%`}} />
      </div>
      <ol className="quiz-items">
        {items.map((id) => (
          <li key={id}>{buildChild(id)}</li>
        ))}
      </ol>
      {done ? (
        <div className="study-summary" role="status">
          <Tally ratio={total ? right / total : 0} />
          <p className="study-score">
            <span className="num">
              {right} of {total}
            </span>{' '}
            {scoreLine(right, total)}
          </p>
          <div className="study-actions">
            {missed > 0 ? (
              <button type="button" className="btn btn-outline" onClick={() => reset(true)}>
                <RotateCcw size={16} /> Retry the {missed} missed
              </button>
            ) : null}
            <button type="button" className="text-button" onClick={() => reset(false)}>
              <RotateCcw size={16} /> Start over
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
});

const QuizItem = createComponentImplementation(QuizItemApi, ({props}) => {
  const [state, setState] = useDataPath<QuizState>(QUIZ_PATH);
  const key = props.qid ?? '';
  const choices = Array.isArray(props.choices) ? props.choices : [];
  const answer = Number(props.answer);
  const picked = state?.picks?.[key];
  const locked = picked !== undefined;
  const correct = locked && picked === answer;

  const pick = (i: number) => {
    if (!state || locked) return;
    setState({...state, picks: {...state.picks, [key]: i}, results: {...state.results, [key]: i === answer}});
  };

  return (
    <div className="quiz-item" data-state={locked ? (correct ? 'right' : 'wrong') : 'open'}>
      <MathMarkdown className="quiz-prompt" source={props.prompt ?? ''} />
      <div className="quiz-choices" role="group" aria-label="Choices">
        {choices.map((c, i) => {
          const verdict = !locked ? undefined : i === answer ? 'answer' : i === picked ? 'picked' : 'other';
          return (
            <button
              key={`${key}-${i}`}
              type="button"
              className="quiz-choice"
              data-verdict={verdict}
              aria-pressed={locked ? i === picked : false}
              aria-disabled={locked || undefined}
              onClick={() => pick(i)}
            >
              <span className="quiz-letter" aria-hidden="true">
                {verdict === 'answer' ? <Check size={14} /> : verdict === 'picked' ? <X size={14} /> : String.fromCharCode(65 + i)}
              </span>
              <MathMarkdown inline source={c} />
              {verdict === 'answer' ? <span className="visually-hidden"> (correct answer)</span> : null}
              {verdict === 'picked' ? <span className="visually-hidden"> (your answer)</span> : null}
            </button>
          );
        })}
      </div>
      {locked ? (
        <div className="quiz-unfold" role="status">
          <div className="quiz-feedback">
            <p className="quiz-verdict">{correct ? 'Right.' : `Not quite: the answer is ${String.fromCharCode(65 + answer)}.`}</p>
            <MathMarkdown className="quiz-why" source={props.explanation ?? ''} />
            <div className="quiz-meta">
              <SourceTag source={props.source} cite={props.cite} />
              {props.action ? (
                <button type="button" className="text-button" onClick={() => props.action?.()}>
                  <MessageSquare size={15} /> Explain this
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
});

/** How a graded card leaves: known cards go off to the right, the rest back under the deck. */
const LEAVE = {
  known: [{transform: 'none', opacity: 1}, {transform: 'translateX(32%) rotate(4deg)', opacity: 0}],
  again: [{transform: 'none', opacity: 1}, {transform: 'translateY(18px) scale(0.92)', opacity: 0}],
};
const LEAVE_MS = 180;

const Flashcards = createComponentImplementation(FlashcardsApi, ({props, buildChild}) => {
  const [deck, setDeck] = useDataPath<DeckState>(DECK_PATH);
  const cards = ids(props.cards);
  const stage = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  if (!deck) return null;
  const {order, pos, flipped, known, total} = deck;
  const finished = pos >= order.length;
  const current = finished ? null : cards[order[pos]];
  const left = order.length - pos;

  const flip = () => {
    if (!leaving.current) setDeck({...deck, flipped: !flipped});
  };
  const grade = (gotIt: boolean) => {
    if (finished || leaving.current) return;
    const card = order[pos];
    const next = () => {
      leaving.current = false;
      setDeck({
        ...deck,
        order: gotIt ? order : [...order, card],
        pos: pos + 1,
        flipped: false,
        known: gotIt ? [...known, card] : known,
        reviews: deck.reviews + 1,
      });
    };
    if (!stage.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return next();
    leaving.current = true;
    stage.current.animate(LEAVE[gotIt ? 'known' : 'again'], {duration: LEAVE_MS, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards'});
    // A timer, not the animation's promise: that one stalls in a hidden tab.
    setTimeout(next, LEAVE_MS);
  };
  const restart = (shuffled: boolean) => {
    const base = cards.map((_, i) => i);
    const next = shuffled ? base.sort(() => Math.random() - 0.5) : base;
    setDeck({...deck, order: next, pos: 0, flipped: false, known: [], reviews: 0});
  };
  const shuffleRest = () => {
    if (leaving.current) return;
    const rest = order.slice(pos).sort(() => Math.random() - 0.5);
    setDeck({...deck, order: [...order.slice(0, pos), ...rest], flipped: false});
  };
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!finished) flip();
    } else if (flipped && (e.key === 'ArrowRight' || e.key === '2')) grade(true);
    else if (flipped && (e.key === 'ArrowLeft' || e.key === '1')) grade(false);
  };

  return (
    <section className="deck" aria-label={props.title ?? 'Flashcards'} tabIndex={0} onKeyDown={onKey}>
      <header className="study-head">
        {props.title ? <h3 className="study-title">{props.title.replace(/^Flashcards:\s*/, '')}</h3> : null}
        <span className="study-count" aria-live="polite">
          {known.length} of {total} known
        </span>
      </header>
      <div className="study-progress" role="progressbar" aria-label="Cards known" aria-valuemin={0} aria-valuemax={total} aria-valuenow={known.length}>
        <span className="study-progress-right" style={{width: `${total ? (known.length / total) * 100 : 0}%`}} />
      </div>
      {current ? (
        <>
          <div className="deck-stage" data-under={Math.min(left - 1, 2)}>
            <div key={`${deck.reviews}-${order[pos]}`} ref={stage} className="deck-card">
              {buildChild(current)}
            </div>
          </div>
          <div className="deck-controls">
            {flipped ? (
              <>
                <button type="button" className="btn btn-outline deck-again" onClick={() => grade(false)}>
                  <RotateCcw size={16} /> Again
                </button>
                <button type="button" className="btn btn-outline deck-know" onClick={() => grade(true)}>
                  <Check size={16} /> Got it
                </button>
              </>
            ) : (
              <button type="button" className="btn btn-outline" onClick={flip}>
                Show answer
              </button>
            )}
            <button type="button" className="icon-button subtle" onClick={shuffleRest} aria-label="Shuffle the remaining cards" title="Shuffle">
              <Shuffle size={18} />
            </button>
          </div>
          <p className="deck-hint">
            {left} {left === 1 ? 'card' : 'cards'} to go. Space flips; after flipping, 1 or ← for again, 2 or → for got it.
          </p>
        </>
      ) : (
        <div className="study-summary" role="status">
          <Tally ratio={1} />
          <p className="study-score">
            <span className="num">{total} of {total}</span> cards known
            {deck.reviews > total ? `, in ${deck.reviews} reviews.` : ' on the first pass.'}
          </p>
          <div className="study-actions">
            <button type="button" className="btn btn-outline" onClick={() => restart(true)}>
              <Shuffle size={16} /> Shuffle and go again
            </button>
            <button type="button" className="text-button" onClick={() => restart(false)}>
              <RotateCcw size={16} /> Start over in order
            </button>
          </div>
        </div>
      )}
    </section>
  );
});

const Flashcard = createComponentImplementation(FlashcardApi, ({props}) => {
  const [deck, setDeck] = useDataPath<DeckState>(DECK_PATH);
  const flipped = Boolean(deck?.flipped);
  const onClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('a, button') || !deck) return;
    // Selecting text on the card is not a flip.
    if (window.getSelection()?.toString()) return;
    setDeck({...deck, flipped: !flipped});
  };
  return (
    <div className="flashcard" data-flipped={flipped || undefined} onClick={onClick}>
      <div className="flashcard-face flashcard-front" inert={flipped}>
        <MathMarkdown className="flashcard-text" source={props.front ?? ''} />
      </div>
      <div className="flashcard-face flashcard-back" inert={!flipped}>
        <MathMarkdown className="flashcard-asked" source={props.front ?? ''} />
        <MathMarkdown className="flashcard-text" source={props.back ?? ''} />
        <div className="quiz-meta">
          <SourceTag source={props.source} cite={props.cite} />
          {props.action ? (
            <button type="button" className="text-button" onClick={() => props.action?.()}>
              <MessageSquare size={15} /> Explain this
            </button>
          ) : null}
        </div>
      </div>
      <span className="visually-hidden" role="status">
        {flipped ? 'Answer shown' : ''}
      </span>
    </div>
  );
});

function isAnimation(v: unknown): v is AnimationEntry {
  return Boolean(v && typeof v === 'object' && 'status' in v && 'code' in v);
}

function sceneName(code: string): string {
  return /class\s+(\w+)\s*\(/.exec(code)?.[1] ?? 'Scene';
}

function SceneCode({code, open}: {code: string; open?: boolean}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked */
    }
  };
  return (
    <details className="scene-code" open={open}>
      <summary>
        <Code size={16} /> Manim scene code
      </summary>
      <div className="scene-code-body">
        <button type="button" className="icon-button subtle copy" onClick={copy} aria-label={copied ? 'Copied' : 'Copy code'}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
        <pre>
          <code>{code}</code>
        </pre>
      </div>
    </details>
  );
}

const Animation = createComponentImplementation(AnimationApi, ({props}) => {
  const a = isAnimation(props.data) ? props.data : null;
  if (!a) return null;
  const title = props.title || 'Animation';
  return (
    <figure className="animation" data-status={a.status}>
      <figcaption className="animation-head">
        <span className="animation-badge">
          <Film size={14} /> Manim
        </span>
        <span className="animation-title">{title}</span>
      </figcaption>
      {a.status === 'ready' && a.src ? (
        <>
          <video className="animation-video" src={a.src} poster={a.poster} controls playsInline preload="metadata" aria-label={title}>
            {a.captions ? <track kind="captions" src={a.captions} srcLang="en" label="Narration" default={!a.voiced} /> : null}
          </video>
          <div className="animation-actions">
            <a className="text-button" href={a.src} download={`${sceneName(a.code)}.mp4`}>
              <Download size={16} /> Download MP4
            </a>
            {a.fallback ? (
              <span className="animation-meta" data-fallback="true">
                Storyboard of the answer: the model&apos;s own scene did not render
              </span>
            ) : a.narration?.length ? (
              <span className="animation-meta">{a.voiced ? 'Narrated by MioTTS-0.6B' : 'Captions only, no voice server'}</span>
            ) : null}
          </div>
          {a.narration?.length ? (
            <details className="scene-code transcript">
              <summary>
                <Volume size={16} /> Narration
              </summary>
              <ol className="transcript-list">
                {a.narration.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ol>
            </details>
          ) : null}
        </>
      ) : a.status === 'rendering' ? (
        <div className="animation-stage" role="status" aria-live="polite">
          <Spinner size={24} className="spin" />
          <p>{a.note ?? 'Rendering with Manim'}</p>
        </div>
      ) : (
        <div className="animation-stage animation-problem" role={a.status === 'failed' ? 'alert' : undefined}>
          <AlertCircle size={22} />
          <p>{a.status === 'failed' ? `The scene did not render: ${a.message ?? 'unknown error'}` : a.message}</p>
          {a.status === 'unavailable' ? (
            <p className="animation-sub">
              Render it locally with <code>manim -pql scene.py {sceneName(a.code)}</code>
            </p>
          ) : null}
        </div>
      )}
      {a.code ? <SceneCode code={a.code} open={a.status === 'unavailable'} /> : null}
    </figure>
  );
});

export const mathCatalog = new Catalog(MATH_CATALOG_ID, '1.0', [
  Page,
  Question,
  Status,
  Prose,
  Equation,
  Derivation,
  Step,
  Statement,
  Caveat,
  Sources,
  FollowUps,
  FollowUp,
  Animation,
  Quiz,
  QuizItem,
  Flashcards,
  Flashcard,
]);
