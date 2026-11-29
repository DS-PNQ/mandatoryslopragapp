---
note: number-theory
---
## Divisibility and the Euclidean algorithm
card: How does the Euclidean algorithm compute $\gcd(a, b)$?
back: Repeatedly replace $(a, b)$ by $(b, a \bmod b)$; the last nonzero remainder is the gcd.

quiz: $\gcd(252, 198) =$
- $6$
+ $18$
- $36$
- $9$
why: $252 = 198 + 54$, $198 = 3\cdot54 + 36$, $54 = 36 + 18$, $36 = 2\cdot18$.

## Bézout's identity
card: State Bézout's identity.
back: For integers $a, b$ not both zero there are integers $x, y$ with $ax + by = \gcd(a, b)$.

## Primes and unique factorization
card: Sketch Euclid's proof that there are infinitely many primes.
back: Given primes $p_1, \ldots, p_k$, the number $p_1\cdots p_k + 1$ has a prime factor not in the list.

## Modular arithmetic
card: When does $a$ have an inverse modulo $n$?
back: Exactly when $\gcd(a, n) = 1$; Bézout's $x$ in $ax + ny = 1$ is the inverse.

quiz: The inverse of $3$ modulo $7$ is
- $2$
- $3$
+ $5$
- $6$
why: $3 \cdot 5 = 15 \equiv 1 \pmod 7$.

## Fermat's little theorem and Euler's theorem
card: State Euler's theorem.
back: If $\gcd(a, n) = 1$ then $a^{\varphi(n)} \equiv 1 \pmod n$; Fermat's little theorem is the case $n = p$ prime.

quiz: $2^{100} \bmod 7 =$
+ $2$
- $1$
- $4$
- $3$
why: $2^3 = 8 \equiv 1$, and $100 = 3\cdot33 + 1$, so $2^{100} \equiv 2$.

## Chinese remainder theorem
card: State the Chinese remainder theorem.
back: If $n_1, \ldots, n_k$ are pairwise coprime, the system $x \equiv a_i \pmod{n_i}$ has a unique solution modulo $n_1\cdots n_k$.

quiz: Solve $x \equiv 2 \pmod 3$, $x \equiv 3 \pmod 5$, $x \equiv 2 \pmod 7$.
- $8$
+ $23$
- $38$
- $53$
why: $23 = 3\cdot7 + 2 = 5\cdot4 + 3 = 7\cdot3 + 2$, unique modulo $105$.
