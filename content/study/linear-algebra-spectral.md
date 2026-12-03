---
note: linear-algebra-spectral
---
## Eigenvalues and eigenvectors
card: How do you find the eigenvalues of a matrix $A$?
back: Solve the characteristic equation $\det(A - \lambda I) = 0$.

quiz: The eigenvalues of $\begin{pmatrix} 2 & 1 \\ 0 & 3 \end{pmatrix}$ are
+ $2$ and $3$
- $1$ and $5$
- $2$ and $1$
- $0$ and $5$
why: A triangular matrix has its diagonal entries as eigenvalues.

## Diagonalization
card: When is an $n \times n$ matrix diagonalizable?
back: When it has $n$ linearly independent eigenvectors; then $A = PDP^{-1}$. Distinct eigenvalues are enough.

quiz: Which matrix is not diagonalizable?
- $\begin{pmatrix} 1 & 0 \\ 0 & 2 \end{pmatrix}$
+ $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$
- $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$
- $\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}$
why: The shear has the double eigenvalue $1$ with only one independent eigenvector.

## Inner products and Gram–Schmidt
card: What does Gram–Schmidt do?
back: It turns a linearly independent list into an orthonormal list with the same span, by subtracting projections onto earlier vectors and normalising.

## Spectral theorem
card: State the spectral theorem for real symmetric matrices.
back: A real symmetric matrix has real eigenvalues and an orthonormal basis of eigenvectors: $A = QDQ^T$ with $Q$ orthogonal.

## Singular value decomposition
card: What is the SVD of a matrix $A$?
back: $A = U\Sigma V^T$ with $U, V$ orthogonal and $\Sigma$ diagonal with nonnegative singular values, the square roots of the eigenvalues of $A^TA$.

quiz: The singular values of $A$ are the square roots of the eigenvalues of
- $A$
- $A + A^T$
+ $A^TA$
- $A^{-1}$
why: $A^TA = V\Sigma^2V^T$.

## Least squares and projections
card: What are the normal equations for least squares?
back: $A^TA\hat x = A^Tb$; $\hat x$ minimises $\|Ax - b\|$ and $A\hat x$ is the projection of $b$ onto the column space.
