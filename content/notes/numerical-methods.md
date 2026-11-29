---
id: numerical-methods
title: Numerical methods
area: Numerical analysis
---
## Floating point and rounding error

A double-precision number stores $53$ significant bits, so the machine epsilon is $\varepsilon = 2^{-52} \approx 2.2 \times 10^{-16}$ and each arithmetic operation has relative error at most $\varepsilon/2$. Subtracting nearly equal numbers loses significant digits (catastrophic cancellation): $\sqrt{x + 1} - \sqrt x$ for large $x$ is better computed as $1/(\sqrt{x + 1} + \sqrt x)$. Similarly the quadratic formula should compute the larger-magnitude root first and the other from $x_1 x_2 = c/a$.

## Bisection and Newton's method

Bisection: if $f$ is continuous and $f(a)f(b) < 0$, halve the interval keeping the sign change; after $n$ steps the root is located to within $(b - a)/2^{n+1}$, so each step gains one bit. Newton's method iterates

$$x_{n+1} = x_n - \frac{f(x_n)}{f'(x_n)}.$$

Near a simple root with $f$ twice differentiable it converges quadratically: $|e_{n+1}| \approx \frac{|f''(r)|}{2|f'(r)|} e_n^2$, so the number of correct digits roughly doubles each step. It can diverge from a poor start or stall where $f' \approx 0$. Example: $x_{n+1} = \frac12(x_n + 2/x_n)$ is Newton's method for $\sqrt 2$. The secant method replaces $f'$ by a difference quotient and converges with order $\frac{1 + \sqrt 5}{2} \approx 1.618$.

## Numerical integration

The trapezoidal rule with $n$ subintervals of width $h$ has error $-\frac{(b - a)h^2}{12} f''(\xi)$, so it is second order. Simpson's rule fits parabolas through pairs of subintervals,

$$\int_a^b f \approx \frac h3\left[f_0 + 4f_1 + 2f_2 + 4f_3 + \cdots + 4f_{n-1} + f_n\right],$$

with $n$ even and error $-\frac{(b - a)h^4}{180} f^{(4)}(\xi)$, so it is exact for cubics. Halving $h$ divides the trapezoid error by about $4$ and the Simpson error by about $16$. Gaussian quadrature with $n$ nodes is exact for polynomials of degree up to $2n - 1$.

## Euler and Runge–Kutta methods

For $y' = f(t, y)$, Euler's method steps $y_{n+1} = y_n + h f(t_n, y_n)$. Its local error is $O(h^2)$ and its global error $O(h)$, so it is first order. The classical fourth-order Runge–Kutta method combines four slope evaluations,

$$y_{n+1} = y_n + \frac h6(k_1 + 2k_2 + 2k_3 + k_4),$$

with global error $O(h^4)$. Stiff equations, such as $y' = -1000y$, force explicit methods to take tiny steps for stability (Euler needs $h < 0.002$); implicit methods such as backward Euler $y_{n+1} = y_n + h f(t_{n+1}, y_{n+1})$ are stable for any $h > 0$ on that equation.

## Conditioning of linear systems

The condition number $\kappa(A) = \|A\|\,\|A^{-1}\|$ bounds how relative errors in $b$ grow in the solution of $Ax = b$:

$$\frac{\|\delta x\|}{\|x\|} \le \kappa(A)\frac{\|\delta b\|}{\|b\|}.$$

In the 2-norm $\kappa(A) = \sigma_{\max}/\sigma_{\min}$. A rule of thumb: with $\kappa \approx 10^k$ one loses about $k$ digits. Gaussian elimination with partial pivoting is backward stable in practice and costs about $\frac23 n^3$ operations. The Hilbert matrix $H_{ij} = 1/(i + j - 1)$ is a classic ill-conditioned example: $\kappa(H_{10}) \approx 1.6 \times 10^{13}$.

## Polynomial interpolation

Through $n + 1$ points with distinct nodes passes exactly one polynomial of degree at most $n$; the Lagrange form is $p(x) = \sum_i y_i \prod_{j \ne i} \frac{x - x_j}{x_i - x_j}$. The error is $f(x) - p(x) = \frac{f^{(n+1)}(\xi)}{(n+1)!}\prod_i (x - x_i)$. With equally spaced nodes, high-degree interpolation can oscillate wildly near the ends (Runge's phenomenon, for $1/(1 + 25x^2)$ on $[-1, 1]$); Chebyshev nodes $x_k = \cos\frac{(2k+1)\pi}{2n+2}$ minimise the node product and avoid it. Cubic splines are a common alternative.
