# Better retrieval at lower compute

Research and measurements for LemmaSlop's library search, December 2026.

## Answer

Do the expensive encoding once, offline, and keep the work per question small. The app now does this in two layers:

1. **A learned sparse index.** A question needs no model: it is split into tokens and looked up, in 0.3 to 0.6 ms. On 102 paraphrased questions it puts the right passage first 60 times, against 46 for the old search.
2. **A small question encoder on top.** A 23M-parameter model searches vectors made by a larger one, and its score is blended with the sparse one. That puts the right passage first 73 times and in the top six 98 times, for 3 to 6 ms on one CPU thread.

If the encoder's 23 MB file or its runtime is missing, search falls back to the first layer.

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
| Learned sparse, doc-v3-distill (fallback) | none | 71.2 / 94.2 / 0.797 | 46.0 / 80.0 / 0.602 | 100 / 100 / 1.000 | 0.3–0.6 ms |
| LEAF, both sides | 23M parameters | 71.2 / 96.2 / 0.819 | 54.0 / 84.0 / 0.660 | 75.0 / 100 / 0.875 | 6.7 ms (Python) |
| LEAF questions, Arctic-M passages | 23M parameters | 75.0 / 100 / 0.850 | 60.0 / 90.0 / 0.708 | 83.3 / 100 / 0.917 | 6.7 ms (Python) |
| Same in the app: 8-bit model, 256 dimensions, no sparse score | 23M parameters | 76.9 / 98.1 / 0.850 | 56.0 / 88.0 / 0.683 | 75.0 / 100 / 0.861 | about 3 ms |
| **LEAF questions, Arctic-M passages, blended with sparse (now the default)** | **23M parameters** | **80.8 / 100 / 0.878** | **62.0 / 92.0 / 0.731** | **91.7 / 100 / 0.958** | **3–6 ms** |

Compared question by question with the old retriever, the sparse index gained 18 top hits and lost 4 (two-sided sign test, p = 0.004). Recall@6 gained 12 and lost 4 (p = 0.08), so that improvement is likely but not settled. Adding the encoder gained another 20 top hits and lost 7 (p = 0.02), and gained 10 in the top six and lost 1 (p = 0.01).

