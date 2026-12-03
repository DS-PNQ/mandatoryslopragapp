---
note: vector-calculus
---
## Divergence and curl
card: What are $\nabla \times \nabla f$ and $\nabla \cdot (\nabla \times \mathbf F)$ for smooth fields?
back: Both are zero.

quiz: The curl of $\mathbf F = (-y, x, 0)$ is
- $(0, 0, 0)$
+ $(0, 0, 2)$
- $(0, 0, 1)$
- $(1, 1, 0)$
why: $Q_x - P_y = 1 - (-1) = 2$.

## Line integrals and conservative fields
card: What is special about line integrals of a gradient field?
back: They are path independent: $\int_C \nabla f \cdot d\mathbf r = f(\text{end}) - f(\text{start})$, and zero around closed loops.

## Green's theorem
card: State Green's theorem.
back: $\oint_C P\,dx + Q\,dy = \iint_D (Q_x - P_y)\,dA$ for a counterclockwise boundary $C$ of $D$.

quiz: Green's theorem gives the area of a region as
+ $\frac12\oint_C x\,dy - y\,dx$
- $\oint_C x\,dx$
- $\oint_C y\,dy$
- $\frac12\oint_C x\,dx + y\,dy$
why: With $P = -y/2$, $Q = x/2$, $Q_x - P_y = 1$.

## Stokes' theorem
card: State Stokes' theorem.
back: $\oint_{\partial S} \mathbf F \cdot d\mathbf r = \iint_S (\nabla \times \mathbf F) \cdot d\mathbf S$.

## Divergence theorem
card: State the divergence theorem.
back: The outward flux through a closed surface equals the integral of the divergence over the enclosed volume.

quiz: The outward flux of $\mathbf F = (x, y, z)$ through the sphere of radius $R$ is
- $\frac43\pi R^3$
+ $4\pi R^3$
- $4\pi R^2$
- $0$
why: $\nabla \cdot \mathbf F = 3$, times the volume $\frac43\pi R^3$.

## Surface integrals and flux
card: What is the area element of a parametrised surface $\mathbf r(u, v)$?
back: $dS = |\mathbf r_u \times \mathbf r_v|\,du\,dv$.
