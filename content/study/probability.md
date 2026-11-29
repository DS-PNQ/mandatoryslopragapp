---
note: probability
---
## Axioms and basic rules
card: State inclusion–exclusion for two events.
back: $P(A \cup B) = P(A) + P(B) - P(A \cap B)$.

## Conditional probability and Bayes' theorem
card: State Bayes' theorem.
back: $P(A \mid B) = \frac{P(B \mid A)P(A)}{P(B)}$, with $P(B) = \sum_i P(B \mid A_i)P(A_i)$ over a partition.

quiz: A test is 99% sensitive and 99% specific for a disease with prevalence 1%. Given a positive test, the chance of disease is
- 99%
+ 50%
- 1%
- 90%
why: $\frac{0.99 \cdot 0.01}{0.99 \cdot 0.01 + 0.01 \cdot 0.99} = \frac12$.

## Expectation and variance
card: How is variance defined and how does it scale?
back: $\operatorname{Var}X = \mathbb E[(X - \mu)^2] = \mathbb E[X^2] - \mu^2$, and $\operatorname{Var}(aX + b) = a^2\operatorname{Var}X$.

quiz: For independent $X, Y$ with variances $2$ and $3$, $\operatorname{Var}(X - Y) =$
- $-1$
- $1$
+ $5$
- $6$
why: Variances of independent variables add, and $\operatorname{Var}(-Y) = \operatorname{Var}Y$.

## Common distributions
card: Give the mean and variance of a Binomial$(n, p)$ variable.
back: Mean $np$, variance $np(1 - p)$.

quiz: A Poisson$(\lambda)$ variable has variance
- $\lambda^2$
+ $\lambda$
- $\sqrt\lambda$
- $1/\lambda$
why: For the Poisson distribution the mean and variance are both $\lambda$.

## Law of large numbers and central limit theorem
card: What does the central limit theorem claim?
back: For i.i.d. $X_i$ with mean $\mu$ and variance $\sigma^2$, $\frac{\sqrt n(\bar X_n - \mu)}{\sigma}$ converges in distribution to $N(0, 1)$.
