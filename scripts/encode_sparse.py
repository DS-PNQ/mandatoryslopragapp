"""Encodes the notes library with a learned sparse document encoder.

Run this after editing content/notes (needs Python with torch and transformers;
about 20 seconds on 4 CPU cores):

    npm run index
    python scripts/encode_sparse.py
    npm run index

It writes content/sparse/library.json, which is committed. The app never loads
the model: a question is only tokenized and looked up (lib/rag/sparse.ts).
"""

import hashlib
import json
from pathlib import Path

import torch
from huggingface_hub import hf_hub_download
from transformers import AutoModelForMaskedLM, AutoTokenizer

MODEL = "opensearch-project/opensearch-neural-sparse-encoding-doc-v3-distill"  # Apache-2.0
TOP_TERMS = 128  # per passage; full vectors (~207 terms) score the same on bench/
ROOT = Path(__file__).resolve().parent.parent


def passage_text(c: dict) -> str:
    """Must match sparsePassageText() in lib/rag/sparse.ts."""
    return f"{c['noteTitle']} § {c['heading']}\n{c['text']}"


def main() -> None:
    chunks = json.loads((ROOT / "generated/index.json").read_text())["chunks"]
    texts = [passage_text(c) for c in chunks]
    tok = AutoTokenizer.from_pretrained(MODEL)
    model = AutoModelForMaskedLM.from_pretrained(MODEL).eval()
    idf = json.loads(Path(hf_hub_download(MODEL, "idf.json")).read_text())
    vocab = tok.get_vocab()
    special = [vocab[t] for t in ("[PAD]", "[UNK]", "[CLS]", "[SEP]", "[MASK]")]

    vectors = []
    for i in range(0, len(texts), 16):
        batch = tok(texts[i : i + 16], padding=True, truncation=True, max_length=512, return_tensors="pt", return_token_type_ids=False)
        with torch.no_grad():
            logits = model(**batch).logits
        v = (logits * batch["attention_mask"].unsqueeze(-1)).max(dim=1).values
        v = torch.log1p(torch.log1p(torch.relu(v)))
        v[:, special] = 0
        vectors.append(v)
    matrix = torch.cat(vectors)
    scale = matrix.max().item() / 255

    passages, used = [], set()
    for c, text, row in zip(chunks, texts, matrix):
        weights, terms = row.topk(TOP_TERMS)
        pairs = sorted((t, round(w / scale)) for t, w in zip(terms.tolist(), weights.tolist()) if round(w / scale) > 0)
        used.update(t for t, _ in pairs)
        passages.append(
            {
                "id": c["id"],
                "hash": hashlib.sha256(text.encode()).hexdigest()[:16],
                "terms": [t for t, _ in pairs],
                "weights": [w for _, w in pairs],
            }
        )

    by_id = {i: t for t, i in vocab.items()}
    out = ROOT / "content/sparse"
    out.mkdir(parents=True, exist_ok=True)
    (out / "vocab.txt").write_text("\n".join(by_id[i] for i in range(len(by_id))) + "\n")
    idf_rows = ",".join(f'"{t}":{idf.get(by_id[t], 0):.4g}' for t in sorted(used))
    body = ",\n".join(json.dumps(p, separators=(",", ":")) for p in passages)
    (out / "library.json").write_text(f'{{"model":"{MODEL}","scale":{scale:.6g},\n"idf":{{{idf_rows}}},\n"passages":[\n{body}\n]}}\n')
    print(f"{len(passages)} passages, {sum(len(p['terms']) for p in passages)} weights, {len(used)} distinct terms")


if __name__ == "__main__":
    main()
