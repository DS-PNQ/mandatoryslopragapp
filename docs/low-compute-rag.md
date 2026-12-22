# Better retrieval at lower compute

Research and measurements for LemmaSlop's library search, December 2026.

## Answer

Run a learned sparse encoder over the notes once, offline, and commit its weights. A question then needs no model: it is split into tokens and looked up. This is now the app's default.

On 102 paraphrased questions it puts the right passage first 60 times, up from 46, for about the same query time (0.3 to 0.6 ms) and no new runtime dependency. If you later want more accuracy, the next step is a 23M-parameter query encoder searching vectors made by a larger model. It reached 60% hit@1 on held-out questions against 46%, at about 7 ms per question on CPU.

## What was measured

Library: 31 notes, 163 passages, about 475 characters each. Three question sets:

- **Tuning**, 52 questions on the 21 original notes. Every choice below was made on this set.
- **Held-out**, 50 questions on the 10 newer notes, written before any candidate was run.
- **Terms**, 12 names and acronyms such as "KKT conditions".

Each cell is hit@1 / recall@6 / MRR@10.

| Retriever | Model at query time | Tuning | Held-out | Terms | Query cost |
|---|---|---|---|---|---|
| LSA + IVF + BM25 (before) | none | 53.8 / 82.7 / 0.647 | 36.0 / 76.0 / 0.498 | 100 / 100 / 1.000 | 0.3–0.5 ms |
| Same, plus study-bank questions in the index | none | 59.6 / 84.6 / 0.691 | 38.0 / 78.0 / 0.518 | 100 / 100 / 1.000 | same |
| Static embeddings, potion-retrieval-32M | lookup table, 129 MB | 38.5 / 75.0 / 0.527 | 38.0 / 68.0 / 0.489 | 41.7 / 66.7 / 0.550 | 2 ms (Python) |
| **Learned sparse, doc-v3-distill (now the default)** | **none** | **71.2 / 94.2 / 0.797** | **46.0 / 80.0 / 0.602** | **100 / 100 / 1.000** | **0.3–0.6 ms** |
| LEAF, both sides | 23M parameters | 71.2 / 96.2 / 0.819 | 54.0 / 84.0 / 0.660 | 75.0 / 100 / 0.875 | 6.7 ms (Python) |
| LEAF questions, Arctic-M passages | 23M parameters | 75.0 / 100 / 0.850 | 60.0 / 90.0 / 0.708 | 83.3 / 100 / 0.917 | 6.7 ms (Python) |

Compared question by question with the old retriever, the sparse index gained 18 top hits and lost 4 (two-sided sign test, p = 0.004). Recall@6 gained 12 and lost 4 (p = 0.08), so that improvement is likely but not settled.

The README's 92.3% for Qwen3-Embedding-0.6B was measured on the older 110-passage library and was not rerun, so it is not in this table.

## Findings

**Move the model to indexing time.** Inference-free sparse retrieval keeps the neural encoder on the document side only. It weights terms in context and adds related terms the passage never uses, which is what plain BM25 misses. Geng et al. report beating the previous best such model by 3.3 NDCG@10 on BEIR at 1.1 times BM25's client-side latency ([arXiv:2411.04403](https://arxiv.org/abs/2411.04403)). The model used here is the [doc-v3-distill](https://huggingface.co/opensearch-project/opensearch-neural-sparse-encoding-doc-v3-distill) release (67M parameters, Apache-2.0). Encoding all 163 passages took about 20 seconds on this machine's 4 CPU cores.

**A small question encoder can search a larger model's vectors.** LEAF trains a 23M-parameter model into the same space as its 109M teacher. The paper reports 96.1% of the teacher's BEIR score on its own and 97.7% when the teacher encodes the documents ([arXiv:2509.12539](https://arxiv.org/abs/2509.12539)). The same pattern showed up here: encoding passages with the larger model raised held-out hit@1 from 54% to 60% at no query cost.

**Equal-weight fusion hurts when one list is much better.** Adding LSA and BM25 at equal weight cut the sparse index's tuning hit@1 from 71.2% to 61.5%. The app already lets one ranking lead when a neural embedder is configured, so the sparse index uses the same rule.

**An approximate index saves nothing at this size.** Scanning all 163 vectors gives the same scores as probing 16 of 64 IVF cells. Zilliz's guide recommends plain exact search below about 5,000 vectors ([guide](https://zilliz.com/learn/choosing-right-vector-index-for-your-project)), and this library is far below that. The e-means cells stay for the Library page, not for speed.

**Questions as index text help the old path but not the new one.** HyPE writes questions for each passage at indexing time and reports gains of up to 42 points in context precision ([arXiv:2607.29402](https://arxiv.org/abs/2607.29402)). Doc2Query-- shows that weak generated questions should be filtered out ([arXiv:2301.03266](https://arxiv.org/abs/2301.03266)). Adding the study bank's 255 hand-written questions raised the old path by 6 points on tuning and 2 on held-out. On top of the sparse index it changed held-out hit@1 by nothing, so it was left out.

**Static embeddings were not worth it.** They are the cheapest embeddings to compute, but the best retrieval model of the family scores 35.06 on MTEB retrieval against 42.92 for MiniLM ([model card](https://huggingface.co/minishlab/potion-retrieval-32M)). Here it was well below the old path on tuning, about level on held-out, and missed a third of the exact terms.

**Cutting passages by score gap was rejected.** Adaptive-k drops everything after the largest gap in the scores ([arXiv:2506.08479](https://arxiv.org/abs/2506.08479)). It is aimed at very long contexts. With six short passages, keeping at least three saved about two passages per question and lost 4 points of tuning recall and 2 of held-out.

## What changed in the app

- `scripts/encode_sparse.py` encodes the notes. Its output, `content/sparse/library.json` (235 KB) with the tokenizer vocabulary (232 KB), is committed.
- Each passage keeps its 128 strongest terms at 8 bits. That is 62% of the full weights with the same hit@1 and recall@6 on every set.
- `lib/rag/wordpiece.ts` reproduces the model's tokenizer in TypeScript and matches the reference on all 114 evaluation questions.
- Off-topic questions still return nothing. If a question shares no word with the library, it must match well on whole words.
- If a note changes without re-encoding, the build warns and a test fails. If a passage has no encoding, the build falls back to the old search.

## Limits

- The evaluation is small, and the questions, notes and study bank come from the same author. Real student questions may be harder.
- Held-out scores are well below tuning scores for every retriever. The newer notes overlap more, and some questions avoid every key word on purpose.
- Uploaded files still use BM25, because encoding them would need a model on the server.
- Python timings for LEAF and the static embeddings are not directly comparable with the TypeScript timings.
- Answer quality with a language model was not measured, only whether the right passage was found.

## If you want to go further

1. Add the LEAF question encoder as an option. It ships a 23 MB quantized ONNX file under Apache-2.0. The cost is an ONNX runtime dependency in the server, which was not tested here.
2. Use the reranker only when the top two sparse scores are close. It took 10.8 s per question on CPU in the earlier test, so skipping it on easy questions would save the most time. This has not been measured.
3. Collect real questions that found the wrong passage and add them to `bench/`.

Reproduce with `npx tsx bench/builtin-eval.ts`; set `LEMMA_SPARSE=off` for the old retriever.
