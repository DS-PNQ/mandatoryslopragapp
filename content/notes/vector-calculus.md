---
id: vector-calculus
title: Vector calculus and the integral theorems
area: Calculus
---
## Divergence and curl

For a vector field $\mathbf F = (P, Q, R)$ on $\mathbb R^3$, the divergence $\nabla \cdot \mathbf F = P_x + Q_y + R_z$ measures net outflow per unit volume, and the curl $\nabla \times \mathbf F = (R_y - Q_z,\; P_z - R_x,\; Q_x - P_y)$ measures infinitesimal rotation. Two identities hold for smooth fields: $\nabla \times (\nabla f) = \mathbf 0$ and $\nabla \cdot (\nabla \times \mathbf F) = 0$. The Laplacian is $\nabla^2 f = \nabla \cdot \nabla f = f_{xx} + f_{yy} + f_{zz}$. Example: $\mathbf F = (-y, x, 0)$ has divergence $0$ and curl $(0, 0, 2)$.

## Line integrals and conservative fields

The work of $\mathbf F$ along a curve $C$ parametrised by $\mathbf r(t)$, $a \le t \le b$, is $\int_C \mathbf F \cdot d\mathbf r = \int_a^b \mathbf F(\mathbf r(t)) \cdot \mathbf r'(t)\,dt$. A field is conservative if $\mathbf F = \nabla f$ for a potential $f$; then the fundamental theorem for line integrals gives

$$\int_C \nabla f \cdot d\mathbf r = f(\mathbf r(b)) - f(\mathbf r(a)),$$

so the integral is path independent and vanishes around closed curves. On a simply connected domain, $\nabla \times \mathbf F = \mathbf 0$ implies $\mathbf F$ is conservative. The field $\frac{(-y, x)}{x^2 + y^2}$ on the punctured plane has zero curl but circulation $2\pi$ around the unit circle, because the domain has a hole.

## Green's theorem

For a positively oriented (counterclockwise), piecewise smooth simple closed curve $C$ bounding a region $D$ in the plane,

$$\oint_C P\,dx + Q\,dy = \iint_D \left(\frac{\partial Q}{\partial x} - \frac{\partial P}{\partial y}\right) dA.$$

Taking $P = -y/2$, $Q = x/2$ gives area as a line integral: $A = \frac12\oint_C x\,dy - y\,dx$. For the ellipse $x = a\cos t$, $y = b\sin t$ this gives $\pi ab$.

## Stokes' theorem

For an oriented smooth surface $S$ with boundary curve $\partial S$ oriented by the right-hand rule,

$$\oint_{\partial S} \mathbf F \cdot d\mathbf r = \iint_S (\nabla \times \mathbf F) \cdot d\mathbf S.$$

Green's theorem is the flat case. Consequence: the flux of a curl through a surface depends only on its boundary, so any two surfaces with the same boundary give the same value. Stokes' theorem underlies Faraday's law, $\oint \mathbf E \cdot d\mathbf r = -\frac{d}{dt}\iint \mathbf B \cdot d\mathbf S$.

## Divergence theorem

For a solid region $V$ with closed boundary surface $\partial V$ oriented outward,

$$\iint_{\partial V} \mathbf F \cdot d\mathbf S = \iiint_V \nabla \cdot \mathbf F\, dV.$$

Example: for $\mathbf F = (x, y, z)$, $\nabla \cdot \mathbf F = 3$, so the outward flux through a sphere of radius $R$ is $3 \cdot \frac43\pi R^3 = 4\pi R^3$. Gauss's law $\oint \mathbf E \cdot d\mathbf S = Q/\varepsilon_0$ and the continuity equation $\partial_t \rho + \nabla \cdot \mathbf J = 0$ come from this theorem.

## Surface integrals and flux

For a surface parametrised by $\mathbf r(u, v)$, the area element is $dS = |\mathbf r_u \times \mathbf r_v|\,du\,dv$ and the oriented flux element is $d\mathbf S = (\mathbf r_u \times \mathbf r_v)\,du\,dv$. For a graph $z = g(x, y)$, $dS = \sqrt{1 + g_x^2 + g_y^2}\,dx\,dy$. Example: the sphere of radius $R$ in spherical angles has $dS = R^2 \sin\phi\, d\phi\, d\theta$, which integrates to the area $4\pi R^2$.
