# Software Design Specification (SDS)

**Project:** *Admissions QA — Table-Aware, Citation-Grounded Question Answering with Calibrated Abstention for English and Roman Urdu Administrative Documents*  
**Institution:** NUTECH University, Islamabad — Department of Computer Science (BSCS, 7th Semester, Section CS-23A)  
**Version:** 1.0 (Title & SRS/SDS Design Defence Draft — 31 Dec 2026)  
**Supervisor:** Ma'am Amna Ikram  
**Team Members:** Muhammad Zaheer (`F23605043`), Muhammad Moazzan (`F23605016`), Abdullah Iftikhar (`F23605042`)

---

## 1. System Architecture
Admissions QA follows a modular **5-stage grounded retrieval-and-verification pipeline**, designed so every intermediate step (chunking, retrieval, scoring, abstention, and citation) can be inspected, logged, and ablated independently.

```text
[Official NUTECH Web Pages & Prospectus 2026 PDF (dated snapshot: 30 Dec 2026)]
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Module 1: Ingestion & Table-Aware Chunking (Implemented)                │
│ • Raw HTML / PDF extraction → data/extracted/*.txt                      │
│ • Heading/section chunks + 1 chunk per fee/date/eligibility/refund row  │
│ • Metadata attached: doc_title, section/page, effective_date, is_table  │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Module 2: Query Processing & Roman Urdu Expansion (Implemented v1)      │
│ • Lowercasing, tokenization, stopword removal                           │
│ • Domain Roman Urdu → English synonym expansion (planned: dense model)  │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Module 3: Hybrid / Recency-Aware Retrieval (BM25 v1 Implemented)        │
│ • BM25 lexical scoring over indexed chunks                              │
│ • Recency prior favoring newest dated source (Fall 2027)                │
│ • Returns top-k (k=3) candidate chunks with scores & metadata           │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Module 4: Abstention Gate & Conflict Checker                            │
│ • Implemented: IDF-weighted coverage + answer-type check → refuse/pass  │
│ • Planned (Phase 1): Cross-version conflict detector & dual-citation    │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Module 5: Citation-Grounded Answer Layer & UI (Planned Phase 1–2)       │
│ • Evidence-only generation returning structured JSON + citations        │
│ • Web UI showing answer/refusal, sources, effective dates & conflicts   │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Module Design

| Module | File / Component | Inputs → Outputs | Status |
|---|---|---|---|
| **Ingestion & Parser** | `data/raw/`, `data/extracted/` | 8 HTML pages + 159-p Prospectus PDF → clean UTF-8 text | Implemented |
| **Table-Aware Chunker** | `run_eval.py` (prototype chunker) | Extracted docs → structured `Chunk` objects (section + row chunks with metadata) | Implemented |
| **Query Normalizer** | `run_eval.py` (glossary + stopwords) | Raw English/Roman Urdu query → normalized/expanded token list | Implemented (v1) |
| **BM25 Retriever** | `run_eval.py` (BM25 + recency prior) | Query tokens + chunk index → ranked top-k (`k=3`) chunks | Implemented |
| **Abstention Gate** | `run_eval.py` (coverage + type check) | Query + top-1/top-3 chunks → `answer_supported` or `abstain` | Implemented (v1) |
| **Conflict Flagging** | Planned `conflict_detector.py` | Top-k chunks across document versions → conflict flag + side-by-side values | **Planned** |
| **Grounded Generator** | Planned `generator.py` | Approved evidence chunks + query → JSON `{answer, citations, conflict_flag, abstain}` | **Planned** |
| **Evaluation & Plots** | `run_eval.py`, `make_report.py` | `eval/questions.json` → `eval_results.csv/json`, `failure_table.md`, PNG charts | Implemented |

---

## 3. Data Flow (Step-by-Step Query Lifecycle)
1. User submits a question (e.g., *"Admission fee kitni hai?"* or *"What is the monthly hostel fee?"*).
2. **Query Processing** normalizes text, removes stopwords, and expands known Roman Urdu terms.
3. **Retrieval** scores all indexed chunks with BM25, applies the recency prior (favoring Fall 2027 over legacy 2025/Prospectus chunks), and selects the top-3 chunks.
4. **Abstention Gate** verifies:
   * IDF-weighted query term coverage meets the minimum threshold.
   * Answer-type constraint passes (e.g., fee questions must hit a chunk containing a currency/number; date questions must hit a date).
   * If either check fails → return **Calibrated Refusal** + NUTECH Admissions Office contact pointer.
5. **Conflict Check (Phase 1)** checks whether older indexed sources disagree on the same entity/field; if so, flags the conflict and returns both values with their effective dates.
6. **Presentation** displays the grounded response (or refusal), full source citation metadata, and supporting snippet.

---

## 4. Database / Document Index Design
Currently implemented as lightweight file-based JSON/CSV artifacts (zero external DB setup required for reproduction). For Phase 1–2 scaling, chunks follow a unified schema suitable for SQLite + FAISS/Chroma:

```json
{
  "chunk_id": "fee_fall2027_row_02",
  "doc_title": "Undergraduate Admissions Page (Fall 2027)",
  "source_path": "data/extracted/admissions_undergraduate.txt",
  "section_or_page": "Fee Structure",
  "effective_date": "2027-Fall",
  "snapshot_date": "2026-12-30",
  "chunk_type": "table_row",
  "text": "Fee Structure | Admission Fee (one-time) | PKR 35,000"
}
```

### Benchmark & Output Artifacts
* `eval/questions.json`: 20-question pilot (`id`, `category`, `query`, `expected_evidence`, `answerable`).
* `out/eval_results.json` / `.csv`: Per-question Naive vs. Prototype retrieval results.
* `out/summary_numbers.json`: Aggregated metrics (note: Phase 0 task will reconcile the `16 vs 14` top-1 discrepancy flagged in `AdmissionsQA_Research_Gap_and_Plan.md`).
* `out/failure_table.md`, `fig_overall.png`, `fig_category_accuracy.png`: Defence-ready tables and charts.

---

## 5. Algorithms & Ranking Approach
1. **Baseline (Naive RAG):** Fixed-size **600-character flat chunks** over raw extracted text + single BM25 index + no metadata + no abstention.
2. **Table-Aware Chunking (Prototype v1):** Splits headings/sections separately and preserves each table row as a self-contained chunk prefixed with its section/table header and date metadata.
3. **BM25 Scoring + Recency Prior:** Standard term-frequency/inverse-document-frequency ranking with a boost weight for chunks tagged with the newest official effective date (Fall 2027).
4. **Calibrated Abstention Gate:** Combines IDF-weighted query-token coverage against the retrieved chunk with regex/type checks (currency/number for fees, date pattern for schedules). *(Phase 2 upgrade: calibrate threshold on a held-out dev split and plot coverage-vs-safety curves.)*
5. **Planned Hybrid Upgrade (Phase 1):** Reciprocal Rank Fusion (RRF) combining BM25 lexical scores with multilingual dense embeddings (`sentence-transformers`) for broader Roman Urdu generalization.

---

## 6. Interface Design
* **Current Prototype:** Command-line reproducible scripts (`run_eval.py`, `make_report.py`) plus static **GitHub Pages Evaluation Workbench** (`https://mzaheer1070.github.io/This-one/`).
* **Planned Web UI (Phase 1–2):** Minimal single-page interface (Streamlit or React) containing:
  1. Single query input box (English / Roman Urdu).
  2. Status badge: `VERIFIED`, `CONFLICT DETECTED`, or `ABSTAINED (NOT IN DOCS)`.
  3. Answer / refusal text with clickable inline citation cards (`doc_title`, `section/page`, `effective_date`).
  4. Expandable evidence drawer showing raw retrieved chunks for full transparency.

