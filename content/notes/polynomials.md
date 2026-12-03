---
id: polynomials
title: Polynomials and their roots
area: Algebra
---
## Division algorithm and the remainder theorem

For polynomials $f, g$ over a field with $g \ne 0$, there are unique $q, r$ with $f = qg + r$ and $\deg r < \deg g$. Dividing by $x - a$ leaves the constant remainder $f(a)$ (the remainder theorem), so $a$ is a root exactly when $(x - a) \mid f$ (the factor theorem). Consequently a nonzero polynomial of degree $n$ over a field has at most $n$ roots. Over $\mathbb Z/8$, which is not a field, $x^2 - 1$ has four roots: $1, 3, 5, 7$.

## Fundamental theorem of algebra

Every nonconstant polynomial with complex coefficients has a complex root. By induction with the factor theorem, a degree-$n$ polynomial factors as $a_n \prod_{k=1}^n (x - z_k)$ over $\mathbb C$, counting multiplicity. For real coefficients the non-real roots come in conjugate pairs, so every real polynomial factors into real linear and irreducible quadratic factors, and every real polynomial of odd degree has a real root. A short proof uses Liouville's theorem: if $p$ had no root, $1/p$ would be bounded and entire, hence constant.

## Vieta's formulas

If $x^n + a_{n-1}x^{n-1} + \cdots + a_0$ has roots $r_1, \ldots, r_n$, then the elementary symmetric functions of the roots are, up to sign, the coefficients:

$$\sum_i r_i = -a_{n-1}, \qquad \sum_{i<j} r_i r_j = a_{n-2}, \qquad \prod_i r_i = (-1)^n a_0.$$

For a quadratic $x^2 + bx + c$ the roots have sum $-b$ and product $c$. Example: if $r, s$ are the roots of $x^2 - 5x + 3$, then $r^2 + s^2 = (r + s)^2 - 2rs = 25 - 6 = 19$, without solving.

## Rational root theorem and irreducibility

If $p/q$ in lowest terms is a root of $a_n x^n + \cdots + a_0$ with integer coefficients, then $p \mid a_0$ and $q \mid a_n$. So $x^3 - 2$ has no rational root, and $\sqrt[3]2$ is irrational. Eisenstein's criterion: if a prime $p$ divides every coefficient except the leading one and $p^2 \nmid a_0$, the polynomial is irreducible over $\mathbb Q$. Example: $x^n - 2$ is irreducible for every $n$. Gauss's lemma says a primitive integer polynomial that factors over $\mathbb Q$ factors over $\mathbb Z$.

## Solving cubics and quartics

The quadratic formula $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$ has discriminant $\Delta = b^2 - 4ac$: two real roots if $\Delta > 0$, a double root if $\Delta = 0$, conjugate complex roots if $\Delta < 0$. Cubics and quartics also have formulas in radicals (Cardano, Ferrari): the depressed cubic $t^3 + pt + q$ has a root $\sqrt[3]{-\frac q2 + \sqrt D} + \sqrt[3]{-\frac q2 - \sqrt D}$ with $D = \frac{q^2}{4} + \frac{p^3}{27}$. The Abel–Ruffini theorem, explained by Galois theory, says there is no general formula in radicals for degree $5$ or more; $x^5 - x - 1$ is not solvable by radicals.
