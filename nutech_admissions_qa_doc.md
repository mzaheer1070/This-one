# NUTECH Grounded Admissions QA — FYP Proposal & Defense Document

**Title:** *Table-Aware, Citation-Grounded Question Answering with Temporal Conflict Resolution and Calibrated Abstention for English and Roman Urdu Administrative Documents*  
**Pilot Domain:** NUTECH University Undergraduate Admissions  
**University:** NUTECH University, Islamabad — Department of Computer Science (BSCS, 7th Semester, Section CS-23A)  
**Team Size:** 3 Active Members (`Abdullah Iftikhar`, `[Member 2]`, `[Member 3]`)  
**Supervisor:** `[Supervisor Name]`  
**Dataset:** Official NUTECH Prospectus, Fee Schedules, NUET Notices, Merit & Scholarship Policies (English) + 50–100 verified applicant queries (English, Urdu, Roman Urdu)

> [!WARNING]
> **Critical defense rule:** **Never call this "a chatbot"** on your title slide. Frame it strictly as an **Information Retrieval & Reliability Research Project** solving three concrete, measurable failures of standard RAG: **(1) flattened fee/merit tables, (2) Roman Urdu orthographic variance, and (3) conflicting historical documents + hallucinated dates/fees.**  
> *(Also verify every date, fee amount, and program count against the latest official NUTECH portal PDFs before presenting.)*

---

## Part 1: 12-Slide Defense Deck Structure

### Slide 1: Title & Team
* **Title:** Table-Aware, Citation-Grounded Question Answering for English and Roman Urdu with Temporal Conflict Resolution
* **Subtitle:** Pilot Study on NUTECH Admissions — Final Year Project Title Defence (BSCS, NUTECH University, Islamabad)
* **Team:** Abdullah Iftikhar (`F23605042`), `[Member 2 + Roll No]`, `[Member 3 + Roll No]`
* **Supervisor:** `[Supervisor Name]`

### Slide 2: Presentation Roadmap
1. **The Problem:** Why admissions queries break standard LLMs and naive PDF RAG.
2. **Our Solution:** Table-aware chunking, Roman Urdu hybrid retrieval, conflict detection, calibrated abstention.
3. **Execution:** Official NUTECH corpus, 50–100 query benchmark, baseline comparison, 8-month timeline.
4. **Delivery:** 3-member roles, data governance, deliverables.

### Slide 3: Problem Statement & Motivation
1. **High-Stakes Repetitive Queries:** Admissions offices and social groups are flooded with fee, merit, and deadline questions—where a single wrong number can cost a student their admission.
2. **Code-Mixed Roman Urdu:** Real applicants ask *"BS CS ke liye kitne marks chahiye?"* or *"NUET ki last date kya hai?"*—standard English retrievers fail on informal spellings.
3. **Broken Tables & Conflicting Versions:** Ordinary PDF splitting flattens multi-row fee/merit tables and cannot flag discrepancies between older (e.g., 2025) and newer (e.g., Fall 2027) fee notices.
* **Core Research Question:** *How can document QA over official university records achieve high retrieval accuracy on fee tables and Roman Urdu queries while refusing to answer when evidence is missing or conflicting?*

### Slide 4: Project Aim & Specific Objectives
* **Aim:** Build and evaluate a citation-grounded QA engine for official administrative documents across English and Roman Urdu with table-aware retrieval, version conflict flagging, and calibrated abstention.
1. Parse PDF/web notices with **table-aware extraction** preserving row/column headers and metadata (`year`, `source`, `effective_date`).
2. Build a **hybrid retriever** (`BM25 + dense multilingual embeddings` with Roman Urdu normalization) and evaluate against naive English-only chunking.
3. Detect **temporal/version conflicts** across overlapping notices and surface the newest authoritative document while flagging the conflict.
4. Enforce **calibrated abstention** (refusal + office contact pointer) when retrieval confidence falls below threshold or the topic is absent from official docs.
5. Evaluate quantitatively on **50–100 verified queries** (English, Roman Urdu, code-mixed, multi-row table, conflict, and unanswerable).

