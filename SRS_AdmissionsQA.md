# Software Requirements Specification (SRS)

**Project:** *Reliability-Aware Multilingual University Admissions Question Answering System* (short name: Admissions QA)  
**Institution:** NUTECH University, Islamabad — Department of Computer Science (BSCS, 7th Semester, Section CS-23A)  
**Version:** 1.1 (post-audit update — 1 Jan 2027; supersedes v1.0 draft)  
**Supervisor:** Ma'am Amna Ikram  
**Team Members:**
* **Muhammad Zaheer** (`F23605043`) — Data Ingestion, Corpus Versioning & Structure-Aware Chunking
* **Muhammad Moazzan** (`F23605016`) — Retrieval, Roman Urdu Expansion & Evaluation
* **Abdullah Iftikhar** (`F23605042`) — Evidence Gate, Answer Layer, UI & Demo

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the functional, non-functional, interface, and acceptance requirements for **Admissions QA**, a reliability-aware question-answering system that answers undergraduate admissions queries over official NUTECH documents in **English** and **Roman Urdu**.

### 1.2 Background
Prospective students repeatedly ask about fees, eligibility, NUET schedules, merit formulas, scholarships, required documents, and refunds. Applicants type in English or code-mixed Roman Urdu (e.g., *"Admission fee kitni hai?"*). Official information sits in table-heavy web pages and Prospectus 2026, and different official sources disagree.

### 1.3 Current Status at a Glance
The current artefact is a **retrieval-only prototype and evaluation workbench**. It uses BM25, a small Roman Urdu glossary, a recency prior, and a rule-based coverage/answer-type gate. There is **no LLM generation, no generated citations, no runtime conflict detection, and no full end-user QA interface yet**. Automated extraction, dense/hybrid retrieval, calibration, conflict disclosure, grounded answer generation and end-user UI are planned phases.

---

## 2. Problem Statement
1. **Broken Tabular Information:** Fixed-size chunking can separate numeric values from their headers and split multi-row fee, date, eligibility, and refund tables.
2. **Low-Resource / Code-Mixed Language Gap:** English-only lexical retrieval struggles with Roman Urdu orthographic variation (`kitne`, `kitny`, `kithy`) and code-mixing.
3. **Version Conflicts Across Official Sources:** Manual inspection of NUTECH sources (snapshot 30 Dec 2026) found real discrepancies — e.g., application fee PKR 5,000 (Fall 2027 page) vs PKR 3,000 (2025 page / Prospectus p.67); attested photocopies 3 vs 4; engineering eligibility SSC 50% + HSSC 60% (web) vs 60% + 60% (Prospectus p.62).
4. **Unsupported Answers Under Insufficient Context:** A naïve retrieval or generation pipeline may answer out-of-scope questions (e.g., monthly hostel fee, Rawalpindi bus route) instead of refusing.

---

## 3. Scope

### 3.1 In Scope
* Official NUTECH undergraduate admissions corpus: **9 documents = 8 web pages + 159-page Prospectus 2026 PDF**, dated snapshot **30 Dec 2026**.
* Structure-aware chunking: **201 chunks = 161 heading/section/page chunks + 40 hand-curated row-level records** with numeric-integrity checks. Some tables remain represented as whole-section chunks.
* English and Roman Urdu query handling via stopword filtering and a small domain glossary (v1).
* Lexical BM25 retrieval (top-3) with a **1.20× recency prior** for the Fall 2027 admissions page.
* Source metadata at retrieval level (document, section/page label, date/snapshot label); generated inline citations are planned.
* Rule-based evidence gate: IDF-weighted query coverage threshold (0.35) plus answer-type regex check; refusal when unsupported.
* Evaluation workbench and reproducible pilot: **20 hand-written questions** (16 English answerable, 2 Roman Urdu answerable, 2 unanswerable). A held-out 50–100 verified, dual-annotated benchmark is planned.
* Planned research layers: multilingual dense retrieval + Reciprocal Rank Fusion (RRF), automatic version-conflict detection and disclosure, evidence-constrained answer generation with inline citations, calibrated abstention, office handoff and an end-user UI.

### 3.2 Out of Scope (Excluded to Protect Delivery)
* Live admission portal submissions, payments, or applicant account logins.
* University ERP/Odoo integration or live merit-list scraping.
* WhatsApp Business automation or SMS gateways.
* Hostel/transport booking, campus navigation, parking, blood bank, or other unrelated utilities (future extensions only).
* Training or fine-tuning a foundation LLM from scratch; live production deployment/SaaS.

---

## 4. User Requirements
| User Role | Key Needs |
|---|---|
| **Prospective Applicant / Parent** | Ask admissions questions in English or Roman Urdu; receive accurate, source-traceable answers with dates; be warned when official sources conflict; receive an honest refusal instead of a guessed fee/date. |
| **Admissions Staff / Administrator** | Review which documents and dates are indexed; inspect flagged conflicting notices; review unanswered/abstained queries to identify missing FAQ coverage. |
| **Evaluator / Researcher** | Reproduce retrieval baselines (naive flat-chunk vs structure-aware prototype), inspect top-k chunks, and verify metrics without hidden steps. |

---

## 5. Functional Requirements (FR)

