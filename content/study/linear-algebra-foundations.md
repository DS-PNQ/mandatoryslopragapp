---
note: linear-algebra-foundations
---
## Vector spaces, span and linear independence
card: When are vectors $v_1, \ldots, v_k$ linearly independent?
back: When $c_1v_1 + \cdots + c_kv_k = 0$ forces all $c_i = 0$.

quiz: In $\mathbb R^3$, the largest possible linearly independent set has
- 2 vectors
+ 3 vectors
- 4 vectors
- any number of vectors
why: The dimension of $\mathbb R^3$ is $3$; any $4$ vectors are dependent.

## Linear maps and the rank–nullity theorem
card: State the rank–nullity theorem.
back: For a linear map $T: V \to W$ with $V$ finite-dimensional, $\dim\ker T + \operatorname{rank} T = \dim V$.

quiz: A $5 \times 7$ matrix has rank $4$. Its null space has dimension
- $1$
+ $3$
- $4$
- $2$
why: Rank–nullity on the domain $\mathbb R^7$: $7 - 4 = 3$.

## Solving linear systems
card: When does $Ax = b$ have a solution?
back: Exactly when $b$ is in the column space of $A$, i.e. $\operatorname{rank}[A \mid b] = \operatorname{rank} A$.

## Determinants
card: What does $\det A = 0$ tell you about a square matrix $A$?
back: $A$ is singular: it is not invertible, its columns are dependent, and $Ax = 0$ has a nonzero solution.

quiz: If $A$ is $3 \times 3$ with $\det A = 2$, then $\det(2A) =$
- $4$
- $8$
+ $16$
- $6$
why: Scaling all $n$ rows by $2$ multiplies the determinant by $2^n = 8$, giving $16$.

## Inverse of a matrix
card: What is the inverse of $\begin{pmatrix} a & b \\ c & d \end{pmatrix}$?
back: $\frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$, provided $ad - bc \ne 0$.