### Slide 5: Existing Solutions & Research Gap
| Solution | What It Does | Limitation / Gap |
|---|---|---|
| **Generic LLMs (ChatGPT / Claude)** | Fluent conversational answers. | No verified local admission context; hallucinates dates, fees, and eligibility rules. |
| **Naive PDF RAG Chatbots** | Splits PDFs into fixed text chunks + basic vector search. | Flattens fee/merit tables, misses Roman Urdu spelling variance, silently mixes old and new fee notices. |
| **Static FAQ Pages** | Manual list of English Q&As. | Hard to search across notices, never resolves cross-document conflicts or code-mixed phrasing. |

* **Research Gap:** A measured, citation-first QA benchmark tailored to **Pakistani administrative PDFs** combining **table-aware chunking + Roman Urdu retrieval + temporal conflict detection + calibrated abstention**.

### Slide 6: Proposed Solution & Key Features
1. **Table-Aware Parsing:** Preserves fee breakdowns, eligibility matrices, and test dates as structured Markdown/JSON records.
2. **Roman Urdu Cross-Lingual Alignment:** Handles spelling variants (*kitne/kitny/kithy, fee/fees, marks/number*) via normalization + hybrid retrieval.
3. **Temporal Conflict Flagging:** Detects disagreeing values across document versions and explicitly cites which date takes precedence.
4. **Calibrated Abstention:** Refuses gracefully instead of guessing when evidence is missing (e.g., undocumented hostel rules).
5. **Mandatory Inline Citations:** Every factual claim links back to document title, section/page, and effective year.
6. **Transparent Audit UI:** Side-by-side view showing retrieved chunk, confidence score, and conflict warning.

### Slide 7: System Workflow & High-Level Design
```text
Official NUTECH PDFs & Web Notices
        │
        ▼
[1. Table-Aware Parser + Version Metadata]  (Markdown/JSON tables, year, page, source)
        │
        ▼
[2. Hybrid Retriever]  (Roman Urdu Normalizer + BM25 + Multilingual Dense Embeddings)
        │
        ▼
[3. Temporal Conflict Checker & Confidence Gate]
        ├── Conflicting values? → Flag conflict + prefer newest effective date
        └── Below threshold?    → Calibrated Refusal (Abstention)
        │
        ▼
[4. Citation-Grounded Answer Generator + Streamlit/React UI]
```

### Slide 8: Scope, Boundaries & Feasibility
* **In Scope:** NUTECH undergraduate admissions corpus (programs, eligibility, NUET schedule, fee structure, merit formula, scholarships), English + Roman Urdu queries, conflict flagging, abstention, evaluation benchmark.
* **Out of Scope:** Live admission portal writes/submissions, WhatsApp Business automation (future work), unverified social media rumors.
* **Why It Is Feasible:** Official documents are publicly accessible / requestable from the admissions office; lightweight stack runs on free notebooks / standard laptops with zero hardware cost.

### Slide 9: Development Methodology & Evaluation Metrics
Iterative build: `1. Naive PDF Baseline → 2. Table-Aware Parser → 3. Hybrid Roman Urdu Retriever → 4. Conflict & Abstention Layer → 5. Full Evaluation`.

| Measure | What It Tells Us | Target (vs. Naive RAG Baseline) |
|---|---|---|
| **Retrieval Recall@3** | Whether the right table/rule chunk is retrieved | Significant gain on table & Roman Urdu queries |
| **Numerical / Table Accuracy** | Exact fee/date/formula correctness | Near-zero calculation/lookup errors on test set |
| **Citation Faithfulness** | Share of claims strictly supported by cited chunk | $\ge 95\%$ verified supported claims |
| **Abstention Precision / Recall** | Correct refusals on unanswerable queries | $\ge 85\%$ safe refusal rate |
| **Conflict Recall on Seeded Conflicts** | Conflicting legacy vs. current values flagged | Report recall on seeded version conflicts (no arbitrary 100% target) |

### Slide 10: Proposed Timeline & Milestones (8 Months)
* **Month 1–2:** Corpus collection (official NUTECH docs), literature review, 50–100 query annotation rubric & naive baseline failure audit.
* **Month 3–4:** Table-aware PDF parser, metadata schema, hybrid BM25 + multilingual embedding retriever.
* **Month 5–6:** Temporal conflict detector, calibrated abstention threshold tuning, citation-grounded UI.
* **Month 7:** Full ablation study (*Naive RAG vs. Table-Aware vs. Hybrid+Conflict+Abstention*) + human verification.
* **Month 8:** Report writing, error analysis, optional admissions-office demo, final defense.

