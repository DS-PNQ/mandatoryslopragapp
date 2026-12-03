---
note: multivariable
---
## Partial derivatives and the gradient
card: In which direction does $f$ increase fastest, and at what rate?
back: Along $\nabla f$, at rate $\|\nabla f\|$. The directional derivative along a unit vector $u$ is $\nabla f \cdot u$.

quiz: For $f(x, y) = x^2 y$, $\nabla f(1, 2) =$
+ $(4, 1)$
- $(2, 1)$
- $(4, 2)$
- $(1, 4)$
why: $\nabla f = (2xy, x^2)$, which at $(1, 2)$ is $(4, 1)$.

## Multivariable chain rule and the Jacobian
card: What is the Jacobian of polar coordinates $(r, \theta) \mapsto (r\cos\theta, r\sin\theta)$?
back: Its determinant is $r$, so $dx\,dy = r\,dr\,d\theta$.

## Lagrange multipliers
card: What is the Lagrange multiplier condition for extremising $f$ subject to $g = c$?
back: $\nabla f = \lambda \nabla g$ at the extremum, together with $g = c$ (assuming $\nabla g \ne 0$).

quiz: The maximum of $xy$ subject to $x + y = 10$ is
- $20$
+ $25$
- $50$
- $100$
why: $\nabla(xy) = \lambda\nabla(x + y)$ gives $y = x = 5$.

## Double integrals and change of variables
card: State the change of variables formula for double integrals.
back: $\iint_D f(x, y)\,dx\,dy = \iint_{D'} f(x(u, v), y(u, v))\,|\det J|\,du\,dv$.

quiz: $\iint_{\mathbb R^2} e^{-(x^2 + y^2)}\,dx\,dy =$
- $1$
- $\sqrt\pi$
+ $\pi$
- $2\pi$
why: In polar coordinates $\int_0^{2\pi}\int_0^\infty e^{-r^2} r\,dr\,d\theta = 2\pi \cdot \frac12$.

## Second derivative test in two variables
card: At a critical point, what does $D = f_{xx}f_{yy} - f_{xy}^2 < 0$ mean?
back: A saddle point. $D > 0$ with $f_{xx} > 0$ is a local minimum, with $f_{xx} < 0$ a local maximum; $D = 0$ is inconclusive.
