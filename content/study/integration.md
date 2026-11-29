---
note: integration
---
## Riemann integral
card: When is a bounded function Riemann integrable on $[a, b]$?
back: When its upper and lower Darboux sums can be made arbitrarily close; continuous and monotone functions qualify.

## Fundamental theorem of calculus
card: State both parts of the fundamental theorem of calculus.
back: If $f$ is continuous, $F(x) = \int_a^x f$ satisfies $F' = f$; and if $F' = f$ then $\int_a^b f = F(b) - F(a)$.

quiz: $\frac{d}{dx}\int_0^{x^2} \cos t\,dt =$
- $\cos x$
- $\cos(x^2)$
+ $2x\cos(x^2)$
- $\sin(x^2)$
why: FTC with the chain rule: $\cos(x^2)\cdot 2x$.

## Substitution
card: What is the substitution rule for definite integrals?
back: $\int_a^b f(g(x))g'(x)\,dx = \int_{g(a)}^{g(b)} f(u)\,du$.

## Integration by parts
card: State integration by parts.
back: $\int u\,dv = uv - \int v\,du$, from the product rule.

quiz: $\int_0^1 x e^x\,dx =$
- $e$
+ $1$
- $e - 1$
- $0$
why: With $u = x$, $dv = e^x dx$: $[xe^x - e^x]_0^1 = 0 - (-1) = 1$.

## Improper integrals
card: For which $p$ does $\int_1^\infty x^{-p}\,dx$ converge?
back: For $p > 1$, with value $\frac{1}{p - 1}$.

quiz: $\int_0^1 \frac{dx}{\sqrt x}$
- diverges
+ equals $2$
- equals $1$
- equals $\frac12$
why: $[2\sqrt x]_0^1 = 2$; at $0$ the singularity $x^{-1/2}$ has exponent below $1$.

## Partial fractions
card: How do you integrate $\frac{1}{x^2 - 1}$?
back: Split as $\frac12\left(\frac{1}{x - 1} - \frac{1}{x + 1}\right)$, giving $\frac12\ln\left|\frac{x - 1}{x + 1}\right| + C$.