### Slide 11: Resources, Risks, Team Roles & Deliverables
* **Resources:** Python 3.11, PyMuPDF / pdfplumber (table extraction), `rank_bm25`, `sentence-transformers` (multilingual embeddings), Chroma/FAISS, LLM API (strictly grounded prompt), Streamlit/React.
* **Risks & Mitigation:**
  * *Outdated / conflicting official PDFs:* Explicitly version-tag every file with `effective_date` and treat conflict resolution as a core tested feature.
  * *Wrong fee/date hallucination:* Never answer without retrieved chunk + confidence gate; always display source citation and disclaimer.
  * *Label bias:* Have two annotators cross-check expected answers on the test set.
* **Team Roles (3 Members):**
  * **Abdullah Iftikhar:** Corpus collection, table-aware PDF parsing, metadata versioning & conflict checker.
  * **[Member 2]:** Roman Urdu normalization, hybrid retriever (BM25 + dense embeddings) & evaluation benchmark.
  * **[Member 3]:** Citation-grounded generation, calibrated abstention logic, ablation experiments & web UI.
* **Deliverables:** Verified English/Roman Urdu QA evaluation set, working grounded QA web app, ablation results comparing naive vs. proposed pipeline, final thesis & demo.

### Slide 12: Thank You
* *Questions are welcome.*

---

## Part 2: Core Evaluation Test Set (Starter Cases — Expand to 50–100)

| # | Query (English / Roman Urdu) | Ground-Truth Focus *(Verify vs. Latest Official Portal)* | What It Tests |
|---|---|---|---|
| 1 | `BS CS ke liye kitne marks chahiye?` | 50% SSC + 50% HSSC (with Math combination) | Code-mixed Roman Urdu + eligibility logic |
| 2 | `What is the last date to register for NUET-1?` | Tabular test schedule lookup (verify live date) | Structured schedule extraction |
| 3 | `What is the first semester fee for BS AI?` | Tuition (e.g., 160,000) + one-time admission/security/misc | Multi-row fee table lookup & sum |
| 4 | `Can I apply with DAE in Civil for Computing?` | DAE acceptance rule for computing programs | Cross-row constraint reasoning |
| 5 | `What is the exact application processing fee?` | Newest fee takes precedence; flag legacy sheet conflict | **Temporal conflict resolution & versioning** |
| 6 | `I got 80% in HSSC and 70% in NUET, what's my merit?` | Official merit formula application | Multi-hop numerical calculation |
| 7 | `Do I get a scholarship if I top my board?` | Conditional waiver rule (e.g., board position + NUET score) | Conditional policy verification |
| 8 | `Hostel ki facility hai kya NUTECH mein?` | If absent from indexed corpus → graceful refusal | **Calibrated abstention (no hallucination)** |
| 9 | `BS cyber security ki fee kithy hy?` | Orthographic variant (`kithy hy`) mapped to fee table | Roman Urdu spelling tolerance |
| 10 | `Old 2025 vs new 2027 admission fee mein kya farq hai?` | Compare both versions side-by-side with sources | Cross-version comparison |

---

## Part 3: Python Baseline Script (Proof-of-Concept)

Run this tonight to show a working **retriever + conflict-note + abstention fallback** at tomorrow's meeting (runtime conflict flagging is not implemented yet):

