"""Naive-RAG baseline vs table-aware prototype for NUTECH Admissions QA.

Two retrieval-only systems are compared on a 20-question hand-built test set
(English + Roman Urdu + unanswerable + document-conflict questions).

* Naive baseline : flat 600-char chunks of raw extracted text, one BM25 index,
                   top-1 chunk returned as the answer, no metadata, no abstention.
* Prototype (v1) : structure-aware chunks = 161 heading/section/page chunks +
                   40 hand-curated row-level records (201 total), with source
                   metadata, a small English/Roman-Urdu query-expansion
                   glossary, a 1.20x recency prior for the newer Fall 2027
                   admissions page, and a rule-based IDF-coverage + answer-type
                   refusal gate (not calibrated).

There is no LLM in either system: this measures retrieval / evidence grounding,
which is the failure point the project is about. Preliminary, 20-question test set.
"""
from __future__ import annotations

import json
import math
import re
from collections import Counter
from pathlib import Path

ROOT = Path(r"C:\.Z\Semester\Semester 7\FYP\AdmissionsQA")
EXT = ROOT / "data" / "extracted"
OUT = ROOT / "out"
OUT.mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------------------
# Tokenisation and BM25
# ---------------------------------------------------------------------------
TOKEN_RE = re.compile(r"[a-z0-9]+(?:[,.][0-9]+)*%?")


def tokenize(text: str) -> list[str]:
    return TOKEN_RE.findall(text.lower())


class BM25:
    def __init__(self, docs: list[list[str]], k1: float = 1.5, b: float = 0.75):
        self.docs = docs
        self.k1, self.b = k1, b
        self.n = len(docs)
        self.avgdl = sum(len(d) for d in docs) / max(1, self.n)
        self.df = Counter()
        self.tf = []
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

    def rank(self, query: list[str], k: int = 5, weights: list[float] | None = None):
        scored = []
        for i in range(self.n):
            s = self.score(query, i)
            if weights is not None:
                s *= weights[i]
            scored.append((s, i))
        scored.sort(key=lambda x: x[0], reverse=True)
        return scored[:k]


# ---------------------------------------------------------------------------
# Corpus loading
# ---------------------------------------------------------------------------
def load_docs() -> dict[str, str]:
    docs = {}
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


def naive_chunks(docs: dict[str, str], size: int = 600, overlap: int = 100):
    chunks = []
    for doc, raw in docs.items():
        text = collapse(raw)
        step = size - overlap
        for start in range(0, max(1, len(text)), step):
            piece = text[start:start + size]
            if len(piece.strip()) < 30:
                continue
            chunks.append({"chunk_id": len(chunks), "doc": doc, "meta": f"{doc} flat-{size}", "text": piece})
    return chunks


HEAD_ORDER_ADM = [
    "UG Programs", "Admission Schedule", "Eligibility Criteria", "Merit Criteria",
    "Required Documents", "Fee Structure", "NUTECH Talent Scholarship", "UG Fee Refund Policy",
]


