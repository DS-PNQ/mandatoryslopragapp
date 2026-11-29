---
id: markov-chains
title: Markov chains
area: Probability
---
## The Markov property and transition matrices

A sequence of random states $X_0, X_1, \ldots$ in a finite set is a Markov chain if the next state depends only on the current one: $P(X_{n+1} = j \mid X_n = i, X_{n-1}, \ldots, X_0) = p_{ij}$. The transition matrix $P = (p_{ij})$ is stochastic: entries are nonnegative and each row sums to $1$. If the distribution at time $n$ is the row vector $\mu_n$, then $\mu_{n+1} = \mu_n P$, so $\mu_n = \mu_0 P^n$, and the $n$-step transition probabilities are the entries of $P^n$ (the Chapman–Kolmogorov equations).

## Stationary distributions

A distribution $\pi$ is stationary if $\pi P = \pi$, that is, $\pi$ is a left eigenvector of $P$ for eigenvalue $1$ with nonnegative entries summing to $1$. For the two-state chain

$$P = \begin{pmatrix} 1 - a & a \\ b & 1 - b \end{pmatrix}, \qquad \pi = \left(\frac{b}{a + b}, \frac{a}{a + b}\right).$$

A chain satisfies detailed balance if $\pi_i p_{ij} = \pi_j p_{ji}$ for all $i, j$; detailed balance implies stationarity and makes the chain reversible. Markov chain Monte Carlo (the Metropolis–Hastings algorithm) builds a chain with a desired $\pi$ by enforcing detailed balance.

## Irreducibility, periodicity and convergence

A chain is irreducible if every state can reach every other. The period of state $i$ is $\gcd\{n \ge 1 : (P^n)_{ii} > 0\}$; the chain is aperiodic if every period is $1$. A finite irreducible chain has a unique stationary distribution, with $\pi_i = 1/\mathbb E_i[T_i]$ where $T_i$ is the return time to $i$. If it is also aperiodic, then $\mu_0 P^n \to \pi$ from every starting distribution (the convergence theorem). The two-cycle that alternates between two states is irreducible but periodic, so its distribution oscillates instead of converging.

## Absorbing chains and hitting probabilities

A state is absorbing if $p_{ii} = 1$. Hitting probabilities $h_i = P_i(\text{reach } A)$ solve the linear system $h_i = 1$ for $i \in A$ and $h_i = \sum_j p_{ij} h_j$ otherwise, and expected hitting times solve $k_i = 0$ on $A$, $k_i = 1 + \sum_j p_{ij} k_j$ otherwise. Gambler's ruin: a fair random walk on $\{0, 1, \ldots, N\}$ started at $i$ reaches $N$ before $0$ with probability $i/N$, and the expected duration is $i(N - i)$.

## Random walks and PageRank

The simple random walk on a connected graph moves to a uniformly chosen neighbour; its stationary distribution is $\pi_v = \deg v / 2|E|$, and it is reversible. PageRank is the stationary distribution of a random surfer who follows a random outgoing link with probability $\alpha$ (typically $0.85$) and jumps to a uniformly random page otherwise. The jump makes the chain irreducible and aperiodic, so power iteration $\mu \leftarrow \mu P$ converges, at rate $\alpha^n$.
