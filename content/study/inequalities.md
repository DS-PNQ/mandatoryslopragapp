---
note: inequalities
---
## AM–GM inequality
card: State the AM–GM inequality and when equality holds.
back: $\frac{a_1 + \cdots + a_n}{n} \ge \sqrt[n]{a_1\cdots a_n}$ for $a_i \ge 0$, with equality iff all $a_i$ are equal.

quiz: For $x > 0$, the minimum of $x + \frac1x$ is
- $1$
+ $2$
- $\frac12$
- it has no minimum
why: AM–GM: $\frac{x + 1/x}{2} \ge 1$, with equality at $x = 1$.

## Cauchy–Schwarz inequality
card: State the Cauchy–Schwarz inequality.
back: $|\langle u, v\rangle| \le \|u\|\,\|v\|$, with equality iff $u, v$ are linearly dependent.

quiz: Cauchy–Schwarz implies a correlation coefficient always lies in
- $[0, 1]$
+ $[-1, 1]$
- $[-\infty, \infty]$
- $(0, 1)$
why: $|\operatorname{Cov}(X, Y)| \le \sigma_X\sigma_Y$.

## Triangle inequality and absolute values
card: State the reverse triangle inequality.
back: $\big||a| - |b|\big| \le |a - b|$.

## Bernoulli, Young, Hölder and Minkowski
card: State Hölder's inequality.
back: $\sum|a_ib_i| \le \|a\|_p\|b\|_q$ for $\frac1p + \frac1q = 1$; Cauchy–Schwarz is $p = q = 2$.

## Markov and Chebyshev inequalities
card: State Chebyshev's inequality.
back: $P(|X - \mu| \ge k\sigma) \le \frac1{k^2}$.

quiz: Chebyshev guarantees at least what fraction of any distribution lies within $3\sigma$ of the mean?
- $\frac13$
- $\frac23$
+ $\frac89$
- $99.7\%$
why: $1 - \frac1{3^2} = \frac89$. The 99.7% figure is for the normal distribution only.