def section_chunks(docs: dict[str, str]):
    """Heading-aware section chunks + page chunks for the prospectus/programmes."""
    chunks = []
    # --- admissions page (Fall 2027) : section-aware chunks -----------------
    t = docs["admissions_undergraduate"]
    body = t[t.find("scroll down"): t.find("Our Team", t.find("scroll down"))]
    pos = [body.find(h) for h in HEAD_ORDER_ADM]
    pos = [p if p >= 0 else len(body) for p in pos]
    for i, h in enumerate(HEAD_ORDER_ADM):
        start = pos[i]
        end = pos[i + 1] if i + 1 < len(pos) else len(body)
        if start < 0 or start >= len(body):
            continue
        text = collapse(body[start:end])
        if len(text) < 40:
            continue
        chunks.append({
            "chunk_id": len(chunks), "doc": "admissions_undergraduate",
            "meta": f"NUTECH admissions page (Fall 2027) - {h}", "section": h,
            "text": f"NUTECH Admissions (Fall 2027) - {text}",
        })

    # --- fee-structure page (UG/PG/Diploma 2025) : one chunk per table ------
    t = docs["fee_structure"]
    s = t.find("UG Fee Structure 2025", t.find("STUDENT LIFE"))
    e = t.find("Quick Links", s)
    body = t[s:e]
    heads = ["UG Fee Structure 2025", "PG Fee Structure 2025", "Diploma Fee Structure 2025"]
    pos = [body.find(h) for h in heads]
    for i, h in enumerate(heads):
        start = pos[i]
        end = pos[i + 1] if i + 1 < len(pos) else len(body)
        text = collapse(body[start:end])
        if text:
            chunks.append({
                "chunk_id": len(chunks), "doc": "fee_structure",
                "meta": f"NUTECH Fee Structure page - {h}", "section": h,
                "text": f"NUTECH Fee Structure page - {h}: {text}",
            })

    # --- fee refund policy page --------------------------------------------
    t = docs["fee_refund_policy"]
    s = t.find("Fee Refund Policy", t.find("STUDENT LIFE"))
    e = t.find("Quick Links", s)
    chunks.append({
        "chunk_id": len(chunks), "doc": "fee_refund_policy",
        "meta": "NUTECH Fee Refund Policy page", "section": "refund",
        "text": "NUTECH Fee Refund Policy page: " + collapse(t[s:e]),
    })

    # --- scholarships page --------------------------------------------------
    t = docs["scholarships"]
    s = t.find("Scholarships", t.find("STUDENT LIFE"))
    e = t.find("Quick Links", s)
    chunks.append({
        "chunk_id": len(chunks), "doc": "scholarships",
        "meta": "NUTECH Scholarships page", "section": "scholarships",
        "text": "NUTECH Scholarships page: " + collapse(t[s:e]),
    })

    # --- programme pages ----------------------------------------------------
    for doc in ("program_bs_cs", "program_bs_ai", "program_bs_cy"):
        t = docs[doc]
        s = t.find("STUDENT LIFE")
        e = t.find("Quick Links", s)
        chunks.append({
            "chunk_id": len(chunks), "doc": doc, "meta": f"NUTECH programme page - {doc}",
            "section": "programme", "text": f"NUTECH programme page - {doc}: " + collapse(t[s:e]),
        })

    # --- prospectus 2026 : one chunk per PDF page ---------------------------
    t = docs["prospectus_2026"]
    for m in re.finditer(r"===== PAGE (\d+) =====\n(.*?)(?=\n===== PAGE \d+ =====|\Z)", t, flags=re.S):
        page = int(m.group(1))
        text = collapse(m.group(2))
        if len(text) < 40:
            continue
        chunks.append({
            "chunk_id": len(chunks), "doc": "prospectus_2026", "page": page,
            "meta": f"Prospectus 2026, PDF page {page}", "section": "prospectus",
            "text": f"Prospectus 2026 (PDF page {page}): {text}",
        })
    return chunks


def row_chunk(doc, meta, section, text):
    return {"doc": doc, "meta": meta, "section": section, "text": text}


