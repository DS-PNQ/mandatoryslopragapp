---
note: series
---
## Geometric series
card: For which ratios $r$ does $\sum_{n\ge0} r^n$ converge, and to what?
back: It converges exactly when $|r| < 1$, to $\frac{1}{1-r}$. For $|r| \ge 1$ the terms do not tend to zero.

quiz: What is $\sum_{n=0}^\infty \left(\frac13\right)^n$?
- $\frac13$
+ $\frac32$
- $3$
- It diverges
why: Geometric series with $r = \frac13$: $\frac{1}{1 - 1/3} = \frac32$.

## Divergence test and the harmonic series
card: Does $a_n \to 0$ imply $\sum a_n$ converges?
back: No. It is necessary, not sufficient: the harmonic series $\sum 1/n$ diverges although $1/n \to 0$, since $S_{2^k} \ge 1 + k/2$.

quiz: The partial sum $S_N$ of the harmonic series grows like
- $\sqrt N$
+ $\ln N + \gamma$
- $N/2$
- a constant
why: $S_N = \ln N + \gamma + o(1)$ with Euler's constant $\gamma \approx 0.5772$.

## p-series and the integral test
card: When does the $p$-series $\sum n^{-p}$ converge?
back: Exactly when $p > 1$, by the integral test with $f(x) = x^{-p}$.

quiz: Which series converges?
- $\sum 1/\sqrt n$
- $\sum 1/n$
+ $\sum 1/n^2$
- $\sum 1/n^{0.99}$
why: Only $p = 2 > 1$ qualifies; its sum is $\pi^2/6$ (the Basel problem).

## Comparison tests
card: State the limit comparison test.
back: If $a_n, b_n > 0$ and $a_n/b_n \to c$ with $0 < c < \infty$, then $\sum a_n$ and $\sum b_n$ both converge or both diverge.

## Ratio and root tests
card: What does the ratio test conclude when $L = \lim |a_{n+1}/a_n| = 1$?
back: Nothing: the test is inconclusive. ($\sum 1/n$ and $\sum 1/n^2$ both have $L = 1$.)

quiz: Applying the ratio test to $\sum n^2/2^n$ gives $L =$
- $0$
+ $\frac12$
- $1$
- $2$
why: $\frac{(n+1)^2}{2n^2} \to \frac12 < 1$, so the series converges (to $6$).

## Alternating series and absolute convergence
card: What does Riemann's rearrangement theorem say?
back: A conditionally convergent series can be rearranged to converge to any real number; an absolutely convergent one keeps its sum under every rearrangement.

quiz: The alternating harmonic series $1 - \frac12 + \frac13 - \cdots$
- diverges
+ converges conditionally to $\ln 2$
- converges absolutely to $\ln 2$
- converges absolutely to $1$
why: Leibniz's test gives convergence, but $\sum 1/n$ diverges, so the convergence is only conditional.
