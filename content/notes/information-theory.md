---
id: information-theory
title: Information theory
area: Probability
---
## Entropy

The Shannon entropy of a discrete random variable $X$ with probabilities $p_i$ is

$$H(X) = -\sum_i p_i \log_2 p_i \text{ bits},$$

with $0\log 0 = 0$. It measures average surprise, or the average number of yes/no questions needed to identify the outcome. $0 \le H(X) \le \log_2 n$ for $n$ outcomes, with the maximum exactly for the uniform distribution. A fair coin has $1$ bit; a coin with $p = 0.9$ has $H \approx 0.469$ bits. For independent $X, Y$, $H(X, Y) = H(X) + H(Y)$; in general $H(X, Y) = H(X) + H(Y \mid X)$ (the chain rule).

## Kullback–Leibler divergence and cross-entropy

The KL divergence from $q$ to $p$ is $D_{KL}(p \,\|\, q) = \sum_i p_i \log\frac{p_i}{q_i}$. Gibbs' inequality states $D_{KL}(p \,\|\, q) \ge 0$, with equality exactly when $p = q$; it follows from Jensen's inequality for $\log$. KL is not symmetric and is not a metric. The cross-entropy $H(p, q) = -\sum p_i \log q_i = H(p) + D_{KL}(p \,\|\, q)$ is the loss minimised when training classifiers: minimising it over $q$ is maximum likelihood estimation.

## Mutual information

The mutual information $I(X; Y) = H(X) - H(X \mid Y) = H(X) + H(Y) - H(X, Y)$ is the reduction in uncertainty about $X$ from observing $Y$. Equivalently $I(X; Y) = D_{KL}(p_{XY} \,\|\, p_X p_Y)$, so $I \ge 0$ with equality exactly when $X$ and $Y$ are independent. Conditioning reduces entropy on average: $H(X \mid Y) \le H(X)$. The data processing inequality: if $X \to Y \to Z$ is a Markov chain then $I(X; Z) \le I(X; Y)$, so no processing of $Y$ can add information about $X$.

## Source coding and Huffman codes

A prefix code assigns codewords so that none is a prefix of another, so messages decode without separators. Kraft's inequality: codeword lengths $\ell_i$ of a binary prefix code satisfy $\sum 2^{-\ell_i} \le 1$, and any lengths satisfying it are achievable. Shannon's source coding theorem: the expected length $L$ of an optimal prefix code satisfies

$$H(X) \le L < H(X) + 1.$$

Huffman's algorithm builds an optimal code by repeatedly merging the two least likely symbols. For probabilities $\frac12, \frac14, \frac18, \frac18$ it gives lengths $1, 2, 3, 3$ and $L = 1.75 = H$.

## Channel capacity

A channel with input $X$ and output $Y$ has capacity $C = \max_{p(x)} I(X; Y)$. Shannon's noisy channel coding theorem: every rate below $C$ can be achieved with error probability tending to $0$, and no rate above $C$ can. The binary symmetric channel that flips each bit with probability $p$ has $C = 1 - H_2(p)$, where $H_2(p) = -p\log_2 p - (1 - p)\log_2(1 - p)$; at $p = \frac12$ the capacity is $0$. The Gaussian channel with signal-to-noise ratio $S/N$ has $C = \frac12\log_2(1 + S/N)$ bits per use.