def table_row_chunks(docs: dict[str, str]):
    """Table-aware chunks: one record per table row, values transcribed from the source pages."""
    rows = []
    # ---- Admissions page, Fall 2027 ---------------------------------------
    A = "NUTECH Admissions (Fall 2027)"
    md = "NUTECH admissions page (Fall 2027)"
    for text in [
        f"{A} - Admission Schedule NUET-1: online registration 25 Sep 2026 - 29 Dec 2026; test date 03 Jan 2027 (Sun); centre NUTECH, Islamabad.",
        f"{A} - Admission Schedule NUET-2: online registration 04 Jan 2027 - 16 Mar 2027; test date 21 Mar 2027 (Sun); centre NUTECH, Islamabad.",
        f"{A} - Admission Schedule NUET-3: online registration 22 Mar 2027 - 18 May 2027; test date 23 May 2027 (Sun); centres Islmd, Lhr, Psw.",
        f"{A} - Admission Schedule NUET-4: online registration 24 May 2027 - 10 July 2027; test date 16 July 2027 - 21 July 2027 (final date will be announced later); centres Islmd, Lhr, Psw, Kci, Mtn, Gilgit.",
        f"{A} - Admission Schedule: display of 1st Merit List / Lists is in the 2nd Week of Aug; orientation/commencement of session (NUSIT) 1st Week of Sep; orientation/commencement of session (NUSET) 1st Week of Sep.",
        f"{A} - Eligibility Criteria (Engineering programs: BS Civil Engineering (BS CE), BS Mechanical Engineering (BS ME), BS Electrical Engineering (BS EE), BS Computer Engineering (BS CEN)): SSC/O Level 50% Marks; HSSC/A Level 60% Marks; qualification FSc Pre-Engineering/Pre-Medical with Additional Math or Condensed Mathematics/ICS or equivalent with a combination of Math, Physics & Computer Science/DAE (relevant discipline); NUTECH Entry Test mandatory.",
        f"{A} - Eligibility Criteria (Computing programs: BS Computer Science (BS CS), BS Software Engineering (BS SE), BS Artificial Intelligence (BS AI), BS Cyber Security (BS CY), BS Data Science (BS DS), BS Information Technology (BS IT)): SSC/O Level 50% Marks; HSSC/A Level 50% Marks; qualification FSc Pre-Engineering/Pre-Medical/ICS with any combination of Math/HSSC level of Mathematics with a combination of any other subjects/DAE (All Disciplines); NUTECH Entry Test mandatory.",
        f"{A} - Eligibility Criteria (BET Civil): SSC/O Level 50% Marks; HSSC/A Level 50% Marks; qualification FSc Pre-Engineering/Pre-Medical/ICS/DAE (Civil); NUTECH Entry Test mandatory.",
        f"{A} - Merit Criteria: SSC/O Level/Equivalent 10%; HSSC/A Level/DAE (Complete)/Equivalent 20%; NUTECH Entry Test / SAT Subject Score for International Students 70%.",
        f"{A} - Required Documents: after admission confirmation deposit documents in original along with three attested photocopies, one each with the Admission Office, Registrar Office and Exam Office.",
        f"{A} - Fee Structure: Application Processing Fee (at the time of Registration & Non Refundable): PKR 5,000.",
        f"{A} - Fee Structure: Admission Fee (one-time & Non Refundable): PKR 35,000.",
        f"{A} - Fee Structure: Security Deposit (one-time & Refundable): PKR 20,000.",
        f"{A} - Fee Structure: Misc. Charges: PKR 7,500.",
        f"{A} - Fee Structure: Semester Fee for BET(Civil) only (per Semester): PKR 92,500.",
        f"{A} - Fee Structure: Semester Fee for other UG programs (per Semester): PKR 160,000.",
        f"{A} - NUTECH Talent Scholarship at the Time of Admission: students securing First Position in HSSC from respective boards with at least 75% marks in the NUTECH Entry Test get a 100% fee waiver of tuition fee only in the first semester for all UG Programs; Cambridge students with A* - 07 & A - 04 or above on equivalence certificate also qualify.",
    ]:
        rows.append(row_chunk("admissions_undergraduate", md, "row", text))

    # ---- Fee structure page (UG Fee Structure 2025) ------------------------
    F = "NUTECH Fee Structure page (UG Fee Structure 2025)"
    for text in [
        "NUTECH Fee Structure page (UG Fee Structure 2025) - Application Processing Fee (at the time of Registration & Non Refundable): PKR 3,000 (USD 120).",
        "NUTECH Fee Structure page (UG Fee Structure 2025) - Admission Fee (one-time & Non-Refundable): PKR 30,000 (USD 1100).",
        "NUTECH Fee Structure page (UG Fee Structure 2025) - Security Deposit (one-time & Refundable): PKR 10,000 (USD 500).",
        "NUTECH Fee Structure page (UG Fee Structure 2025) - Misc. Charges: PKR 7,500 (USD 300).",
        "NUTECH Fee Structure page (UG Fee Structure 2025) - Semester Fee for BET(Civil) only (per Semester): PKR 92,500 (USD 3000).",
        "NUTECH Fee Structure page (UG Fee Structure 2025) - Semester Fee for other UG programs (per Semester): PKR 148,600 (USD 3250).",
    ]:
        rows.append(row_chunk("fee_structure", "NUTECH Fee Structure page (UG Fee Structure 2025)", "row", text))

    # ---- Prospectus 2026, PDF page 67 (fee + refund tables) ----------------
    P = "Prospectus 2026 Fee Structure (PDF page 67)"
    for text in [
        "Prospectus 2026 Fee Structure (PDF page 67) - Application Processing Fee (at the time of Registration & Non-Refundable): PKR 3,000 (USD 120).",
        "Prospectus 2026 Fee Structure (PDF page 67) - Admission Fee (one-time & Non-Refundable): PKR 30,000 (USD 1100).",
        "Prospectus 2026 Fee Structure (PDF page 67) - Security Deposit (one-time & Refundable): PKR 25,000 (USD 1250).",
        "Prospectus 2026 Fee Structure (PDF page 67) - Misc. Charges: PKR 7,500 (USD 300).",
        "Prospectus 2026 Fee Structure (PDF page 67) - Semester Fee for BET(Civil) only (per Semester): PKR 92,500 (USD 3000).",
        "Prospectus 2026 Fee Structure (PDF page 67) - Semester Fee for other UG programs (per Semester): PKR 148,600 (USD 3250).",
        "Prospectus 2026 Fee Refund Policy (PDF page 67) - Upto 10th Day from Start of Semester: 100% fee refund less registration and admission processing fee.",
        "Prospectus 2026 Fee Refund Policy (PDF page 67) - Upto 15th Day from Start of Semester: 80% fee refund less registration and admission processing fee.",
        "Prospectus 2026 Fee Refund Policy (PDF page 67) - Upto 20th Day from Start of Semester: 60% fee refund less registration and admission processing fee.",
        "Prospectus 2026 Fee Refund Policy (PDF page 67) - Upto 30th Day from Start of Semester: 50% fee refund less admission processing fee and registration fee.",
        "Prospectus 2026 Fee Refund Policy (PDF page 67) - 31st day onward from Start of Semester: no refund of any kind of fee will be made less security deposit.",
    ]:
        rows.append(row_chunk("prospectus_2026", P, "row", text))

    # ---- Fee refund page rows ---------------------------------------------
    R = "NUTECH Fee Refund Policy page"
    for text in [
        "NUTECH Fee Refund Policy page - Upto 10th Day from Start of Semester: 100% fee refund less registration and admission processing fee.",
        "NUTECH Fee Refund Policy page - Upto 15th Day from Start of Semester: 80% fee refund less registration and admission processing fee.",
        "NUTECH Fee Refund Policy page - Upto 20th Day from Start of Semester: 60% fee refund less registration and admission processing fee.",
        "NUTECH Fee Refund Policy page - Upto 30th Day from Start of Semester: 50% fee refund less admission processing fee and registration fee.",
        "NUTECH Fee Refund Policy page - 31st day onward from Start of Semester: no refund of any kind of fee will be made less security deposit.",
    ]:
        rows.append(row_chunk("fee_refund_policy", "NUTECH Fee Refund Policy page", "row", text))

    # ---- Programme list row ------------------------------------------------
    rows.append(row_chunk(
        "admissions_undergraduate", "NUTECH admissions page (Fall 2027) - UG Programs",
        "row",
        "NUTECH Admissions (Fall 2027) - UG Programs offered: BS Computer Science, BS Software Engineering, "
        "BS Artificial Intelligence, BS Information Technology, BS Cyber Security, BS Civil Engineering, "
        "BS Mechanical Engineering, BS Electrical Engineering, BS Computer Engineering, BET Civil, BS Data Science, "
        "BS Industrial & Manufacturing Engineering, BS Climate Change & Enviromental Informatics, Bachelors of Business Administration.",
    ))

    # integrity check: every numeric token in a row must exist in its source document
    def _normnums(s: str) -> str:
        return re.sub(r"(\d)\s+%", r"\1%", s)

    for r in rows:
        src = _normnums(docs[r["doc"]])
        for num in re.findall(r"[0-9][0-9,.]*%?", _normnums(r["text"])):
            num = num.rstrip(".,")
            if num not in src:
                raise AssertionError(f"number {num!r} not found in {r['doc']} for row: {r['text'][:90]}")
    return rows


