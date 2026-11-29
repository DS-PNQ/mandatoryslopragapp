---
note: metric-spaces
---
## Metric spaces
card: List the axioms of a metric.
back: $d(x, y) \ge 0$ with equality iff $x = y$; symmetry; and the triangle inequality $d(x, z) \le d(x, y) + d(y, z)$.

## Open and closed sets
card: Is an infinite intersection of open sets open?
back: Not necessarily: $\bigcap_n (-1/n, 1/n) = \{0\}$ is closed, not open.

quiz: In $\mathbb R$, the set $[0, 1)$ is
- open
- closed
- both open and closed
+ neither open nor closed
why: No ball around $0$ fits inside it, and the limit point $1$ is missing.

## Continuity in metric spaces
card: Give the topological characterisation of continuity.
back: $f$ is continuous iff the preimage of every open set is open.

## Completeness and the Banach fixed point theorem
card: State the Banach fixed point theorem.
back: A contraction ($d(Tx, Ty) \le q\,d(x, y)$, $q < 1$) on a nonempty complete metric space has a unique fixed point, and the iterates converge to it from any start.

quiz: Which space is complete?
- $\mathbb Q$
- $(0, 1)$
+ $C[0, 1]$ with the sup metric
- $\mathbb Q \cap [0, 1]$
why: Uniform limits of continuous functions are continuous, so Cauchy sequences converge in $C[0, 1]$.

## Compactness and connectedness
card: Is the closed unit ball of $C[0, 1]$ compact?
back: No. Heine–Borel fails in infinite dimensions: closed and bounded does not imply compact.

quiz: The connected subsets of $\mathbb R$ are exactly
- the open sets
- the closed sets
+ the intervals
- the bounded sets
why: Any set with a gap $a < c < b$, $c$ missing, splits into two disjoint open pieces.
