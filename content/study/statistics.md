---
note: statistics
---
## Estimators, bias and variance
card: Why divide by $n - 1$ in the sample variance?
back: It makes $s^2 = \frac{1}{n - 1}\sum(x_i - \bar x)^2$ unbiased for $\sigma^2$ (Bessel's correction).

quiz: The mean squared error of an estimator equals
- bias + variance
+ variance + bias²
- variance − bias²
- bias² only
why: $\mathrm{MSE} = \operatorname{Var}(\hat\theta) + \operatorname{bias}(\hat\theta)^2$.

## Maximum likelihood
card: What is the maximum likelihood estimate of $p$ from $k$ successes in $n$ Bernoulli trials?
back: $\hat p = k/n$, found by maximising $p^k(1 - p)^{n - k}$.

## Confidence intervals
card: What does a 95% confidence interval mean?
back: The procedure covers the true parameter in 95% of repeated samples; it is not a 95% probability statement about one fixed interval.

quiz: A 95% z-interval for a mean with known $\sigma$ is
+ $\bar x \pm 1.96\,\sigma/\sqrt n$
- $\bar x \pm 1.96\,\sigma$
- $\bar x \pm 2.58\,\sigma/\sqrt n$
- $\bar x \pm \sigma/n$
why: $1.96$ is the 97.5th percentile of $N(0, 1)$ and the standard error is $\sigma/\sqrt n$.

## Hypothesis testing and p-values
card: What is a p-value?
back: The probability, assuming the null hypothesis, of a result at least as extreme as the one observed. It is not the probability that the null is true.
