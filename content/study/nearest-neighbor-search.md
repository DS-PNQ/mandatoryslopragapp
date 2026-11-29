---
note: nearest-neighbor-search
---
## Nearest-neighbour search
card: Why use approximate nearest-neighbour search?
back: Exact search scans every vector; approximate indexes trade a little recall for much less work.

## Inverted file index (IVF)
card: How does an IVF index answer a query?
back: It clusters the vectors into cells, then scans only the vectors in the nprobe cells whose centroids are nearest the query.

quiz: Raising nprobe in an IVF index
+ increases recall and cost
- decreases recall and cost
- has no effect on recall
- changes the number of clusters
why: More cells are scanned, so more true neighbours are found at more work.

## Why clustering quality matters for recall
card: How does clustering quality affect IVF recall?
back: Tight clusters keep a query's neighbours in the cells near it; poor clusters scatter them so probed cells miss them.

## Lexical retrieval with BM25
card: What two effects does BM25 add to TF-IDF?
back: Term-frequency saturation (parameter $k_1$) and document-length normalisation (parameter $b$).

## Hybrid ranking with reciprocal rank fusion
card: What is the reciprocal rank fusion score?
back: $\sum_{\text{lists}} \frac{1}{k + \operatorname{rank}}$, usually with $k = 60$.

## Latent semantic analysis
card: What is latent semantic analysis?
back: A truncated SVD of the term–document TF-IDF matrix, giving dense vectors where related terms share dimensions.
