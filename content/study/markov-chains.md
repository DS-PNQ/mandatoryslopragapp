---
note: markov-chains
---
## The Markov property and transition matrices
card: How do you get the distribution of a Markov chain after $n$ steps?
back: $\mu_n = \mu_0P^n$, with $\mu_0$ the initial row vector and $P$ the transition matrix.

## Stationary distributions
card: What is a stationary distribution?
back: A probability vector $\pi$ with $\pi P = \pi$: a left eigenvector for eigenvalue $1$.

quiz: For $P = \begin{pmatrix} 0.9 & 0.1 \\ 0.5 & 0.5 \end{pmatrix}$, the stationary distribution is
- $(\frac12, \frac12)$
+ $(\frac56, \frac16)$
- $(\frac16, \frac56)$
- $(0.9, 0.1)$
why: With $a = 0.1$, $b = 0.5$: $\pi = (\frac{b}{a + b}, \frac{a}{a + b}) = (\frac56, \frac16)$.

## Irreducibility, periodicity and convergence
card: When does a finite Markov chain converge to its stationary distribution from any start?
back: When it is irreducible and aperiodic.

quiz: A chain that alternates deterministically between two states is
- aperiodic and convergent
+ irreducible but periodic, so it does not converge
- reducible
- absorbing
why: Its period is $2$, so $\mu_0P^n$ oscillates.

## Absorbing chains and hitting probabilities
card: In fair gambler's ruin on $\{0, \ldots, N\}$ from $i$, what is the chance of reaching $N$ first?
back: $i/N$; the expected duration is $i(N - i)$.

## Random walks and PageRank
card: What is the stationary distribution of the simple random walk on a connected graph?
back: $\pi_v = \frac{\deg v}{2|E|}$.

quiz: The random jump in PageRank (probability $1 - \alpha$) is there to
+ make the chain irreducible and aperiodic so it converges
- make every page equally ranked
- remove dangling links from the graph
- speed up the crawl
why: Teleportation connects all pages, which gives a unique stationary distribution.
