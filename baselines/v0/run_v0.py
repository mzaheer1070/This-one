"""Frozen v0 naive flat-chunk BM25 baseline for NUTECH Admissions QA.

Do NOT tune or modify this baseline. It is preserved as the permanent
reference point for comparing v1, v1.5, and v2.x ablations.

Exact parameters (matching run_eval.py naive baseline):
- Corpus      : 9 extracted NUTECH .txt documents (data/extracted/, 30 Dec 2026)
- Chunking    : flat 600-char windows, 100-char overlap (step=500), skip < 30 chars
- Tokenisation: r"[a-z0-9]+(?:[,.][0-9]+)*%?" (lowercased)
- Stopwords   : exact STOP list from run_eval.py (no Roman Urdu glossary expansion)
- Retriever   : plain BM25 (k1=1.5, b=0.75), top-3, no recency weighting
- Abstention  : none (always answers; unanswerable questions are false answers)
- Generation  : none (retrieval-only evaluation, no LLM)

Usage (from repository root):
    python3 baselines/v0/run_v0.py
"""
from __future__ import annotations

import csv
import json
import math
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EXT = ROOT / "data" / "extracted"
QUESTIONS_PATH = ROOT / "eval" / "questions.json"
OUT = Path(__file__).resolve().parent / "out"

CHUNK_SIZE = 600
CHUNK_OVERLAP = 100
MIN_CHUNK_LEN = 30
BM25_K1 = 1.5
BM25_B = 0.75
TOPK = 3

# ---------------------------------------------------------------------------
# Tokenisation and BM25
# ---------------------------------------------------------------------------
TOKEN_RE = re.compile(r"[a-z0-9]+(?:[,.][0-9]+)*%?")


def tokenize(text: str) -> list[str]:
    return TOKEN_RE.findall(text.lower())


class BM25:
    def __init__(self, docs: list[list[str]], k1: float = BM25_K1, b: float = BM25_B):
        self.docs = docs
        self.k1, self.b = k1, b
        self.n = len(docs)
        self.avgdl = sum(len(d) for d in docs) / max(1, self.n)
        self.df: Counter[str] = Counter()
        self.tf: list[Counter[str]] = []
        for d in docs:
            c = Counter(d)
            self.tf.append(c)
            for term in c:
                self.df[term] += 1

    def idf(self, term: str) -> float:
        df = self.df.get(term, 0)
        return math.log(1 + (self.n - df + 0.5) / (df + 0.5))

    def score(self, query: list[str], i: int) -> float:
        s = 0.0
        dl = len(self.docs[i])
        for term in query:
            f = self.tf[i].get(term, 0)
            if not f:
                continue
            denom = f + self.k1 * (1 - self.b + self.b * dl / self.avgdl)
            s += self.idf(term) * f * (self.k1 + 1) / denom
        return s

    def rank(self, query: list[str], k: int = TOPK) -> list[tuple[float, int]]:
        scored = [(self.score(query, i), i) for i in range(self.n)]
        scored.sort(key=lambda x: x[0], reverse=True)
        return scored[:k]


# ---------------------------------------------------------------------------
# Corpus loading and naive flat chunking
# ---------------------------------------------------------------------------
def load_docs() -> dict[str, str]:
    docs: dict[str, str] = {}
    for p in sorted(EXT.glob("*.txt")):
        docs[p.stem] = p.read_text(encoding="utf-8", errors="ignore")
    return docs


def collapse(text: str) -> str:
    text = text.replace("\xa0", " ")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\s*\n\s*", " ", text)
    text = re.sub(r"\s*\|\s*", " | ", text)
    text = re.sub(r"(\s*\|\s*)+", " | ", text)
    return text.strip()


def naive_chunks(
    docs: dict[str, str],
    size: int = CHUNK_SIZE,
    overlap: int = CHUNK_OVERLAP,
) -> list[dict]:
    chunks: list[dict] = []
    step = size - overlap
    for doc, raw in docs.items():
        text = collapse(raw)
        for start in range(0, max(1, len(text)), step):
            piece = text[start : start + size]
            if len(piece.strip()) < MIN_CHUNK_LEN:
                continue
            chunks.append({
                "chunk_id": len(chunks),
                "doc": doc,
                "meta": f"{doc} flat-{size}",
                "text": piece,
            })
    return chunks