The optional Qwen3 servers are compared [below](#against-the-qwen3-servers).

## Findings

**Move the model to indexing time.** Inference-free sparse retrieval keeps the neural encoder on the document side only. It weights terms in context and adds related terms the passage never uses, which is what plain BM25 misses. Geng et al. report beating the previous best such model by 3.3 NDCG@10 on BEIR at 1.1 times BM25's client-side latency ([arXiv:2411.04403](https://arxiv.org/abs/2411.04403)). The model used here is the [doc-v3-distill](https://huggingface.co/opensearch-project/opensearch-neural-sparse-encoding-doc-v3-distill) release (67M parameters, Apache-2.0). Encoding all 163 passages took about 20 seconds on this machine's 4 CPU cores.

**A small question encoder can search a larger model's vectors.** LEAF trains a 23M-parameter model into the same space as its 109M teacher. The paper reports 96.1% of the teacher's BEIR score on its own and 97.7% when the teacher encodes the documents ([arXiv:2509.12539](https://arxiv.org/abs/2509.12539)). The same pattern showed up here: encoding passages with the larger model raised held-out hit@1 from 54% to 60% at no query cost.

**The encoder and the sparse index fix each other's mistakes.** The encoder alone misses some exact names, such as acronyms; the sparse index alone misses some paraphrases. Each passage's two scores are scaled so the average passage is 0 and the best is 1, then mixed 80% encoder, 20% sparse. The mix and the 256 dimensions were the best of 16 combinations on the tuning and terms sets together. Mixes from 10% to 60% sparse all scored within 4 points of it on tuning, so the exact number matters little. One of the 12 exact terms is now second instead of first.

**The native runtime is worth its size.** On one thread, the ONNX runtime took 3 ms for a 24-token question with 119 MB of memory in total. The WebAssembly build took 20 ms with 477 MB.

**Equal-weight fusion hurts when one list is much better.** Adding LSA and BM25 at equal weight cut the sparse index's tuning hit@1 from 71.2% to 61.5%. The app already lets one ranking lead when a neural embedder is configured, so the sparse index uses the same rule.

**An approximate index saves nothing at this size.** Scanning all 163 vectors gives the same scores as probing 16 of 64 IVF cells. Zilliz's guide recommends plain exact search below about 5,000 vectors ([guide](https://zilliz.com/learn/choosing-right-vector-index-for-your-project)), and this library is far below that. The e-means cells stay for the Library page, not for speed.

**Questions as index text help the old path but not the new one.** HyPE writes questions for each passage at indexing time and reports gains of up to 42 points in context precision ([arXiv:2607.29402](https://arxiv.org/abs/2607.29402)). Doc2Query-- shows that weak generated questions should be filtered out ([arXiv:2301.03266](https://arxiv.org/abs/2301.03266)). Adding the study bank's 255 hand-written questions raised the old path by 6 points on tuning and 2 on held-out. On top of the sparse index it changed held-out hit@1 by nothing, so it was left out.

**Static embeddings were not worth it.** They are the cheapest embeddings to compute, but the best retrieval model of the family scores 35.06 on MTEB retrieval against 42.92 for MiniLM ([model card](https://huggingface.co/minishlab/potion-retrieval-32M)). Here it was well below the old path on tuning, about level on held-out, and missed a third of the exact terms.

**Cutting passages by score gap was rejected.** Adaptive-k drops everything after the largest gap in the scores ([arXiv:2506.08479](https://arxiv.org/abs/2506.08479)). It is aimed at very long contexts. With six short passages, keeping at least three saved about two passages per question and lost 4 points of tuning recall and 2 of held-out.

## Uploads

Uploads cannot be encoded offline, so the question is how much to encode when someone asks. A passage costs about 20 ms on one thread, more when it is full of formulas. At the size limit, about 1,400 passages, encoding everything would take roughly half a minute.

Test questions came from other people this time. [QASPER](https://huggingface.co/datasets/allenai/qasper) has questions about research papers, with the evidence paragraphs marked. The rule was chosen on its dev split (764 questions, 231 papers) and then run once on its test split and on ten science and economics articles from [SQuAD](https://github.com/rajpurkar/SQuAD-explorer), joined into one 395-passage notebook. Cells are hit@1 / hit@6 / MRR@10.

| Ranking | QASPER test, 615 questions | SQuAD, 2,070 questions |
|---|---|---|
| BM25 (before) | 22.1 / 66.7 / 0.382 | 83.2 / 97.0 / 0.891 |
| Encoder alone, every passage | 26.2 / 70.6 / 0.427 | 78.2 / 95.8 / 0.853 |
| 60% encoder, 40% BM25, every passage | 27.6 / 73.0 / 0.446 | 86.0 / 98.6 / 0.914 |
| **Same, only BM25's best 30 passages (now the default)** | **27.8 / 72.8 / 0.448** | **85.7 / 98.1 / 0.910** |

- **Thirty passages are enough.** Joining 40 dev papers into notebooks of about 1,200 passages, reading 30 found evidence in the top six for 36.0% of questions, the same as reading all of them. So the cost per question has a fixed ceiling, and nothing extra happens at upload.
- **The blend matters more here than in the library.** On SQuAD, whose questions reuse the article's words, the encoder alone was worse than BM25. The blend beat both on both sets.
- **The gains are significant.** Against BM25, hit@1 gained 72 questions and lost 37 on QASPER (p = 0.001), and gained 123 and lost 72 on SQuAD (p < 0.001). Hit@6 gained 81 and lost 43, and gained 33 and lost 10 (both p < 0.001).
- **Shorter input was not a good saving.** Reading only the first 128 tokens of a passage cost 2 to 3 points of hit@6 on the dev split.
- **On maths the gain is similar but less certain.** With these notes uploaded as one file, hit@1 went from 50.0% to 56.9% and hit@6 from 77.5% to 82.4% on the 102 questions.

The first question on an upload takes about 0.5 s for a paper and 1.2 s for formula-heavy notes. Later ones take about 20 ms, since most of their passages have been read already. On a serverless host a new instance starts without those vectors.

## Against the Qwen3 servers

The app can also use Qwen3-Embedding-0.6B and Qwen3-Reranker-0.6B from llama.cpp servers. Both were rerun on the current library, as 8-bit files on the same 4 CPU cores. Library cells are hit@1 / recall@6 / MRR@10.

| Library | Built-in (default) | Qwen3 embeddings | Qwen3 embeddings + reranker |
|---|---|---|---|
| Tuning, 52 questions | 80.8 / 100 / 0.878 | 92.3 / 100 / 0.958 | not rerun |
| Held-out, 50 questions | 62.0 / 92.0 / 0.731 | 74.0 / 94.0 / 0.825 | 84.0 / 98.0 / 0.897 |
| Terms, 12 questions | 91.7 / 100 / 0.958 | 91.7 / 100 / 0.958 | not rerun |
| Per question | 3–6 ms | 200–320 ms | 14 s |
| Encoding the library | done offline | 57 s per server start | 65 s per server start |

| Uploads (hit@1 / hit@6) | Built-in (default) | Qwen3, before | Qwen3, now |
|---|---|---|---|
| These notes as one file, 102 questions | 56.9 / 82.4 | 71.6 / 96.1 | 69.6 / 96.1 |
| First 60 QASPER test papers, 156 questions on the 46 long enough to rank | 26.3 / 71.2 | 19.9 / 66.7 | 28.8 / 69.9 |
| First question on an upload | 0.4–1.2 s | 14–56 s | 14–56 s |

- **On maths, Qwen3 is better at putting the right passage first.** On the 102 library questions it gained 16 and lost 4 (p = 0.01). The top six is a tie, 99 against 98, and six passages are what the answer model reads.
- **The reranker is the most accurate and by far the slowest.** Against the built-in search it gained 12 first places and lost 1 on the held-out questions (p = 0.003).
- **On research papers Qwen3 first did worse**, and no better than BM25 alone (21.2 / 67.9 on the same papers). The app gave BM25 almost no weight and told Qwen3 that every question was about mathematics. Uploads now use Qwen3's own web-search instruction and score 80% Qwen3, 20% BM25. Both were chosen for the best average MRR on 146 QASPER dev questions and the 52 tuning questions on these notes. On the test papers that gained 14 first places and lost 1 (p = 0.001); the top six gained 9 and lost 3 (p = 0.15). On the 50 held-out questions about the notes, hit@1 went from 62 to 58 and hit@6 from 92 to 94, both within noise.
- **Qwen3 still reads every passage.** Limiting it to BM25's best 30 changed nothing on papers but cut hit@6 on the notes from 94.1 to 89.2 at the 60/40 blend. The built-in encoder loses less from that limit there (83.3 against 86.3, 3 questions).
- **EmbeddingGemma 2 uses the same 80/20 blend on uploads**, but was not measured with it.
- **On a slow CPU Qwen3 can time out on uploads.** These runs allowed 120 s per batch of 32 passages. The app's default is 20 s (`LEMMA_EMBED_TIMEOUT_MS`), after which it falls back to the built-in encoder.

So the built-in encoder stays the default, and Qwen3 is worth running where there is a GPU.

## What changed in the app

- `scripts/encode_library.py` encodes the notes with both document models. Its output is committed: `content/sparse/library.json` (235 KB) with the tokenizer vocabulary (232 KB), and `content/dense/library.json` (71 KB).
- `scripts/fetch-encoder.ts` downloads the question encoder at build time, pinned to one revision and checked by SHA-256. `lib/rag/encoder.ts` runs it in the server.
- The serverless bundle for questions grows to about 78 MB, most of it the runtime's shared library.
- Each passage keeps its 128 strongest terms at 8 bits. That is 62% of the full weights with the same hit@1 and recall@6 on every set.
- `lib/rag/wordpiece.ts` reproduces the model's tokenizer in TypeScript and matches the reference on all 114 evaluation questions.
- Off-topic questions still return nothing. If a question shares no word with the library, it must match well on whole words.
- If a note changes without re-encoding, the build warns and a test fails. If a passage has no encoding, the build falls back to the old search.

## Limits

- The evaluation is small, and the questions, notes and study bank come from the same author. Real student questions may be harder.
- Held-out scores are well below tuning scores for every retriever. The newer notes overlap more, and some questions avoid every key word on purpose.
- A passage in an upload that BM25 does not rank in its best 30 is never seen by the encoder.
- The QASPER papers are about language processing, not mathematics.
- Python timings for LEAF and the static embeddings are not directly comparable with the TypeScript timings.
- Answer quality with a language model was not measured, only whether the right passage was found.

## If you want to go further

1. Use the reranker only when the top two sparse scores are close. It took 10.8 s per question on CPU in the earlier test, so skipping it on easy questions would save the most time. This has not been measured.
2. Collect real questions that found the wrong passage and add them to `bench/`.

Reproduce with `npx tsx bench/builtin-eval.ts`; set `LEMMA_ENCODER=off` for the sparse index alone, or `LEMMA_SPARSE=off` for the old retriever. For uploads, `npx tsx bench/upload-eval.ts qasper-test-v0.3.json 220`; it counts evidence a little differently, so its figures differ by up to a point.
