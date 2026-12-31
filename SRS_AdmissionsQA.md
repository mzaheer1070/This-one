# Software Requirements Specification (SRS)

**Project:** *Admissions QA — Table-Aware, Citation-Grounded Question Answering with Calibrated Abstention for English and Roman Urdu Administrative Documents*  
**Institution:** NUTECH University, Islamabad — Department of Computer Science (BSCS, 7th Semester, Section CS-23A)  
**Version:** 1.0 (Title & SRS/SDS Design Defence Draft — 31 Dec 2026)  
**Supervisor:** Ma'am Amna Ikram  
**Team Members:**
* **Muhammad Zaheer** (`F23605043`) — Data Ingestion, Corpus Versioning & Table-Aware Chunking
* **Muhammad Moazzan** (`F23605016`) — Hybrid Retrieval, Roman Urdu Expansion & Evaluation
* **Abdullah Iftikhar** (`F23605042`) — Abstention Gate, Answer Layer, UI & Demo

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the functional, non-functional, interface, and acceptance requirements for **Admissions QA**, a reliable question-answering system designed to answer undergraduate admissions queries over official NUTECH documents in **English** and **Roman Urdu**.

### 1.2 Background
Prospective students frequently ask repetitive questions about fees, eligibility criteria, entry test (NUET) schedules, merit formulas, scholarships, required documents, and refund policies. Applicants commonly type in **English** or **code-mixed Roman Urdu** (e.g., *"Admission fee kitni hai?"*). Official information is distributed across multiple PDFs and web pages (Prospectus 2026, Fall 2027 admissions page, 2025 fee-structure page, refund policy) whose values occasionally disagree across versions.

---

## 2. Problem Statement
1. **Broken Tabular Information:** Standard fixed-size PDF chunking splits multi-row fee, date, eligibility, and refund tables across chunk boundaries, separating numeric values from their headers.
2. **Low-Resource / Code-Mixed Language Gap:** Standard English-only retrieval fails on Roman Urdu queries with orthographic variance (`kitne`, `kitny`, `kithy`).
3. **Version Conflicts Across Official Sources:** Manual inspection of live NUTECH sources (30 Dec 2026) revealed real discrepancies—e.g., application fee PKR 5,000 (Fall 2027 page) vs. PKR 3,000 (2025 page / Prospectus 2026 p.67); attested photocopies 3 vs. 4; engineering eligibility SSC 50% + HSSC 60% (web) vs. 60% + 60% (Prospectus p.62).
4. **Hallucination Under Insufficient Context:** Generic LLMs and naive RAG pipelines attempt to answer out-of-scope questions (e.g., hostel fees, Rawalpindi bus service) instead of safely refusing.

---

## 3. Scope

### 3.1 In Scope
* Official NUTECH undergraduate admissions corpus (8 scraped web pages + 159-page Prospectus 2026 PDF, dated snapshot 30 Dec 2026).
* Table-aware chunking preserving row/section headers and source/date metadata.
* English and Roman Urdu query handling via normalization/glossary expansion and BM25 (plus planned multilingual dense embeddings).
* Citation-grounded retrieval with source title, section/page, and effective date.
* Recency preference (currently implemented) and **conflict-flagging disclosure** (planned next milestone).
* Calibrated abstention with hand-off notice pointing to the NUTECH Admissions Office.
* Evaluation workbench and reproducible benchmark (20-question pilot implemented; 50–100 held-out dual-annotated benchmark planned).

### 3.2 Out of Scope (Excluded to Protect Delivery)
* Live admission portal submissions, payments, or applicant account logins.
* Integration with university ERP / Odoo or live merit-list scraping.
* WhatsApp Business bot deployment or SMS gateways.
* Training or fine-tuning a foundation LLM from scratch.
* Hostel/transport booking, campus navigation, or unrelated utility modules (future extensions only).

---

## 4. User Requirements
| User Role | Key Needs |
|---|---|
| **Prospective Applicant / Parent** | Ask admissions questions in plain English or Roman Urdu; receive accurate, cited answers with effective dates; be warned if official sources conflict; receive an honest refusal instead of a guessed fee/date. |
| **Admissions Staff / Administrator** | Review which documents and effective dates are indexed; inspect flagged conflicting notices; review unanswered/abstained queries to identify missing FAQ coverage. |
| **Evaluator / Researcher** | Reproduce retrieval baselines (`Naive Flat-Chunk` vs. `Table-Aware Prototype`), inspect top-k retrieved chunks, and verify metrics honestly without hidden black-box steps. |

---

## 5. Functional Requirements (FR)

