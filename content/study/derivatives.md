---
note: derivatives
---
## Definition of the derivative
card: Define $f'(a)$.
back: $f'(a) = \lim_{h \to 0} \frac{f(a + h) - f(a)}{h}$, when the limit exists.

quiz: Which function is continuous but not differentiable at $0$?
- $x^2$
+ $|x|$
- $\sin x$
- $e^x$
why: The one-sided difference quotients of $|x|$ at $0$ are $-1$ and $+1$.

## Product, quotient and chain rules
card: State the chain rule.
back: $(f \circ g)'(x) = f'(g(x))\,g'(x)$.

quiz: $\frac{d}{dx}\sin(x^2) =$
- $\cos(x^2)$
+ $2x\cos(x^2)$
- $2x\sin(x^2)$
- $\cos(2x)$
why: Chain rule with outer $\sin$ and inner $x^2$.

## Derivatives of standard functions
card: What are the derivatives of $\ln x$, $e^x$ and $\tan x$?
back: $\frac1x$, $e^x$ and $\sec^2 x$.

## Rolle's theorem and the mean value theorem
card: State the mean value theorem.
back: If $f$ is continuous on $[a, b]$ and differentiable on $(a, b)$, then $f'(c) = \frac{f(b) - f(a)}{b - a}$ for some $c \in (a, b)$.

quiz: A consequence of the mean value theorem is
+ $f' = 0$ on an interval implies $f$ is constant there
- every continuous function is differentiable
- $f'$ is always continuous
- $f$ has a root between any two points
why: For any $x < y$, $f(y) - f(x) = f'(c)(y - x) = 0$.

## L'Hôpital's rule
card: When can you use L'Hôpital's rule?
back: For a $\frac00$ or $\frac\infty\infty$ form, if $\lim f'/g'$ exists, then $\lim f/g$ equals it.

quiz: $\lim_{x \to 0} \frac{1 - \cos x}{x^2} =$
- $0$
+ $\frac12$
- $1$
- $\infty$
why: Two applications: $\frac{\sin x}{2x} \to \frac12$.

## Optimization and critical points
card: What is the second derivative test at a critical point $c$?
back: If $f'(c) = 0$ and $f''(c) > 0$, $c$ is a local minimum; if $f''(c) < 0$, a local maximum; if $f''(c) = 0$, the test is inconclusive.