| ID | Requirement | Current Status (1 Jan 2027) |
|---|---|---|
| **FR-1** | **Document Ingestion:** Hold official NUTECH HTML pages and the Prospectus PDF as dated snapshots and clean UTF-8 extracted text with source identity. | Corpus snapshots implemented (`data/raw/`, `data/extracted/`); automated extraction is planned |
| **FR-2** | **Structure-Aware Chunking:** Build section/page chunks and row-level records for fee, date, eligibility, merit, scholarship, document and refund data while preserving table context. | Implemented prototype v1 (`run_eval.py`): 161 section/page + 40 row-level = **201** chunks |
| **FR-3** | **Query Processing & Roman Urdu Handling:** Lowercase, strip stopwords, and expand common Roman Urdu/English admissions terms (e.g., *kitni/kitne/chahiye*) before retrieval. | Implemented (v1 glossary) |
| **FR-4** | **Retrieval & Ranking:** Retrieve top-k (`k=3`) chunks using BM25 with a configurable recency prior favouring the newer Fall 2027 source. | Implemented (`run_eval.py`); BM25 only |
| **FR-5** | **Source Metadata Output:** Return document/section/page/date labels with each retrieved evidence chunk. | Implemented at retrieval level; not generated citation text |
| **FR-6** | **Evidence-Based Refusal Gate:** Check IDF-weighted query coverage and expected answer type (fee → amount; date → date); refuse when unsupported and guide the user to the Admissions Office. | Implemented as rule v1; threshold calibration and full handoff flow planned |
| **FR-7** | **Conflict Detection & Disclosure:** Automatically detect disagreeing values across document versions and display both values with effective dates and sources. | **Planned (Phase 1)**; conflicts currently found by manual audit |
| **FR-8** | **Citation-Grounded Answer Generation:** Generate concise natural-language answers strictly from retrieved chunks (zero outside knowledge), with inline citations and JSON output. | **Planned (Phase 1)** |
| **FR-9** | **Evaluation & Comparison Harness:** Run reproducible side-by-side evaluations (naive vs prototype) and export CSV/JSON metrics and charts. | Implemented (`run_eval.py`, `make_report.py`) |
| **FR-10** | **Web Query Interface:** Provide a UI where a user submits English/Roman Urdu queries and views evidence, metadata, status and refusal. | Retrieval-evaluation workbench live; full end-user QA UI planned |

---

## 6. Non-Functional Requirements (NFR)
* **NFR-1 (Accuracy & Reliability):** Target Support@3 ≥ 90% on a held-out benchmark; answerable queries should keep supporting evidence in top-3. Unanswerable queries should be refused rather than guessed.
* **NFR-2 (Traceability & Transparency):** Every returned evidence item or refusal should be traceable to source chunks and snapshot/date labels; generated answers must later be verifiable claim-by-claim.
* **NFR-3 (Performance):** Design target is interactive CPU-only retrieval (<1 second per query on a standard laptop); **latency has not yet been formally benchmarked**.
* **NFR-4 (Usability):** Interface should be understandable by high-school applicants and clearly distinguish verified evidence, conflicting notices, and refusals.
* **NFR-5 (Security & Privacy):** Use only public official documents. Do not collect applicant CNICs, phone numbers, or passwords. Future query logging must be anonymised.
* **NFR-6 (Reproducibility):** Preprocessing, evaluation scripts, datasets, prompts, model versions and document snapshots should remain version-controlled with reproducible outputs.

---

## 7. Use Cases
* **UC-1 — English Fee/Date Lookup:** Applicant asks *"What is the application processing fee under Fall 2027?"* → system retrieves the Fall 2027 fee-table evidence with source metadata. Runtime conflict disclosure with the 2025/Prospectus value is Phase 1.
* **UC-2 — Roman Urdu Query:** Applicant asks *"Admission fee kitni hai?"* → glossary expands query terms → retrieves Fall 2027 fee evidence (PKR 35,000) with metadata. Generated answer wording is Phase 1.
* **UC-3 — Unanswerable / Out-of-Scope Query:** Applicant asks *"What is the monthly hostel fee?"* → evidence gate refuses instead of guessing and displays an Admissions Office notice.
* **UC-4 — Researcher Baseline Run:** Team executes `run_eval.py` and `make_report.py` → outputs CSVs/JSON, failure table and charts comparing naive flat-chunk BM25 with the structure-aware prototype.

---

## 8. Constraints
* **No GPU / Paid API Dependency for Core Retrieval:** Core retrieval runs locally on CPU using Python standard-library code.
* **Small Preliminary Test Set:** Pilot `n=20` (18 answerable, 2 Roman Urdu, 2 unanswerable) is hand-written and tuned in-sample; results are preliminary, retrieval-only (no LLM), and must be re-evaluated on a held-out set.
* **Incomplete Row Isolation:** Not every table is split into single rows; 40 row records were hand-curated and many top-1 hits are section/page chunks. The benchmark retains conflict probes requiring both conflicting values.
* **Corpus Snapshot Dependency:** Official pages can change; answers reflect the dated snapshot (30 Dec 2026).
* **Team & Timeline:** 3 active BSCS students over the FYP period (SRS/SDS design defence on 1 Jan 2027).

---

## 9. Acceptance Criteria
| Criterion | Pilot Status (Retrieval-Only, `n=20`) | Final FYP Target (Held-Out `n=50–100`) |
|---|---|---|
| **Support@1 (Answerable)** | 16/18 (88.9%) vs naive 5/18 (27.8%) | Beat naive baseline on held-out test split |
| **Support@3 (Answerable)** | 18/18 (100.0%) vs naive 9/18 (50.0%) | ≥ 90% on held-out test split |
| **Correct Refusals (Unanswerable)** | 2/2 (100.0%) vs naive 0/2 (0.0%) | ≥ 85% true refusal rate with low false refusals |
| **Combined Retrieval/Refusal Score** | 18/20 (90.0%) vs naive 5/20 (25.0%) | Separate English vs Roman Urdu reporting |
| **Conflict Disclosure** | Manually identified only; runtime detection planned | Precision/recall on seeded and real conflicts; correct applicability where policy is defined |
| **End-to-End Citation Faithfulness** | No generated answers yet | Provisional target ≥ 95% of claims supported by cited chunks |

