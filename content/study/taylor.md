---
note: taylor
---
## Taylor's theorem
card: What is the Lagrange form of the Taylor remainder?
back: $R_n(x) = \frac{f^{(n+1)}(\xi)}{(n+1)!}(x - a)^{n+1}$ for some $\xi$ between $a$ and $x$.

## Standard Maclaurin series
card: Give the Maclaurin series of $e^x$, $\sin x$ and $\ln(1 + x)$.
back: $\sum \frac{x^n}{n!}$; $\sum \frac{(-1)^n x^{2n+1}}{(2n+1)!}$; $\sum_{n\ge1} \frac{(-1)^{n+1}x^n}{n}$ for $-1 < x \le 1$.

quiz: The coefficient of $x^3$ in the Maclaurin series of $\sin x$ is
- $\frac13$
+ $-\frac16$
- $\frac16$
- $0$
why: $\sin x = x - \frac{x^3}{3!} + \cdots$.

## Radius of convergence
card: How do you find the radius of convergence $R$ of $\sum c_n x^n$?
back: $\frac1R = \limsup |c_n|^{1/n}$, or $\lim |c_{n+1}/c_n|$ when that exists.

quiz: The radius of convergence of $\sum \frac{x^n}{2^n}$ is
- $\frac12$
- $1$
+ $2$
- $\infty$
why: It is geometric in $x/2$, so it converges for $|x| < 2$.

## Using series to compute limits and approximations
card: Use series to find $\lim_{x \to 0} \frac{e^x - 1 - x}{x^2}$.
back: $e^x - 1 - x = \frac{x^2}{2} + O(x^3)$, so the limit is $\frac12$.

## Euler's formula from power series
card: State Euler's formula.
back: $e^{i\theta} = \cos\theta + i\sin\theta$, from splitting the series of $e^{i\theta}$ into real and imaginary parts.

quiz: $e^{i\pi} + 1 =$
+ $0$
- $1$
- $2$
- $i$
why: $e^{i\pi} = \cos\pi + i\sin\pi = -1$.
