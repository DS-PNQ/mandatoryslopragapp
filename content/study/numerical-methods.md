---
note: numerical-methods
---
## Floating point and rounding error
card: What is catastrophic cancellation?
back: Subtracting nearly equal floating-point numbers loses significant digits; rewrite the formula (e.g. $\sqrt{x + 1} - \sqrt x = 1/(\sqrt{x + 1} + \sqrt x)$).

quiz: Machine epsilon for IEEE double precision is about
- $10^{-8}$
+ $2.2 \times 10^{-16}$
- $10^{-32}$
- $1.2 \times 10^{-7}$
why: $2^{-52} \approx 2.2 \times 10^{-16}$ from 53 significant bits.

## Bisection and Newton's method
card: Write Newton's iteration and its convergence order.
back: $x_{n+1} = x_n - f(x_n)/f'(x_n)$; quadratic convergence near a simple root.

quiz: Newton's method for $\sqrt2$ iterates
+ $x_{n+1} = \frac12\left(x_n + \frac2{x_n}\right)$
- $x_{n+1} = x_n - \frac2{x_n}$
- $x_{n+1} = \frac{x_n + 2}{2}$
- $x_{n+1} = x_n^2 - 2$
why: With $f(x) = x^2 - 2$: $x - \frac{x^2 - 2}{2x} = \frac12(x + 2/x)$.

## Numerical integration
card: What is the order of the error of Simpson's rule?
back: $O(h^4)$: error $-\frac{(b - a)h^4}{180}f^{(4)}(\xi)$, exact for cubics.

quiz: Halving $h$ in the composite trapezoidal rule divides the error by about
- $2$
+ $4$
- $8$
- $16$
why: The error is $O(h^2)$.

## Euler and Runge–Kutta methods
card: What is the global order of Euler's method and of classical RK4?
back: Euler: first order, $O(h)$. RK4: fourth order, $O(h^4)$.

quiz: For $y' = -1000y$, forward Euler is stable only for
+ $h < 0.002$
- $h < 1$
- any $h > 0$
- $h < 0.1$
why: Stability needs $|1 - 1000h| < 1$.

## Conditioning of linear systems
card: What is the 2-norm condition number of a matrix?
back: $\kappa(A) = \sigma_{\max}/\sigma_{\min}$; with $\kappa \approx 10^k$ expect to lose about $k$ digits.

## Polynomial interpolation
card: What is Runge's phenomenon and how is it avoided?
back: High-degree interpolation at equally spaced nodes oscillates near the ends; Chebyshev nodes or splines avoid it.
