---
note: complex-analysis
---
## Complex numbers and polar form
card: How do you multiply complex numbers in polar form?
back: Multiply the moduli and add the arguments: $r_1e^{i\theta_1}\cdot r_2e^{i\theta_2} = r_1r_2e^{i(\theta_1 + \theta_2)}$.

quiz: $(1 + i)^8 =$
- $8$
+ $16$
- $16i$
- $-16$
why: $1 + i = \sqrt2 e^{i\pi/4}$, so $(1 + i)^8 = 2^4 e^{2\pi i} = 16$.

## Holomorphic functions and the Cauchy–Riemann equations
card: State the Cauchy–Riemann equations for $f = u + iv$.
back: $u_x = v_y$ and $u_y = -v_x$.

quiz: Which function is holomorphic on $\mathbb C$?
- $\bar z$
- $|z|^2$
+ $e^z$
- $\operatorname{Re} z$
why: $e^z$ satisfies Cauchy–Riemann everywhere; the others fail them.

## Cauchy's theorem and integral formula
card: State Cauchy's integral formula.
back: For $f$ holomorphic inside and on a simple closed curve $C$ around $a$: $f(a) = \frac{1}{2\pi i}\oint_C \frac{f(z)}{z - a}\,dz$.

## Residue theorem
card: State the residue theorem.
back: $\oint_C f(z)\,dz = 2\pi i\sum \operatorname{Res}(f, z_k)$ over the poles $z_k$ inside $C$.

quiz: $\oint_{|z| = 1} \frac{dz}{z} =$
- $0$
- $1$
+ $2\pi i$
- $\pi i$
why: The residue of $1/z$ at $0$ is $1$.
