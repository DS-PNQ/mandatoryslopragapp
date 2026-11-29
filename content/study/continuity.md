---
note: continuity
---
## Continuity
card: Give the $\varepsilon$–$\delta$ definition of continuity of $f$ at $a$.
back: For every $\varepsilon > 0$ there is $\delta > 0$ with $|x - a| < \delta \Rightarrow |f(x) - f(a)| < \varepsilon$.

## Intermediate value theorem
card: State the intermediate value theorem.
back: If $f$ is continuous on $[a, b]$ and $y$ lies between $f(a)$ and $f(b)$, then $f(c) = y$ for some $c \in [a, b]$.

quiz: The IVT shows $x^3 + x - 1 = 0$ has a root in
- $[1, 2]$
+ $[0, 1]$
- $[-2, -1]$
- no interval: it has no real root
why: $f(0) = -1 < 0$ and $f(1) = 1 > 0$, so there is a sign change on $[0, 1]$.

## Extreme value theorem
card: State the extreme value theorem.
back: A continuous function on a closed bounded interval $[a, b]$ attains a maximum and a minimum.

quiz: Which function on its domain fails to attain a maximum?
- $x^2$ on $[0, 1]$
+ $x$ on $(0, 1)$
- $\sin x$ on $[0, \pi]$
- $e^x$ on $[-1, 1]$
why: $(0, 1)$ is not closed, so the theorem does not apply; $\sup = 1$ is never reached.

## Uniform continuity
card: How does uniform continuity differ from continuity?
back: The same $\delta$ must work for every point of the domain. Continuous functions on compact sets are uniformly continuous; $1/x$ on $(0, 1)$ is not.

## Compactness and the Heine–Borel theorem
card: State the Heine–Borel theorem.
back: A subset of $\mathbb R^n$ is compact if and only if it is closed and bounded.

## Uniform convergence
card: Why does uniform convergence matter for continuity?
back: A uniform limit of continuous functions is continuous. Pointwise limits need not be: $x^n$ on $[0, 1]$ converges to a discontinuous function.

quiz: $f_n(x) = x^n$ on $[0, 1]$ converges
- uniformly to $0$
+ pointwise but not uniformly
- uniformly to a continuous function
- not even pointwise
why: The limit is $0$ on $[0, 1)$ and $1$ at $x = 1$, which is discontinuous, so convergence cannot be uniform.
