---
id: measure-theory
title: Measure theory and Lebesgue integration
area: Real analysis
---
## Sigma-algebras and measures

A $\sigma$-algebra on a set $X$ is a family of subsets containing $X$ and closed under complements and countable unions. A measure $\mu$ on it is a function to $[0, \infty]$ with $\mu(\varnothing) = 0$ and countable additivity: $\mu\left(\bigcup_n A_n\right) = \sum_n \mu(A_n)$ for disjoint $A_n$. Consequences: monotonicity, countable subadditivity, and continuity from below, $\mu(A_n) \uparrow \mu(\bigcup A_n)$ for increasing $A_n$. A probability space is a measure space with $\mu(X) = 1$. The Borel $\sigma$-algebra on $\mathbb R$ is the smallest one containing the open sets.

## Lebesgue measure

Lebesgue measure $\lambda$ on $\mathbb R$ extends length: $\lambda([a, b]) = b - a$, and it is translation invariant. Every countable set has measure zero, so $\lambda(\mathbb Q) = 0$ even though $\mathbb Q$ is dense. The Cantor set is uncountable yet has measure zero: its complement in $[0, 1]$ has length $\sum_{n \ge 0} 2^n/3^{n+1} = 1$. A property holds almost everywhere (a.e.) if it fails only on a null set. Vitali's construction shows, using the axiom of choice, that not every subset of $\mathbb R$ is Lebesgue measurable.

## The Lebesgue integral

For a simple function $s = \sum c_i \mathbf 1_{A_i}$ with $c_i \ge 0$, define $\int s\,d\mu = \sum c_i \mu(A_i)$; for measurable $f \ge 0$, $\int f\,d\mu = \sup\{\int s : 0 \le s \le f \text{ simple}\}$; and for general $f$, $\int f = \int f^+ - \int f^-$ when $\int |f| < \infty$. Lebesgue partitions the range rather than the domain. Every Riemann integrable function on $[a, b]$ is Lebesgue integrable with the same integral, but the Dirichlet function $\mathbf 1_{\mathbb Q}$ is Lebesgue integrable with integral $0$ and not Riemann integrable. A bounded function is Riemann integrable exactly when its discontinuities form a null set.

## Monotone and dominated convergence

Monotone convergence theorem: if $0 \le f_1 \le f_2 \le \cdots$ and $f_n \to f$ pointwise, then $\int f_n \to \int f$. Fatou's lemma: $\int \liminf f_n \le \liminf \int f_n$ for $f_n \ge 0$. Dominated convergence theorem: if $f_n \to f$ a.e. and $|f_n| \le g$ with $\int g < \infty$, then

$$\lim_{n \to \infty} \int f_n\,d\mu = \int f\,d\mu.$$

The domination is necessary: $f_n = n\mathbf 1_{(0, 1/n)}$ tends to $0$ pointwise but $\int f_n = 1$ for all $n$. These theorems justify swapping limits, sums and derivatives with integrals.

## Lp spaces and Fubini's theorem

For $1 \le p < \infty$, $L^p$ consists of functions with $\|f\|_p = \left(\int |f|^p\right)^{1/p} < \infty$, with functions equal a.e. identified. By Minkowski's inequality this is a norm, and the Riesz–Fischer theorem says $L^p$ is complete; $L^2$ is a Hilbert space with $\langle f, g\rangle = \int f\bar g$. On a finite measure space, $L^q \subset L^p$ when $p < q$. Fubini–Tonelli: for $f \ge 0$ measurable, or for $f$ with $\iint |f| < \infty$, the iterated integrals in either order equal the double integral. Without integrability the orders can disagree.
