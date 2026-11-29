---
id: graph-theory
title: Graph theory
area: Discrete mathematics
---
## Graphs, degrees and the handshake lemma

A graph $G = (V, E)$ is a set of vertices $V$ and a set of edges $E$, each edge joining two vertices. The degree $\deg v$ counts the edges at $v$. Every edge has two ends, so

$$\sum_{v \in V} \deg v = 2|E|.$$

This is the handshake lemma. Corollary: every graph has an even number of vertices of odd degree. Example: no group of $7$ people can each shake hands with exactly $3$ others, since $7 \cdot 3 = 21$ is odd. The complete graph $K_n$ has $\binom{n}{2}$ edges and every vertex has degree $n - 1$.

## Paths, connectivity and trees

A path is a sequence of distinct vertices joined by edges; a cycle is a closed path. A graph is connected if any two vertices are joined by a path. A tree is a connected graph with no cycles. For a graph on $n$ vertices the following are equivalent: it is a tree; it is connected with $n - 1$ edges; it has no cycles and $n - 1$ edges; any two vertices are joined by exactly one path. Every tree with $n \ge 2$ vertices has at least two leaves (vertices of degree $1$). Cayley's formula: there are $n^{n-2}$ labelled trees on $n$ vertices, so $16$ on $4$ vertices.

## Euler and Hamilton circuits

An Euler circuit uses every edge exactly once and returns to its start. Euler's theorem: a connected graph has an Euler circuit if and only if every vertex has even degree, and an Euler trail (not closed) if and only if exactly two vertices have odd degree. This settled the Königsberg bridge problem, whose four land masses all have odd degree. A Hamilton cycle visits every vertex exactly once; no simple criterion is known and deciding whether one exists is NP-complete. Dirac's theorem gives a sufficient condition: if $n \ge 3$ and every vertex has degree at least $n/2$, a Hamilton cycle exists.

## Planar graphs and Euler's formula

A graph is planar if it can be drawn in the plane without crossing edges. For a connected planar drawing with $V$ vertices, $E$ edges and $F$ faces (counting the outer face),

$$V - E + F = 2.$$

Since each face is bounded by at least $3$ edges and each edge borders at most $2$ faces, a simple planar graph with $V \ge 3$ has $E \le 3V - 6$. So $K_5$ (with $10 > 9$ edges) is not planar. For bipartite planar graphs faces have at least $4$ edges, giving $E \le 2V - 4$, so $K_{3,3}$ is not planar. Kuratowski's theorem: a graph is planar exactly when it contains no subdivision of $K_5$ or $K_{3,3}$.

## Colouring and bipartite graphs

A proper colouring gives adjacent vertices different colours; the chromatic number $\chi(G)$ is the fewest colours needed. A graph is bipartite ($\chi \le 2$) if and only if it has no odd cycle. Greedy colouring shows $\chi(G) \le \Delta(G) + 1$, where $\Delta$ is the maximum degree. The four colour theorem says every planar graph has $\chi \le 4$; the easier five colour theorem follows from $E \le 3V - 6$, which forces a vertex of degree at most $5$.

## Shortest paths and spanning trees

In a graph with nonnegative edge weights, Dijkstra's algorithm finds shortest distances from a source by repeatedly fixing the unvisited vertex with the smallest tentative distance and relaxing its edges; with a binary heap it runs in $O((V + E)\log V)$. A minimum spanning tree connects all vertices with least total weight. Kruskal's algorithm adds edges in increasing weight order, skipping any that would form a cycle; Prim's grows one tree from a start vertex. Both are correct by the cut property: the lightest edge crossing any cut belongs to some minimum spanning tree.
