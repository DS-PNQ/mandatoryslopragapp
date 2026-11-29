---
id: metric-spaces
title: Metric spaces and topology
area: Real analysis
---
## Metric spaces

A metric on a set $X$ is a function $d: X \times X \to [0, \infty)$ with $d(x, y) = 0$ exactly when $x = y$, symmetry $d(x, y) = d(y, x)$, and the triangle inequality

$$d(x, z) \le d(x, y) + d(y, z).$$

Examples: $\mathbb R^n$ with the Euclidean metric; the taxicab metric $d_1(x, y) = \sum |x_i - y_i|$ and the max metric $d_\infty$; the discrete metric ($d = 1$ for distinct points); and $C[a, b]$ with the sup metric $d(f, g) = \sup |f - g|$, in which convergence is uniform convergence.

## Open and closed sets

The open ball is $B(x, r) = \{y : d(x, y) < r\}$. A set $U$ is open if around each of its points there is an open ball inside $U$; a set is closed if its complement is open. Arbitrary unions and finite intersections of open sets are open; the intersection $\bigcap_n (-1/n, 1/n) = \{0\}$ shows infinite intersections need not be. A set is closed if and only if it contains the limit of every convergent sequence of its points. Sets can be both open and closed (the whole space, the empty set) or neither ($[0, 1)$ in $\mathbb R$). The closure $\bar A$ is the smallest closed set containing $A$; $\mathbb Q$ is dense in $\mathbb R$ because $\bar{\mathbb Q} = \mathbb R$.

## Continuity in metric spaces

A map $f: X \to Y$ between metric spaces is continuous at $x$ if for every $\varepsilon > 0$ there is $\delta > 0$ with $d(x, x') < \delta \Rightarrow d(f(x), f(x')) < \varepsilon$. Equivalent global forms: $f$ is continuous if and only if the preimage of every open set is open, if and only if $x_n \to x$ implies $f(x_n) \to f(x)$. The preimage criterion is the definition used in general topology, where there is no metric, only a family of open sets.

## Completeness and the Banach fixed point theorem

A metric space is complete if every Cauchy sequence converges in it. $\mathbb R^n$ and $C[a, b]$ with the sup metric are complete; $\mathbb Q$ and the open interval $(0, 1)$ are not. A map $T: X \to X$ is a contraction if $d(Tx, Ty) \le q\, d(x, y)$ for some $q < 1$. Banach's theorem: a contraction on a nonempty complete metric space has exactly one fixed point $x^*$, and the iterates $x_{n+1} = T x_n$ converge to it from any start, with

$$d(x_n, x^*) \le \frac{q^n}{1 - q}\, d(x_1, x_0).$$

This proves the Picard–Lindelöf existence theorem for ODEs and the convergence of many iterative methods.

## Compactness and connectedness

A metric space is compact if every sequence has a convergent subsequence, equivalently if every open cover has a finite subcover. Compact sets are closed and bounded; in $\mathbb R^n$ the converse holds (Heine–Borel), but in $C[0, 1]$ the closed unit ball is not compact. Continuous images of compact sets are compact, so a continuous real function on a compact space attains its maximum and minimum. A space is connected if it is not the union of two disjoint nonempty open sets; the connected subsets of $\mathbb R$ are exactly the intervals, and continuous images of connected sets are connected, which is the intermediate value theorem in general form.
