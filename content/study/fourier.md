---
note: fourier
---
## Fourier series
card: What are the Fourier coefficients of a $2\pi$-periodic function?
back: $a_n = \frac1\pi\int_{-\pi}^\pi f(x)\cos nx\,dx$ and $b_n = \frac1\pi\int_{-\pi}^\pi f(x)\sin nx\,dx$.

quiz: The Fourier series of an odd function contains only
- cosine terms
+ sine terms
- a constant term
- both sines and cosines
why: $f(x)\cos nx$ is odd, so every $a_n$ integrates to $0$.

## Convergence of Fourier series
card: What does the Fourier series converge to at a jump discontinuity?
back: The average of the left and right limits, for piecewise smooth $f$ (Dirichlet's theorem). Near the jump it overshoots by about 9% (Gibbs phenomenon).

## A worked example and the Basel sum
card: How does Fourier analysis prove $\sum 1/n^2 = \pi^2/6$?
back: Expand $f(x) = x$ (or $x^2$) on $[-\pi, \pi]$ and apply Parseval's identity (or evaluate at a point).

## Fourier transform
card: What does the Fourier transform do to a derivative?
back: It becomes multiplication: $\widehat{f'}(\xi) = 2\pi i\xi\,\hat f(\xi)$ (with the $e^{-2\pi ix\xi}$ convention).

quiz: The Fourier transform turns convolution into
- addition
+ multiplication
- differentiation
- conjugation
why: $\widehat{f * g} = \hat f\,\hat g$.
