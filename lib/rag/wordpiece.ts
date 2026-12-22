// BERT's uncased WordPiece tokenizer, enough of it to look questions up in the
// learned sparse index. Returns vocabulary ids without special tokens; words
// that cannot be split into known pieces are dropped, and with `wholeWords` so
// are words that had to be split.

const MAX_WORD = 100;
// Everything BERT splits off as its own token: ASCII symbols and Unicode punctuation.
const PUNCTUATION = /[!-/:-@[-`{-~]|\p{P}/gu;
const CJK = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu;

export function wordpiece(text: string, vocab: ReadonlyMap<string, number>, wholeWords = false): number[] {
  const words = text
    .replace(/[\0\ufffd]/g, '')
    .replace(CJK, ' $& ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .replace(PUNCTUATION, ' $& ')
    .split(/\s+/)
    .filter(Boolean);
  const out: number[] = [];
  for (const word of words) {
    const chars = [...word];
    if (chars.length > MAX_WORD) continue;
    const pieces: number[] = [];
    let start = 0;
    while (start < chars.length) {
      let end = chars.length;
      let id: number | undefined;
      for (; end > start; end--) {
        id = vocab.get((start ? '##' : '') + chars.slice(start, end).join(''));
        if (id !== undefined) break;
      }
      if (id === undefined) break;
      pieces.push(id);
      start = end;
    }
    if (start === chars.length && !(wholeWords && pieces.length > 1)) out.push(...pieces);
  }
  return out;
}
