---
note: information-theory
---
## Entropy
card: Define the Shannon entropy of a discrete distribution.
back: $H = -\sum p_i\log_2 p_i$ bits; maximal ($\log_2 n$) for the uniform distribution on $n$ outcomes.

quiz: A fair six-sided die has entropy
- $6$ bits
+ $\log_2 6 \approx 2.585$ bits
- $1$ bit
- $3$ bits
why: Uniform on $6$ outcomes: $\log_2 6$.

## Kullback–Leibler divergence and cross-entropy
card: Is KL divergence a metric?
back: No: it is nonnegative and zero only when $p = q$ (Gibbs), but it is not symmetric and fails the triangle inequality.

quiz: Cross-entropy $H(p, q)$ equals
+ $H(p) + D_{KL}(p\,\|\,q)$
- $H(q) + D_{KL}(q\,\|\,p)$
- $H(p) - H(q)$
- $D_{KL}(p\,\|\,q)$ alone
why: $-\sum p\log q = -\sum p\log p + \sum p\log\frac pq$.

## Mutual information
card: When is the mutual information $I(X; Y)$ zero?
back: Exactly when $X$ and $Y$ are independent.

## Source coding and Huffman codes
card: State Shannon's source coding bound for optimal prefix codes.
back: $H(X) \le L < H(X) + 1$.

quiz: Huffman coding of probabilities $\frac12, \frac14, \frac18, \frac18$ has expected length
- $2$
+ $1.75$
- $1.5$
- $2.25$
why: Lengths $1, 2, 3, 3$ give $0.5 + 0.5 + 0.375 + 0.375 = 1.75$, equal to the entropy.

## Channel capacity
card: What is the capacity of a binary symmetric channel with flip probability $p$?
back: $C = 1 - H_2(p)$ bits per use; zero at $p = \frac12$.