```python
import re
from dataclasses import dataclass
from typing import List


@dataclass
class Document:
    title: str
    content: str
    category: str
    version_year: int
    conflict_note: str = ""


# Placeholder corpus structured from sample NUTECH info — verify all numbers against official PDFs before defense!
KNOWLEDGE_BASE = [
    Document(
        title="Undergraduate Programs & Eligibility",
        content=(
            "NUTECH offers 14 undergraduate programs including BS CS, BS SE, BS AI, BS IT, BS Cyber Security. "
            "Computing eligibility: 50% SSC + 50% HSSC (any combination with Math / DAE). "
            "Engineering eligibility: 50% SSC + 60% HSSC."
        ),
        category="Eligibility",
        version_year=2027,
    ),
    Document(
        title="NUET Test Schedule 2026-27",
        content=(
            "NUET-1 registration: 25 Sep - 29 Dec 2026, test date 3 Jan 2027. "
            "NUET-2 registration: 4 Jan - 16 Mar, test 21 Mar. Merit list: 2nd week of August."
        ),
        category="Schedule",
        version_year=2027,
    ),
    Document(
        title="Fee Structure Fall 2027",
        content=(
            "Application processing fee: 5,000 PKR. Admission fee (one-time): 35,000 PKR. "
            "Security deposit (refundable): 20,000 PKR. Misc charges: 7,500 PKR. "
            "Semester fee (computing/other UG): 160,000 PKR. BET Civil semester fee: 92,500 PKR."
        ),
        category="Fees",
        version_year=2027,
        conflict_note="Legacy 2025 sheet lists application fee as 3,000 PKR and admission fee as 30,000 PKR; Fall 2027 takes precedence.",
    ),
    Document(
        title="Scholarship Policy",
        content="1st position in HSSC board + >=75% in NUET grants 100% tuition waiver for 1st semester.",
        category="Scholarships",
        version_year=2027,
    ),
]

# Minimal Roman Urdu synonym normalization map for the baseline prototype
ROMAN_URDU_MAP = {
    "kitne": "eligibility marks fee",
    "kithy": "fee cost",
    "kitny": "marks fee",
    "chahiye": "eligibility requirement",
    "marks": "eligibility percentage",
    "ki": "",
    "ke": "",
    "liye": "",
    "hai": "",
    "hy": "",
    "kya": "",
}


def normalize_query(query: str) -> set:
    tokens = re.findall(r"[a-z0-9]+", query.lower())
    expanded = []
    for t in tokens:
        if t in ROMAN_URDU_MAP:
            mapped = ROMAN_URDU_MAP[t]
            if mapped:
                expanded.extend(mapped.split())
        else:
            expanded.append(t)
    return set(expanded)


def keyword_baseline_retrieve(query: str, docs: List[Document], min_score: int = 2, top_k: int = 2) -> List[Document]:
    q_tokens = normalize_query(query)
    scored = []
    for doc in docs:
        doc_tokens = set(re.findall(r"[a-z0-9]+", (doc.title + " " + doc.content).lower()))
        score = len(q_tokens & doc_tokens)
        scored.append((score, doc))
    scored.sort(key=lambda x: (x[0], x[1].version_year), reverse=True)
    return [doc for score, doc in scored[:top_k] if score >= min_score]


if __name__ == "__main__":
    test_queries = [
        "BS CS ke liye kitne marks chahiye?",
        "What is the last date to register for NUET-1?",
        "BS AI first semester fee?",
        "What is the application processing fee?",
        "Hostel ki facility hai kya NUTECH mein?",
    ]
    print("=== NUTECH Admissions Grounded QA Baseline Test ===")
    for q in test_queries:
        print(f"\nQuery: {q}")
        hits = keyword_baseline_retrieve(q, KNOWLEDGE_BASE)
        if not hits:
            print("  [ABSTENTION]: Insufficient evidence in official documents. Please verify with Admissions Office.")
            continue
        for h in hits:
            print(f"  [Citation: {h.title} ({h.version_year})]")
            print(f"  Snippet: {h.content[:140]}...")
            if h.conflict_note:
                print(f"  [CONFLICT FLAGGED]: {h.conflict_note}")
```

---

## Part 4: Tomorrow Morning Pitch (30 Seconds to Ma'am)

> *"Ma'am, we dropped SolarMind because existing solar inverters already do monitoring and switching. Instead of pitching a generic chatbot, we propose **Table-Aware, Citation-Grounded Question Answering for English and Roman Urdu Administrative Documents** (piloted on NUTECH Admissions). Standard PDF RAG fails in three measurable ways: it flattens fee/merit tables, misses code-mixed Roman Urdu spellings, and silently mixes outdated vs. current notices. We propose to address all three with **table-aware parsing, Roman Urdu hybrid retrieval, temporal conflict flagging, and calibrated abstention**—evaluated on 50–100 verified questions. Here is our initial failure test set and baseline retriever output."*
