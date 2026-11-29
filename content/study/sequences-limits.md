---
note: sequences-limits
---
## Limit of a sequence
card: Define $a_n \to L$.
back: For every $\varepsilon > 0$ there is $N$ such that $|a_n - L| < \varepsilon$ for all $n \ge N$.

## Algebra of limits
card: If $a_n \to a$ and $b_n \to b \ne 0$, what is $\lim a_n/b_n$?
back: $a/b$. Limits respect sums, products, and quotients with nonzero limit.

## Monotone convergence theorem
card: State the monotone convergence theorem for sequences.
back: A bounded monotone sequence of real numbers converges (to its supremum if increasing, infimum if decreasing).

quiz: Which property of $\mathbb R$ does the monotone convergence theorem rely on?
- Countability
+ The least upper bound property (completeness)
- The Archimedean property alone
- Commutativity of addition
why: An increasing bounded sequence converges to its supremum, which exists by completeness.

## Squeeze theorem
card: State the squeeze theorem.
back: If $a_n \le b_n \le c_n$ and $a_n, c_n \to L$, then $b_n \to L$.

quiz: Using the squeeze theorem, $\lim \frac{\sin n}{n}$ is
+ $0$
- $1$
- does not exist
- $\frac{\pi}{2}$
why: $-\frac1n \le \frac{\sin n}{n} \le \frac1n$ and both bounds tend to $0$.

## Cauchy sequences and completeness
card: What is a Cauchy sequence?
back: One where for every $\varepsilon > 0$ there is $N$ with $|a_m - a_n| < \varepsilon$ for all $m, n \ge N$. In $\mathbb R$, Cauchy sequences are exactly the convergent ones.

quiz: In which space does some Cauchy sequence fail to converge?
- $\mathbb R$
+ $\mathbb Q$
- $\mathbb C$
- $\mathbb R^3$
why: Decimal truncations of $\sqrt2$ are Cauchy in $\mathbb Q$ but their limit is not rational.
