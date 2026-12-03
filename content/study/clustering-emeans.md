---
note: clustering-emeans
---
## The k-means objective
card: What does k-means minimise?
back: The within-cluster sum of squared distances $\sum_j \sum_{x \in C_j} \|x - \mu_j\|^2$.

## Lloyd's algorithm
card: What are the two alternating steps of Lloyd's algorithm?
back: Assign each point to its nearest centroid; then move each centroid to the mean of its points. The objective never increases.

quiz: Lloyd's algorithm is guaranteed to converge to
- the global optimum
+ a local optimum (a fixed point)
- the median of the data
- $k$ equal-sized clusters
why: Each step lowers the objective and there are finitely many assignments, but the result depends on initialisation.

## Mini-batch updates with exponential moving averages
card: How does e-means update centroids?
back: It keeps exponential moving averages of each cluster's count and sum over mini-batches, and sets the centroid to sum divided by count.

## Cosine-annealed step size
card: How does e-means schedule its step size $\alpha(t)$?
back: Cosine annealing from the peak $\alpha_0$ down to $0.1\,\alpha_0$.

## Dead cluster revival by splitting
card: What does e-means do with a dead cluster?
back: Every few batches, a cluster below a fraction $\tau$ of the mean count takes half of a donor chosen in proportion to count, split by a small perturbation.

## Finalization and scaling laws
card: What is last-epoch-mean finalization?
back: The final centroids are the mean of the points assigned during the last epoch, removing the EMA lag.