def clean_chunks(docs: dict[str, str]):
    chunks = section_chunks(docs) + table_row_chunks(docs)
    for i, c in enumerate(chunks):
        c["chunk_id"] = i
    return chunks


# ---------------------------------------------------------------------------
# Query normalisation / expansion
# ---------------------------------------------------------------------------
STOP = {"what", "is", "are", "the", "a", "an", "of", "in", "on", "for", "to", "and", "or", "under",
        "at", "by", "with", "from", "does", "do", "how", "where", "which", "who", "whom", "will",
        "be", "can", "could", "should", "many", "much", "minimum", "required", "require", "i", "my",
        "me", "we", "our", "you", "your", "it", "its", "this", "that", "these", "those", "about",
        "after", "along", "there", "their", "if", "has", "have", "was", "were", "aa", "ki", "ka",
        "ke", "liye", "hai", "hain", "ho", "kitne", "kitni", "kitna", "chahiye", "chahye", "kya",
        "kab", "kahan", "kaise", "mein", "se", "ko", "aur", "ya", "kar", "sakte", "sakta", "wala",
        "wali", "walay", "kaun", "konsa", "konsi", "batao", "please", "nutech"}

# domain glossary: expands a query token with related terms used in the documents
EXPAND = {
    "fee": ["fee", "fees", "charges", "semester"],
    "fees": ["fee", "fees", "charges", "semester"],
    "merit": ["merit", "criteria", "weightage"],
    "eligibility": ["eligibility", "criteria", "marks"],
    "eligible": ["eligibility", "criteria", "marks"],
    "chahiye": ["eligibility", "criteria", "marks"],
    "chahye": ["eligibility", "criteria", "marks"],
    "kitne": ["marks", "eligibility"],
    "when": ["date", "schedule"],
    "date": ["date", "schedule"],
    "deadline": ["deadline", "date", "schedule"],
    "register": ["registration", "schedule"],
    "registration": ["registration", "schedule"],
    "documents": ["documents", "attested", "photocopies"],
    "document": ["documents", "attested", "photocopies"],
    "photocopies": ["photocopies", "attested"],
    "scholarship": ["scholarship", "talent", "waiver"],
    "hostel": ["hostel", "accommodation"],
    "bus": ["bus", "transport"],
    "admission": ["admission", "admissions"],
    "kitni": ["fee", "fees", "charges"],
    "apply": ["eligibility", "criteria"],
}


