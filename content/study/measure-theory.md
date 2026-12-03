---
note: measure-theory
---
## Sigma-algebras and measures
card: What is countable additivity?
back: For disjoint measurable $A_n$, $\mu(\bigcup A_n) = \sum \mu(A_n)$.

## Lebesgue measure
card: What is the Lebesgue measure of $\mathbb Q$?
back: $0$: every countable set is null, even a dense one.

quiz: The Cantor set is
- countable with measure $0$
+ uncountable with measure $0$
- uncountable with measure $\frac12$
- countable with positive measure
why: Its complement in $[0, 1]$ has total length $1$, yet it is in bijection with binary sequences.

## The Lebesgue integral
card: Give a function that is Lebesgue but not Riemann integrable on $[0, 1]$.
back: The Dirichlet function $\mathbf 1_{\mathbb Q}$; its Lebesgue integral is $0$.

## Monotone and dominated convergence
card: State the dominated convergence theorem.
back: If $f_n \to f$ a.e. and $|f_n| \le g$ with $\int g < \infty$, then $\int f_n \to \int f$.

quiz: $f_n = n\mathbf 1_{(0, 1/n)}$ tends to $0$ pointwise, yet $\int f_n = 1$. Which hypothesis of dominated convergence fails?
- pointwise convergence
+ an integrable dominating function
- measurability of $f_n$
- nonnegativity
why: $\sup_n f_n$ behaves like $1/x$ near $0$, which is not integrable.

## Lp spaces and Fubini's theorem
card: What does the Riesz–Fischer theorem say?
back: $L^p$ is complete for $1 \le p < \infty$; $L^2$ is a Hilbert space.
