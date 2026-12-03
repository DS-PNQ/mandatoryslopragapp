---
note: graph-theory
---
## Graphs, degrees and the handshake lemma
card: State the handshake lemma.
back: $\sum_v \deg v = 2|E|$, so every graph has an even number of odd-degree vertices.

quiz: How many edges does $K_6$ have?
- $12$
+ $15$
- $30$
- $36$
why: $\binom62 = 15$.

## Paths, connectivity and trees
card: How many edges does a tree on $n$ vertices have?
back: $n - 1$. A connected graph on $n$ vertices with $n - 1$ edges is a tree.

quiz: By Cayley's formula, the number of labelled trees on $5$ vertices is
- $25$
+ $125$
- $60$
- $120$
why: $n^{n-2} = 5^3 = 125$.

## Euler and Hamilton circuits
card: When does a connected graph have an Euler circuit?
back: Exactly when every vertex has even degree.

quiz: A connected graph has exactly two odd-degree vertices. It has
- an Euler circuit
+ an Euler trail but no Euler circuit
- neither
- a Hamilton cycle
why: An open Euler trail exists, starting and ending at the two odd vertices.

## Planar graphs and Euler's formula
card: State Euler's formula for connected planar graphs.
back: $V - E + F = 2$, counting the outer face.

quiz: Why is $K_5$ not planar?
+ It has $10$ edges but a planar simple graph on $5$ vertices has at most $9$
- It has an odd number of vertices
- It contains an odd cycle
- Every vertex has even degree
why: $E \le 3V - 6 = 9$ for simple planar graphs with $V \ge 3$.

## Colouring and bipartite graphs
card: When is a graph bipartite?
back: Exactly when it has no cycle of odd length, i.e. it is 2-colourable.

## Shortest paths and spanning trees
card: How does Kruskal's algorithm build a minimum spanning tree?
back: Add edges in increasing weight order, skipping any edge that would create a cycle.

quiz: Dijkstra's algorithm can give wrong answers when
- the graph is undirected
+ some edge weights are negative
- the graph has cycles
- weights are integers
why: It fixes vertices permanently, which assumes no later negative edge can shorten a path.