# ---------------------------------------------------------------------------
# Stopword filtering (matches run_eval.py expand_query(..., use_expansion=False))
# ---------------------------------------------------------------------------
STOP = {
    "what", "is", "are", "the", "a", "an", "of", "in", "on", "for", "to", "and", "or", "under",
    "at", "by", "with", "from", "does", "do", "how", "where", "which", "who", "whom", "will",
    "be", "can", "could", "should", "many", "much", "minimum", "required", "require", "i", "my",
    "me", "we", "our", "you", "your", "it", "its", "this", "that", "these", "those", "about",
    "after", "along", "there", "their", "if", "has", "have", "was", "were", "aa", "ki", "ka",
    "ke", "liye", "hai", "hain", "ho", "kitne", "kitni", "kitna", "chahiye", "chahye", "kya",
    "kab", "kahan", "kaise", "mein", "se", "ko", "aur", "ya", "kar", "sakte", "sakta", "wala",
    "wali", "walay", "kaun", "konsa", "konsi", "batao", "please", "nutech",
}


def query_terms_v0(q: str) -> list[str]:
    return [t for t in tokenize(q) if t not in STOP]


# ---------------------------------------------------------------------------
# Evaluation helpers
# ---------------------------------------------------------------------------
def _normpct(s: str) -> str:
    return re.sub(r"(\d)\s+%", r"\1%", collapse(s).lower())


def contains_all(text: str, groups: list[list[str]]) -> bool:
    low = _normpct(text)
    return all(any(_normpct(term) in low for term in group) for group in groups)


def coverage(query_terms: list[str], text: str, bm25: BM25) -> float:
    qt = list(dict.fromkeys(query_terms))
    if not qt:
        return 0.0
    toks = set(tokenize(text))
    num = sum(bm25.idf(t) for t in qt if t in toks)
    den = sum(bm25.idf(t) for t in qt)
    return num / den if den else 0.0


def evaluate_v0(chunks: list[dict], questions: list[dict], bm25: BM25) -> list[dict]:
    rows: list[dict] = []
    for q in questions:
        qtoks = query_terms_v0(q["question"])
        ranked = bm25.rank(qtoks, k=TOPK)
        top1 = chunks[ranked[0][1]]
        top1_score = ranked[0][0]
        top_texts = [chunks[i]["text"] for _, i in ranked]
        cov = coverage(qtoks, top1["text"], bm25)
        abstained = False  # v0 has no refusal mechanism

        if q["unanswerable"]:
            supported1 = None
            supported3 = None
            citation = None
            correct = False
            behaviour = "answered (false answer)"
        else:
            supported1 = contains_all(top1["text"], q["required"])
            supported3 = contains_all(" ".join(top_texts), q["required"])
            citation = top1["doc"] in q["gold_docs"]
            correct = supported1
            behaviour = "answered"

        rows.append({
            "id": q["id"],
            "category": q["category"],
            "language": q["language"],
            "question": q["question"],
            "unanswerable": q["unanswerable"],
            "top1_doc": top1["doc"],
            "top1_meta": top1["meta"],
            "top1_score": round(top1_score, 2),
            "top1_cov": round(cov, 3),
            "top1_text": top1["text"][:300],
            "supported_at_1": supported1,
            "supported_at_3": supported3,
            "citation_at_1": citation,
            "abstained": abstained,
            "correct": correct,
            "behaviour": behaviour,
        })
    return rows


