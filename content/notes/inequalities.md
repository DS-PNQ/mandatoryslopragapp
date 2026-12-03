---
id: inequalities
title: Classical inequalities
area: Analysis
---
## AM–GM inequality

For nonnegative reals $a_1, \ldots, a_n$,

$$\frac{a_1 + \cdots + a_n}{n} \ge \sqrt[n]{a_1 a_2 \cdots a_n},$$

with equality exactly when all $a_i$ are equal. The case $n = 2$ is $(\sqrt a - \sqrt b)^2 \ge 0$. The general case follows from Jensen's inequality for the concave $\log$, or by Cauchy's forward–backward induction. Example: among rectangles with perimeter $4s$, the square has the largest area, since $xy \le \left(\frac{x + y}{2}\right)^2 = s^2$. The full chain of means is harmonic $\le$ geometric $\le$ arithmetic $\le$ quadratic.

## Cauchy–Schwarz inequality

In any inner product space, $|\langle u, v\rangle| \le \|u\|\,\|v\|$, with equality exactly when $u$ and $v$ are linearly dependent. In $\mathbb R^n$,

$$\left(\sum_i a_i b_i\right)^2 \le \left(\sum_i a_i^2\right)\left(\sum_i b_i^2\right).$$

Proof: the quadratic $t \mapsto \|u + tv\|^2 \ge 0$ has nonpositive discriminant. Consequences: the triangle inequality $\|u + v\| \le \|u\| + \|v\|$, the bound $|\operatorname{Cov}(X, Y)| \le \sigma_X \sigma_Y$ so correlations lie in $[-1, 1]$, and Engel's form $\sum \frac{x_i^2}{y_i} \ge \frac{(\sum x_i)^2}{\sum y_i}$ for $y_i > 0$.

## Triangle inequality and absolute values

For real or complex numbers $|a + b| \le |a| + |b|$, and the reverse triangle inequality $\big||a| - |b|\big| \le |a - b|$ follows by applying it to $a = (a - b) + b$. These are the workhorses of $\varepsilon$–$\delta$ proofs: to show $x_n + y_n \to x + y$, bound $|(x_n + y_n) - (x + y)| \le |x_n - x| + |y_n - y|$ and make each term less than $\varepsilon/2$.

## Bernoulli, Young, Hölder and Minkowski

Bernoulli: $(1 + x)^n \ge 1 + nx$ for $x \ge -1$ and integers $n \ge 1$, by induction. Young: for $a, b \ge 0$ and conjugate exponents $\frac1p + \frac1q = 1$ with $p, q > 1$, $ab \le \frac{a^p}{p} + \frac{b^q}{q}$. Young's inequality gives Hölder's inequality $\sum |a_i b_i| \le \|a\|_p \|b\|_q$, which is Cauchy–Schwarz when $p = q = 2$, and Hölder gives Minkowski's inequality $\|a + b\|_p \le \|a\|_p + \|b\|_p$, the triangle inequality for $p$-norms with $p \ge 1$.

## Markov and Chebyshev inequalities

For a nonnegative random variable $X$ and $a > 0$, Markov's inequality states $P(X \ge a) \le \frac{\mathbb E[X]}{a}$. Applying it to $(X - \mu)^2$ gives Chebyshev's inequality

$$P(|X - \mu| \ge k\sigma) \le \frac{1}{k^2}.$$

So any distribution has at least $75\%$ of its mass within two standard deviations of the mean (the normal distribution has about $95\%$). Chebyshev's inequality proves the weak law of large numbers: $P(|\bar X_n - \mu| \ge \varepsilon) \le \frac{\sigma^2}{n\varepsilon^2} \to 0$.
