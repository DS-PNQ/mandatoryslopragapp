---
note: convex-optimization
---
## Convex sets and functions
card: Why are convex problems easier to optimise?
back: Every local minimum of a convex function over a convex set is a global minimum.

quiz: A twice-differentiable function on $\mathbb R^n$ is convex exactly when
- its gradient is zero somewhere
+ its Hessian is positive semidefinite everywhere
- it is bounded below
- its Hessian is diagonal
why: The second-order condition for convexity is $\nabla^2 f \succeq 0$.

## Jensen's inequality
card: State Jensen's inequality.
back: For convex $\varphi$: $\varphi(\mathbb E X) \le \mathbb E\,\varphi(X)$.

## Gradient descent and convergence rates
card: What step size and rate does gradient descent get on an $L$-smooth convex function?
back: With step $1/L$, $f(x_k) - f^* \le \frac{L\|x_0 - x^*\|^2}{2k}$, an $O(1/k)$ rate; strong convexity gives linear convergence.

## Lagrangian duality and KKT conditions
card: What are the KKT conditions?
back: Stationarity of the Lagrangian, primal feasibility, dual feasibility ($\lambda \ge 0$) and complementary slackness ($\lambda_i g_i = 0$).

quiz: Complementary slackness says that for each inequality constraint
- $\lambda_i = 0$ always
+ either $\lambda_i = 0$ or the constraint is active
- the constraint is always active
- $\lambda_i < 0$
why: $\lambda_i g_i(x^*) = 0$: a multiplier can be nonzero only on an active constraint.
