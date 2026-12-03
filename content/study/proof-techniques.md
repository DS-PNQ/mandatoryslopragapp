---
note: proof-techniques
---
## Mathematical induction
card: What are the two steps of a proof by induction?
back: The base case $P(1)$, and the inductive step $P(n) \Rightarrow P(n + 1)$ for all $n \ge 1$.

quiz: Induction proves $1 + 2 + \cdots + n =$
- $n^2$
+ $\frac{n(n + 1)}{2}$
- $\frac{n(n - 1)}{2}$
- $2^n - 1$
why: Base $1 = 1$; step: $\frac{n(n + 1)}{2} + (n + 1) = \frac{(n + 1)(n + 2)}{2}$.

## Proof by contradiction
card: Outline the proof that $\sqrt2$ is irrational.
back: Suppose $\sqrt2 = p/q$ in lowest terms; then $p^2 = 2q^2$ makes $p$ even, then $q$ even, contradicting lowest terms.

## Contrapositive and direct proof
card: What is the contrapositive of $P \Rightarrow Q$?
back: $\neg Q \Rightarrow \neg P$, which is logically equivalent. The converse $Q \Rightarrow P$ is not.

quiz: The contrapositive of "if $n^2$ is even then $n$ is even" is
- if $n$ is even then $n^2$ is even
+ if $n$ is odd then $n^2$ is odd
- if $n^2$ is odd then $n$ is odd
- if $n$ is odd then $n^2$ is even
why: Negate and swap: not ($n$ even) implies not ($n^2$ even).

## Counterexamples and quantifiers
card: How do you negate "for every $x$ there is $y$ with $P(x, y)$"?
back: "There is $x$ such that for every $y$, not $P(x, y)$."

## Extremal and invariant arguments
card: What is an invariant argument?
back: Find a quantity that never changes under the allowed moves; if start and target differ in it, the target is unreachable.
