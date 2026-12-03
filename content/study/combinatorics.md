---
note: combinatorics
---
## Permutations and combinations
card: How many ways are there to choose $k$ objects from $n$, order not mattering?
back: $\binom nk = \frac{n!}{k!(n - k)!}$.

quiz: The number of distinct arrangements of the letters of MISSISSIPPI is
- $11!$
+ $\frac{11!}{4!\,4!\,2!}$
- $\binom{11}{4}$
- $4!\,4!\,2!$
why: Divide $11!$ by the orderings of the repeated I, S and P.

## Binomial theorem
card: State the binomial theorem.
back: $(x + y)^n = \sum_{k=0}^n \binom nk x^k y^{n - k}$.

quiz: $\sum_{k=0}^n \binom nk =$
- $n!$
+ $2^n$
- $n^2$
- $\binom{2n}{n}$
why: Set $x = y = 1$ in the binomial theorem.

## Inclusion–exclusion
card: What does inclusion–exclusion give for $|A \cup B \cup C|$?
back: $|A| + |B| + |C| - |A \cap B| - |A \cap C| - |B \cap C| + |A \cap B \cap C|$.

## Pigeonhole principle
card: State the pigeonhole principle.
back: If $n + 1$ objects go into $n$ boxes, some box holds at least two; more generally some box holds at least $\lceil m/n \rceil$ of $m$ objects.

## Recurrences and generating functions
card: What is the closed form of the Fibonacci numbers?
back: Binet's formula $F_n = \frac{\varphi^n - \psi^n}{\sqrt5}$ with $\varphi = \frac{1 + \sqrt5}{2}$, $\psi = \frac{1 - \sqrt5}{2}$.