---

## 7. Technology Stack
* **Implemented Core:** Python 3.11+ / 3.14, standard library (`json`, `csv`, `re`, `math`), `matplotlib` (charts), `python-pptx` (deck generation), Git / GitHub Pages (reproducibility & live workbench).
* **Planned Additions (Phase 1–2):** `pdfplumber` / PyMuPDF (automated PDF table parsing), `rank_bm25`, `sentence-transformers` (multilingual embeddings), FAISS or ChromaDB (local vector store), FastAPI or Streamlit (web UI), and a strictly evidence-constrained LLM API for the answer layer.

---

## 8. Error Handling & Edge Cases
| Error / Edge Case | Handling Strategy |
|---|---|
| **Out-of-scope / unanswerable query** (e.g., hostel fee, bus route) | Abstention gate refuses to answer and displays NUTECH Admissions Office handoff notice. |
| **Low-confidence / ambiguous query** | Requests clarification or refuses instead of guessing. |
| **Conflicting official documents** (e.g., Fall 2027 vs. 2025/Prospectus) | Recency prior selects newest value (implemented); Phase 1 surfaces **both** values with dates and recommends official confirmation. |
| **Malformed / empty input** | Input validation returns a clear prompt asking for a valid admissions question. |
| **Corrupted PDF table extraction** | Fallback to raw page snippet flagged as `unstructured` for manual review during ingestion. |

---

## 9. Security & Privacy Design
* **Public Data Only:** Corpus contains exclusively public official NUTECH web pages and Prospectus 2026 PDF—no student personal records, CNICs, or credentials are collected or stored.
* **Prompt-Injection Isolation (Phase 1):** Retrieved document text is wrapped strictly as untrusted data separate from system instructions in the planned LLM prompt.
* **No Unauthorized Write Actions:** System is strictly read-only; it never modifies admission portals, sends external messages, or accesses private APIs.
* **Anonymized Evaluation:** Future real applicant questions will be collected only with admissions-office permission and stripped of personal identifiers before indexing or publication.