def summarise(rows: list[dict]) -> dict:
    ans = [r for r in rows if not r["unanswerable"]]
    non_ru = [r for r in ans if r["category"] != "roman_urdu"]
    ru = [r for r in rows if r["category"] == "roman_urdu"]
    un = [r for r in rows if r["unanswerable"]]
    return {
        "n": len(rows),
        "supported_at_1": sum(1 for r in ans if r["supported_at_1"]),
        "supported_at_3": sum(1 for r in ans if r["supported_at_3"]),
        "citation_at_1": sum(1 for r in ans if r["citation_at_1"]),
        "answerable_total": len(ans),
        "answerable_non_ru": len(non_ru),
        "answerable_non_ru_supported_at_1": sum(1 for r in non_ru if r["supported_at_1"]),
        "answerable_non_ru_supported_at_3": sum(1 for r in non_ru if r["supported_at_3"]),
        "roman_urdu_n": len(ru),
        "roman_urdu_supported_at_1": sum(1 for r in ru if r["supported_at_1"]),
        "roman_urdu_supported_at_3": sum(1 for r in ru if r["supported_at_3"]),
        "unanswerable_n": len(un),
        "unanswerable_correct_refusals": sum(1 for r in un if r["correct"]),
        "overall_correct": sum(1 for r in rows if r["correct"]),
    }


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    docs = load_docs()
    questions = json.loads(QUESTIONS_PATH.read_text(encoding="utf-8"))

    chunks = naive_chunks(docs)
    bm25 = BM25([tokenize(c["text"]) for c in chunks])
    rows = evaluate_v0(chunks, questions, bm25)
    summary = summarise(rows)

    meta = {
        "version": "v0",
        "name": "Naive flat-chunk BM25 baseline (frozen)",
        "corpus_docs": sorted(docs.keys()),
        "corpus_doc_count": len(docs),
        "chunk_count": len(chunks),
        "chunk_size": CHUNK_SIZE,
        "chunk_overlap": CHUNK_OVERLAP,
        "bm25_k1": BM25_K1,
        "bm25_b": BM25_B,
        "topk": TOPK,
        "query_expansion": False,
        "recency_weighting": False,
        "refusal_gate": False,
        "note": "In-sample, retrieval-only pilot (n=20 hand-written questions, no LLM). Frozen reference baseline.",
    }

    result = {
        "meta": meta,
        "summary": summary,
        "rows": rows,
    }
    (OUT / "v0_results.json").write_text(
        json.dumps(result, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )

    summary_payload = {
        "version": "v0",
        "chunk_count": len(chunks),
        "corpus_doc_count": len(docs),
        **summary,
        "overall_pct": round(100.0 * summary["overall_correct"] / max(1, summary["n"]), 1),
        "support_at_1_pct": round(100.0 * summary["supported_at_1"] / max(1, summary["answerable_total"]), 1),
        "support_at_3_pct": round(100.0 * summary["supported_at_3"] / max(1, summary["answerable_total"]), 1),
        "refusal_pct": round(100.0 * summary["unanswerable_correct_refusals"] / max(1, summary["unanswerable_n"]), 1),
    }
    (OUT / "v0_summary.json").write_text(
        json.dumps(summary_payload, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )

    csv_fields = [
        "id", "category", "language", "question", "unanswerable",
        "top1_doc", "top1_meta", "top1_score", "top1_cov",
        "supported_at_1", "supported_at_3", "citation_at_1",
        "abstained", "correct", "behaviour",
    ]
    with (OUT / "v0_results.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(csv_fields)
        for r in rows:
            writer.writerow([r[k] for k in csv_fields])

    print(f"v0 chunks: {len(chunks)} (docs: {len(docs)})")
    print(
        f"Overall: {summary['overall_correct']}/{summary['n']} ({summary_payload['overall_pct']}%) | "
        f"Top-1: {summary['supported_at_1']}/{summary['answerable_total']} ({summary_payload['support_at_1_pct']}%) | "
        f"Top-3: {summary['supported_at_3']}/{summary['answerable_total']} ({summary_payload['support_at_3_pct']}%) | "
        f"Refusals: {summary['unanswerable_correct_refusals']}/{summary['unanswerable_n']} ({summary_payload['refusal_pct']}%)"
    )
    print(
        f"Roman Urdu Top-1: {summary['roman_urdu_supported_at_1']}/{summary['roman_urdu_n']} | "
        f"Citation@1: {summary['citation_at_1']}/{summary['answerable_total']}"
    )
    print("-" * 92)
    for r in rows:
        print(
            f"{r['id']:5s} {r['category']:12s} | sup1={str(r['supported_at_1']):5s} "
            f"sup3={str(r['supported_at_3']):5s} cit1={str(r['citation_at_1']):5s} "
            f"score={r['top1_score']:6.2f} cov={r['top1_cov']:.2f} | {r['behaviour']} | {r['top1_doc']}"
        )
    print(f"Wrote outputs to {OUT}")


if __name__ == "__main__":
    main()