| ID | Requirement | Current Status (31 Dec 2026) |
|---|---|---|
| **FR-1** | **Document Ingestion:** Ingest official NUTECH HTML pages and Prospectus PDF into extracted text with preserved source URL/filename, section, and effective date metadata. | Implemented (`data/raw/`, `data/extracted/`) |
| **FR-2** | **Table-Aware Chunking:** Segment documents into heading/section chunks plus **one self-contained chunk per table row** for fee, date, eligibility, merit, and refund tables. | Implemented (`run_eval.py`) |
| **FR-3** | **Query Processing & Roman Urdu Handling:** Lowercase, strip stopwords, and expand common Roman Urdu/English admissions terms (e.g., *kitni/kitne* → fee/marks/eligibility) before retrieval. | Implemented (v1 glossary) |
| **FR-4** | **Retrieval & Ranking:** Retrieve top-k (`k=3`) relevant chunks using BM25 scoring with a configurable recency prior favoring the newest dated source (Fall 2027). | Implemented (`run_eval.py`) |
| **FR-5** | **Source Citation Output:** Attach document title, section/page, and effective date/snapshot label to every retrieved evidence chunk returned to the user. | Implemented (retrieval level) |
| **FR-6** | **Calibrated Abstention & Handoff:** Evaluate IDF-weighted query coverage and expected answer type (e.g., fee queries require a currency/amount; date queries require a date). If evidence is insufficient, refuse to answer and direct the user to the Admissions Office. | Implemented (rule v1) |
| **FR-7** | **Conflict Detection & Disclosure:** Automatically detect disagreeing values across retrieved document versions and display both values with their effective dates and source citations. | **Planned (Phase 1)** |
| **FR-8** | **Citation-Grounded Answer Generation:** Generate concise natural-language answers strictly constrained to retrieved chunks (zero outside knowledge), with inline citations and JSON schema output. | **Planned (Phase 1)** |
| **FR-9** | **Evaluation & Comparison Harness:** Run reproducible side-by-side evaluations (`Naive` vs. `Proposed`) and export CSV/JSON metrics and category accuracy charts. | Implemented (`run_eval.py`, `make_report.py`) |
| **FR-10** | **Web Query Interface:** Provide a simple UI where a user submits a question (English/Roman Urdu) and views the answer/refusal, retrieved chunks, citations, and conflict warnings. | Prototype Workbench live; full UI planned |

---

## 6. Non-Functional Requirements (NFR)
* **NFR-1 (Accuracy & Reliability):** Answerable queries must keep supporting evidence in top-3 retrieved chunks (`Support@3 ≥ 90%` target on held-out benchmark). Unanswerable queries must be refused rather than guessed.
* **NFR-2 (Traceability & Transparency):** Every returned answer or refusal must be traceable to exact source chunks and effective dates; no black-box answers.
* **NFR-3 (Performance):** Local retrieval query latency must be `< 1 second` per query on a standard laptop CPU (`16 GB` RAM).
* **NFR-4 (Usability):** Interface must be understandable by high-school applicants without technical training and clearly distinguish *verified answers*, *conflicting notices*, and *refusals*.
* **NFR-5 (Security & Privacy):** Use only public official documents for indexing. Do not collect applicant CNICs, phone numbers, or passwords. Any future query logging must be anonymized.
* **NFR-6 (Reproducibility):** All preprocessing, evaluation scripts, datasets, and document snapshots must remain version-controlled in Git with deterministic outputs.

---

## 7. Use Cases
* **UC-1 — English Fee/Date Lookup:** Applicant asks *"What is the application processing fee under Fall 2027?"* → System retrieves Fall 2027 fee-row chunk → displays value + citation (and, in Phase 1, flags conflict with 2025/Prospectus PKR 3,000).
* **UC-2 — Roman Urdu Query:** Applicant asks *"Admission fee kitni hai?"* → Roman Urdu expansion maps `kitni` → fee/cost terms → retrieves Fall 2027 admission fee row → returns grounded response with citation.
* **UC-3 — Unanswerable / Out-of-Scope Query:** Applicant asks *"What is the monthly hostel fee?"* → Abstention gate detects missing evidence/coverage → refuses to guess and displays Admissions Office contact notice.
* **UC-4 — Researcher Baseline Run:** Team executes `run_eval.py` and `make_report.py` → outputs `eval_results.csv`, `failure_table.md`, and comparison charts comparing Naive flat-chunk BM25 vs. Table-Aware prototype.

---

## 8. Constraints
* **No GPU / Paid API Dependency for Core Retrieval:** Core retrieval runs locally on CPU using open-source Python packages.
* **Small Preliminary Test Set:** Current pilot (`n=20`: 18 answerable, 2 unanswerable, 2 Roman Urdu) is hand-written and tuned in-sample; results are preliminary, retrieval-only (no LLM), and must be re-evaluated on a held-out real-question set.
* **Corpus Snapshot Dependency:** Official university pages can change without notice; answers reflect the dated snapshot (`30 Dec 2026`).
* **Team & Timeline:** 3 active BSCS students over ~2 semesters (with SRS/SDS defence on 1 Jan 2027).

---

## 9. Acceptance Criteria
| Criterion | Pilot Status (Retrieval-Only, `n=20`) | Final FYP Target (Held-Out `n=50–100`) |
|---|---|---|
| **Support@1 (Answerable)** | 16/18 (88.9%) vs. Naive 5/18 (27.8%) | Beats naive baseline on held-out test split |
| **Support@3 (Answerable)** | 18/18 (100.0%) vs. Naive 9/18 (50.0%) | ≥ 90% on held-out test split |
| **Unanswerable Refusal Rate** | 2/2 (100.0%) vs. Naive 0/2 (0.0%) | ≥ 85% true refusal rate with low false refusals |
| **Overall Pilot Score** | 18/20 (90.0%) vs. Naive 5/20 (25.0%) | Separate English vs. Roman Urdu reporting |
| **Conflict Disclosure** | Manually identified (runtime planned) | Recall evaluated on seeded & real conflicts |
| **End-to-End Citations** | Chunk-level metadata present | ≥ 95% claims strictly supported by cited chunk |
