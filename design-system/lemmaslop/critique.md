# Design critique: LemmaSlop notebook

December 2026. Reviewed from screenshots of the empty state, quiz, flashcards, answers and library, at 1280×900 (light and dark) and 390×844. Contrast and target sizes were measured in the browser. "Fixed" means changed in the same commit as this file.

## Overall impression

The identity is strong: the condensed serif, teal on cloud gray and typeset math look like a math tool, not a chat template. The biggest problem was that the docked composer covered what people came to use, most of all on a phone.

## Usability

| Finding | Severity | Recommendation | Status |
|---|---|---|---|
| New replies scrolled to their end, so reading started at the last block | 🔴 Critical | Put the question at the top and let the reply fill in below | Fixed |
| On the empty page the composer covered half the starter cards, and quiz and flashcard starters were below the fold | 🔴 Critical | One starter panel that follows the composer's mode, plus "Take a quiz" and "Make flashcards" beside "Upload files" | Fixed |
| On a phone the composer took about a quarter of the screen while reading, and Animate wrapped to a second row | 🟡 Moderate | Fold it to one line once a conversation has started, and open it on focus | Fixed |
| Showing a flashcard's answer pushed the buttons down the page | 🟡 Moderate | Flip the card in place so its size never changes | Fixed |
| Two sessions on one topic looked the same in the sidebar ("01 Series", "02 Series") | 🟢 Minor | Show the kind (question, quiz, flashcards) instead of a number | Fixed |

## Visual hierarchy

- **What draws the eye first:** the headline, which is right. The right half of the page was empty and nothing in it said mathematics.
- **Reading flow:** in a quiz it went page, sheet, card, then question. Three nested frames cost a phone about a fifth of its width.
- **Emphasis:** the mode was named twice, in the tag above the question and in a badge on the card. The badge is gone.

## Consistency

| Element | Issue | Recommendation | Status |
|---|---|---|---|
| Labels | Capitals with wide tracking on starters, tags, "Ask next" and "Remark" | Sentence case | Fixed |
| Counts | Monospace "0/6 answered" beside Inter text | Inter with tabular figures: "0 of 6 answered" | Fixed |
| Flashcard | A gray slab that looked like a disabled field | A white card on a visible pile | Fixed |
| Follow-ups | "Explain green's theorem" lowercased a name | Keep the section title as written | Fixed |
| Quiz spacing | The last choice touched the divider | Equal space on both sides | Fixed |

## Accessibility

- **Color contrast:** the red "Not quite" line was 4.2:1 in light mode, below the 4.5:1 minimum; it is now 5.5:1. Unpicked choices were faded with opacity and now use a solid color at 7.6:1. Every other study text measured is 4.9:1 or higher in both themes.
- **Touch targets:** citation numbers were about 15×16 px. They look the same, but the clickable area now extends 5 px on each side. The × on source chips is 22 px on desktop and 32 px on touch, which is still short of the project's 44 px touch rule. Not changed.
- **Text readability:** 17 to 18 px serif at 1.66 line height reads well.

## What works well

- Answers sit on an opaque sheet, so math never competes with the background.
- A citation leads straight to the passage it came from.
- The deck works fully from the keyboard.

## Priority recommendations

1. **Keep the composer out of the way.** Done, as above.
2. **Give the first screen something mathematical.** Done: a square filled by ½ + ¼ + ⅛ + ⋯, which is also the end-of-proof mark in the logo. It draws once and asks its own question when clicked.
3. **Make motion explain what happened.** Done; see the Motion section of `pages/notebook.md`.

Still open: the background blurs run all the time and are the most expensive thing on the page to draw. Pausing them while someone reads would save battery.