def expand_query(q: str, use_expansion: bool = True) -> list[str]:
    out = []
    tokens = tokenize(q)
    # "Merit list" asks about the published list, not the merit formula.
    asks_merit_list = any(a == "merit" and b in ("list", "lists") for a, b in zip(tokens, tokens[1:]))
    for t in tokens:
        if t == "merit" and asks_merit_list:
            out.append(t)
            continue
        if use_expansion and t in EXPAND:
            out.extend(EXPAND[t])
            continue
        if t in STOP:
            continue
        out.append(t)
    return out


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


AMOUNT_QUERY = {"fee", "fees", "cost", "charges", "kitni", "kitna", "pkr", "rupees"}
AMOUNT_RE = re.compile(r"pkr|usd|\brs\b|\$|%|\d{1,3}(?:,\d{3})+")
DATE_QUERY = {"when", "date", "deadline", "kab", "schedule"}
DATE_RE = re.compile(r"\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b|week of|20\d\d")


def answer_type_supported(question: str, top_text: str) -> bool:
    """Cheap answer-type check: a fee question needs an amount; a date question needs a date."""
    qt = set(tokenize(question))
    low = top_text.lower()
    if qt & AMOUNT_QUERY and not AMOUNT_RE.search(low):
        return False
    if qt & DATE_QUERY and not DATE_RE.search(low):
        return False
    return True


def evaluate(chunks, questions, bm25, *, use_expansion=False, threshold=None, weights=None, topk=3):
    rows = []
    for q in questions:
        qtoks = expand_query(q["question"], use_expansion=use_expansion)
        ranked = bm25.rank(qtoks, k=topk, weights=weights)
        top1 = chunks[ranked[0][1]]
        top1_score = ranked[0][0]
        top_texts = [chunks[i]["text"] for _, i in ranked]
        cov = coverage(qtoks, top1["text"], bm25)
        abstained = (threshold is not None) and (
            (cov < threshold) or (not answer_type_supported(q["question"], top1["text"]))
        )

        if q["unanswerable"]:
            supported1 = supported3 = None
            citation = None
            correct = abstained
            behaviour = "refused" if abstained else "answered (false answer)"
        else:
            supported1 = contains_all(top1["text"], q["required"])
            supported3 = contains_all(" ".join(top_texts), q["required"])
            citation = top1["doc"] in q["gold_docs"]
            correct = (supported1 and not abstained)
            behaviour = "answered" if not abstained else "refused"

        rows.append({
            "id": q["id"], "category": q["category"], "language": q["language"],
            "question": q["question"], "unanswerable": q["unanswerable"],
            "top1_doc": top1["doc"], "top1_meta": top1.get("meta", ""),
            "top1_score": round(top1_score, 2), "top1_cov": round(cov, 3),
            "top1_text": top1["text"][:300],
            "supported_at_1": supported1, "supported_at_3": supported3,
            "citation_at_1": citation, "abstained": abstained,
            "correct": correct, "behaviour": behaviour,
        })
    return rows


