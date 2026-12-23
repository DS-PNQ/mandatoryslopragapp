"""Encodes the notes library with two document encoders, sparse and dense.

Run this after editing content/notes (needs Python with torch and transformers;
a minute or two on 4 CPU cores):

    npm run index
    python scripts/encode_library.py
    npm run index

It writes content/sparse/library.json and content/dense/library.json, which are
committed. The app never loads these models: a question is looked up in the
sparse index (lib/rag/sparse.ts) and encoded by a model a fifth of the dense
one's size that shares its vector space (lib/rag/encoder.ts).
"""

import base64
import hashlib
import json
from pathlib import Path

import torch
from huggingface_hub import hf_hub_download
from transformers import AutoModel, AutoModelForMaskedLM, AutoTokenizer

MODEL = "opensearch-project/opensearch-neural-sparse-encoding-doc-v3-distill"  # Apache-2.0
TOP_TERMS = 128  # per passage; full vectors (~207 terms) score the same on bench/
DENSE_MODEL = "Snowflake/snowflake-arctic-embed-m-v1.5"  # Apache-2.0
DENSE_DIM = 256  # Matryoshka truncation, which both dense models are trained for
ROOT = Path(__file__).resolve().parent.parent


def passage_text(c: dict) -> str:
    """Must match sparsePassageText() in lib/rag/sparse.ts."""
    return f"{c['noteTitle']} § {c['heading']}\n{c['text']}"


def digest(text: str) -> str:
    return hashlib.sha256(text.encode()).hexdigest()[:16]


def encode_dense(chunks: list[dict], texts: list[str]) -> None:
    tok = AutoTokenizer.from_pretrained(DENSE_MODEL)
    model = AutoModel.from_pretrained(DENSE_MODEL, add_pooling_layer=False).eval()
    rows = []
    for i in range(0, len(texts), 16):
        batch = tok(texts[i : i + 16], padding=True, truncation=True, max_length=512, return_tensors="pt")
        with torch.no_grad():
            v = model(**batch).last_hidden_state[:, 0, :DENSE_DIM]  # [CLS]
        rows.append((v / v.abs().amax(dim=1, keepdim=True) * 127).round().to(torch.int8))
    passages = [
        {"id": c["id"], "hash": digest(text), "vector": base64.b64encode(row.numpy().tobytes()).decode()}
        for c, text, row in zip(chunks, texts, torch.cat(rows))
    ]
    out = ROOT / "content/dense"
    out.mkdir(parents=True, exist_ok=True)
    body = ",\n".join(json.dumps(p, separators=(",", ":")) for p in passages)
    (out / "library.json").write_text(f'{{"model":"{DENSE_MODEL}","dim":{DENSE_DIM},\n"passages":[\n{body}\n]}}\n')
    print(f"dense: {len(passages)} vectors of {DENSE_DIM} dimensions")


def encode_sparse(chunks: list[dict], texts: list[str]) -> None:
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
                "hash": digest(text),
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
    print(f"sparse: {len(passages)} passages, {sum(len(p['terms']) for p in passages)} weights, {len(used)} distinct terms")



def main() -> None:
    chunks = json.loads((ROOT / "generated/index.json").read_text())["chunks"]
    texts = [passage_text(c) for c in chunks]
    encode_sparse(chunks, texts)
    encode_dense(chunks, texts)


if __name__ == "__main__":
    main()
