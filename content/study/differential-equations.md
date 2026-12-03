---
note: differential-equations
---
## Separable equations
card: How do you solve a separable equation $y' = g(x)h(y)$?
back: Write $\frac{dy}{h(y)} = g(x)\,dx$ and integrate both sides.

quiz: The solution of $y' = ky$ with $y(0) = y_0$ is
+ $y_0e^{kx}$
- $y_0 + kx$
- $y_0e^{-kx}$
- $ky_0x$
why: Separate: $\ln|y| = kx + C$.

## First-order linear equations
card: What integrating factor solves $y' + p(x)y = q(x)$?
back: $\mu(x) = e^{\int p\,dx}$; then $(\mu y)' = \mu q$.

## Second-order linear equations with constant coefficients
card: What is the general solution of $ay'' + by' + cy = 0$ when the characteristic equation has a double root $r$?
back: $y = (C_1 + C_2x)e^{rx}$.

quiz: The general solution of $y'' + y = 0$ is
- $C_1e^x + C_2e^{-x}$
+ $C_1\cos x + C_2\sin x$
- $(C_1 + C_2x)e^x$
- $C_1 + C_2x$
why: The characteristic roots are $\pm i$.

## Existence and uniqueness
card: State the Picard–Lindelöf theorem.
back: If $f(t, y)$ is continuous and Lipschitz in $y$ near $(t_0, y_0)$, then $y' = f(t, y)$, $y(t_0) = y_0$ has a unique local solution.

quiz: Which IVP has more than one solution?
- $y' = y$, $y(0) = 1$
+ $y' = \sqrt{|y|}$, $y(0) = 0$
- $y' = \sin y$, $y(0) = 0$
- $y' = 2t$, $y(0) = 0$
why: $\sqrt{|y|}$ is not Lipschitz at $0$; both $y = 0$ and $y = t^2/4$ for $t \ge 0$ work.

## Linear systems and the matrix exponential
card: What is the solution of $x' = Ax$, $x(0) = x_0$?
back: $x(t) = e^{tA}x_0$, where $e^{tA} = \sum \frac{(tA)^k}{k!}$.

## Laplace transform
card: What is the Laplace transform of $y'$?
back: $\mathcal L\{y'\} = sY(s) - y(0)$.

quiz: $\mathcal L\{e^{at}\} =$
- $\frac{1}{s + a}$
+ $\frac{1}{s - a}$
- $\frac{a}{s^2 + a^2}$
- $\frac{s}{s^2 - a^2}$
why: $\int_0^\infty e^{-(s - a)t}\,dt = \frac{1}{s - a}$ for $s > a$.