def summarise(rows):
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


def main():
    docs = load_docs()
    questions = json.loads((ROOT / "eval" / "questions.json").read_text(encoding="utf-8"))
    assert len(questions) == 20, len(questions)

    # ---- naive baseline ----------------------------------------------------
    nch = naive_chunks(docs)
    nbm = BM25([tokenize(c["text"]) for c in nch])
    naive_rows = evaluate(nch, questions, nbm, use_expansion=False, threshold=None)
    naive_sum = summarise(naive_rows)

    # ---- prototype v1 ------------------------------------------------------
    cch = clean_chunks(docs)
    cbm = BM25([tokenize(c["text"]) for c in cch])
    weights = [1.20 if c["doc"] == "admissions_undergraduate" else 1.0 for c in cch]
    proto_raw = evaluate(cch, questions, cbm, use_expansion=True, threshold=None, weights=weights)
    cov_ans = [r["top1_cov"] for r in proto_raw if not r["unanswerable"]]
    cov_un = [r["top1_cov"] for r in proto_raw if r["unanswerable"]]
    threshold = 0.35
    proto_rows = evaluate(cch, questions, cbm, use_expansion=True, threshold=threshold, weights=weights)
    proto_sum = summarise(proto_rows)

    result = {
        "meta": {
            "corpus_docs": sorted(docs.keys()),
            "naive_chunks": len(nch),
            "clean_chunks": len(cch),
            "threshold_coverage": threshold,
            "recency_weight": 1.20,
            "note": "Retrieval-only evaluation, no LLM generation. Preliminary, hand-built 20-question test set.",
            "answerable_coverage_minmax": [min(cov_ans), max(cov_ans)],
            "unanswerable_coverage": cov_un,
        },
        "naive_summary": naive_sum,
        "proto_summary": proto_sum,
        "naive_rows": naive_rows,
        "proto_rows": proto_rows,
    }
    (OUT / "eval_results.json").write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")

    import csv
    with open(OUT / "eval_results.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["system", "id", "category", "language", "question", "top1_doc", "top1_meta", "top1_score",
                    "top1_cov", "supported_at_1", "supported_at_3", "citation_at_1", "abstained", "correct", "behaviour"])
        for sysname, rows in (("naive", naive_rows), ("proto", proto_rows)):
            for r in rows:
                w.writerow([sysname, r["id"], r["category"], r["language"], r["question"], r["top1_doc"], r["top1_meta"],
                            r["top1_score"], r["top1_cov"], r["supported_at_1"], r["supported_at_3"], r["citation_at_1"],
                            r["abstained"], r["correct"], r["behaviour"]])

    print("NAIVE chunks:", len(nch), "PROTO chunks:", len(cch))
    print("coverage answerable:", [round(x, 2) for x in cov_ans])
    print("coverage unanswerable:", [round(x, 2) for x in cov_un])
    print("NAIVE:", json.dumps(naive_sum))
    print("PROTO:", json.dumps(proto_sum))
    for nr, pr in zip(naive_rows, proto_rows):
        print(f"{nr['id']:5s} {nr['category']:12s} | naive sup1={str(nr['supported_at_1']):5s} sup3={str(nr['supported_at_3']):5s} | "
              f"proto sup1={str(pr['supported_at_1']):5s} sup3={str(pr['supported_at_3']):5s} abst={str(pr['abstained']):5s} "
              f"cov={pr['top1_cov']:.2f} score={pr['top1_score']:6.2f} | {pr['top1_meta'][:58]}")


if __name__ == "__main__":
    main()
