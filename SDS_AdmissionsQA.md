# Software Design Specification (SDS)

**Project:** *Reliability-Aware Multilingual University Admissions Question Answering System* (short name: Admissions QA)  
**Institution:** NUTECH University, Islamabad — Department of Computer Science (BSCS, 7th Semester, Section CS-23A)  
**Version:** 1.1 (post-audit update — 1 Jan 2027; supersedes v1.0 draft)  
**Supervisor:** Ma'am Amna Ikram  
**Team Members:** Muhammad Zaheer (`F23605043`), Muhammad Moazzan (`F23605016`), Abdullah Iftikhar (`F23605042`)

---

## 1. System Architecture

Admissions QA is currently a **retrieval-and-evaluation system**. Solid stages below are implemented for the prototype; planned answer-layer components are listed separately and are not claimed as built.

```text
[9 dated NUTECH documents: 8 web pages + 159-page Prospectus 2026 PDF, snapshot 30 Dec 2026]
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│ 1. Corpus & Text Preparation                    (snapshots implemented)       │
│    • Official HTML/PDF snapshots + pre-extracted UTF-8 text in data/         │
│    • Automated HTML/PDF table extraction is planned                          │
└────────────────────────────────────┬─────────────────────────────────────────┘
                                     ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│ 2. Structure-Aware Chunking                    (run_eval.py, implemented)     │
│    • 161 heading/section/page chunks                                         │
│    • 40 hand-curated row-level records with numeric-integrity checks         │
│    • Total 201 chunks; metadata encoded in `doc`, `meta`, `section`, `page`  │
└────────────────────────────────────┬─────────────────────────────────────────┘
                                     ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│ 3. Lexical Retrieval & Query Expansion         (implemented v1)               │
│    • Lowercase, stopword removal, small Roman Urdu → English glossary        │
│    • BM25 scoring, top-3, configurable 1.20× recency weight (Fall 2027)      │
└────────────────────────────────────┬─────────────────────────────────────────┘
                                     ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│ 4. Evidence Gate                               (implemented rule v1)          │
│    • IDF-weighted coverage ≥ 0.35 + regex answer-type check                   │
│    • Pass evidence metadata or refuse with Admissions Office notice          │
└────────────────────────────────────┬─────────────────────────────────────────┘
                                     ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│ 5. Evaluation Workbench                        (implemented)                  │
│    • Side-by-side naive vs prototype chunks, scores, coverage, audit note     │
│    • 20-question pilot reports and static interactive GitHub Pages workbench  │
└──────────────────────────────────────────────────────────────────────────────┘

Planned Phase 1–2 layers (NOT implemented):
• Multilingual dense embeddings + hybrid BM25/RRF retrieval
• Automatic cross-version conflict detection and dual-source disclosure
• Evidence-constrained LLM answer generation with JSON output and inline citations
• Calibrated abstention on a development split + full office-handoff flow
• End-user QA web interface
```

---

## 2. Module Design

| Module | File / Component | Inputs → Outputs | Status |
|---|---|---|---|
| **Corpus & Extracted Text** | `data/raw/`, `data/extracted/` | 8 HTML pages + 159-page Prospectus PDF → clean UTF-8 snapshots | Snapshots implemented; automated extraction planned |
| **Structure-Aware Chunker** | `run_eval.py` | Extracted docs → 161 section/page + 40 hand-curated row chunks (201 total) | Implemented |
| **Query Normalizer & Glossary** | `run_eval.py` | Raw English/Roman Urdu query → normalised/expanded tokens | Implemented v1 |
| **BM25 Retriever + Recency Prior** | `run_eval.py` | Query tokens + chunk index → ranked top-3 chunks with scores | Implemented |
| **Evidence Gate** | `run_eval.py` | Query + retrieved chunk(s) → supported evidence or refusal | Implemented rule v1 |
| **Conflict Detector** | Planned module | Top-k chunks across document versions → conflict flag + side-by-side values | **Planned** |
| **Grounded Generator** | Planned module | Approved evidence + query → JSON `{answer, citations, conflict_flag, abstain}` | **Planned** |
| **Evaluation & Reports** | `run_eval.py`, `make_report.py` | `eval/questions.json` → JSON/CSV, failure table, charts | Implemented |
| **Workbench UI** | `src/`, `server/`, `public/`; static GitHub Pages app | Bundled evaluation JSON + corpus snapshots → interactive audit | Implemented (retrieval-evaluation view) |

---

## 3. Data Flow (Query Lifecycle)
1. User submits an English, Roman Urdu, or code-mixed admissions question.
2. Query normalisation lowercases text, removes stopwords, and applies the small Roman Urdu glossary.
3. BM25 scores all 201 indexed chunks; a configurable recency prior (1.20× on Fall 2027 chunks) is applied; top-3 chunks are selected.
4. **Evidence gate v1** verifies IDF-weighted query-term coverage against the retrieved chunk (threshold 0.35) and an expected answer type (fee → amount/currency; date → date). Failure produces a refusal and Admissions Office pointer. This is a heuristic rule, not a calibrated model.
5. **Planned Phase 1:** a conflict detector compares retrieved values across document versions and discloses both values with effective dates. The current prototype only has a recency prior and a manual conflict-audit display.
6. **Current presentation:** evidence chunks, scores, coverage, metadata and a manual audit note in the evaluation workbench. **Planned Phase 1–2:** generated answer/refusal with inline citations in an end-user UI.

---

## 4. Database / Document Index Design

The current prototype uses in-memory Python lists/dicts and file-based JSON/CSV outputs; no external database is required for reproduction. Each chunk has this actual structure:

```json
{
  "chunk_id": 12,
  "doc": "admissions_undergraduate",
  "meta": "NUTECH admissions page (Fall 2027) - Fee Structure",
  "section": "Fee Structure",
  "text": "NUTECH Admissions (Fall 2027) - Fee Structure: ... Admission Fee ... PKR 35,000 ..."
}
```

* Prospectus page chunks additionally include `"page": <int>`.
* `meta` and `doc` encode the source and date/snapshot identity; there is **no separate effective-date or is_table field** in the current v1 schema. Such explicit fields are a planned improvement for the Phase 1 conflict layer.
* Row-level chunks have `"section": "row"` and prefixed table/document context in `text`; there are 40 of them.

### Benchmark & Output Artifacts
* `eval/questions.json`: 20-question pilot with `id`, `category`, `language`, `question`, reference evidence fields, `unanswerable`, `conflict`.
* `out/eval_results.json` / `.csv`: per-question naive vs prototype retrieval results.
* `out/summary_numbers.json`: aggregated metrics; current values match `eval_results.json` (`16/18` top-1 = `14/16` non-Roman-Urdu English + `2/2` Roman Urdu; `18/18` top-3; `2/2` refusals; `5/20` vs `18/20` combined).
* `out/failure_table.md`, `fig_overall.png`, `fig_category_accuracy.png`: evaluation tables and charts.

---

## 5. Algorithms & Ranking Approach
1. **Naive baseline:** fixed 600-character flat chunks with 100-character overlap over raw extracted text; single BM25 index; no metadata/glossary/recency/abstention.
2. **Structure-aware prototype v1:** 161 heading/section/page chunks plus 40 hand-curated row-level records with numeric-integrity checks against source text. Section/page chunks preserve table context; row records isolate specific values. Some tables remain whole-section chunks (a known limitation).
3. **BM25 + recency prior:** lexical BM25 scoring with a 1.20× weight for chunks from the Fall 2027 admissions page; top-3 returned for audit.
4. **Evidence gate (rule v1):** IDF-weighted query coverage ≥ 0.35 plus regex answer-type check. **Not calibrated yet**; Phase 2 plans tuning on a development split and reporting coverage-vs-safety/refusal trade-offs.
5. **Planned hybrid upgrade (Phase 1):** multilingual dense embeddings fused with BM25 using Reciprocal Rank Fusion (RRF); compare on the held-out benchmark and per-language slice.

---

## 6. Interface Design
* **Current prototype:** command-line evaluation scripts (`run_eval.py`, `make_report.py`) plus the static GitHub Pages **Retrieval Evaluation Workbench** (`https://mzaheer1070.github.io/This-one/`). The workbench shows naive vs prototype chunks, scores, coverage/gate status and a manual conflict audit.
* **Planned end-user QA UI (Phase 1–2):** query box for English/Roman Urdu; status badge (evidence found / conflict detected / refused); generated answer with inline citations; expandable evidence drawer; office-handoff notice.

---

## 7. Technology Stack
* **Implemented core:** Python 3 standard library (`json`, `csv`, `re`, `math`, `pathlib`); `matplotlib` for charts; Node/Vite/React static evaluation workbench; Git/GitHub Pages for publishing.
* **Implemented artefact tooling:** `python-pptx` / `pptxgenjs` and `pdfkit` for deck/report generation (project tooling, not the QA runtime).
* **Planned additions (Phase 1–2):** automated PDF/HTML extraction (`pdfplumber`/PyMuPDF), `rank_bm25` or equivalent, multilingual `sentence-transformers`, FAISS/Chroma (or SQLite-backed index), constrained LLM API for evidence-only answers.
* **Correction:** extraction of the current snapshots is **not** performed by pdfplumber/PyMuPDF in the prototype code; pre-extracted `.txt` files are used.

---

## 8. Error Handling & Edge Cases
| Error / Edge Case | Current Handling / Plan |
|---|---|
| **Out-of-scope / unanswerable query** (e.g., hostel fee, bus route) | Evidence gate can refuse (coverage or answer-type failure) and display Admissions Office notice. |
| **Low-confidence / ambiguous query** | Current rule may refuse; targeted clarification dialogue is planned. |
| **Conflicting official documents** (e.g., Fall 2027 vs 2025/Prospectus) | Recency prior prefers Fall 2027 (implemented stopgap); Phase 1 will disclose both values with dates and recommend confirmation. |
| **Malformed / empty input** | Input validation should prompt for a valid admissions question (UI-level planned/required). |
| **Broken / unsupported table extraction** | Keep chunk source text and metadata for audit; automated extraction fallback/spot checks are planned. |
| **Pilot overfitting** | Pilot results are in-sample and clearly labelled; held-out dev/test split and dual annotation are required before final claims. |

---

## 9. Security & Privacy Design
* **Public data only:** corpus contains public official NUTECH web pages and Prospectus 2026 PDF — no student personal records, CNICs, or credentials.
* **Prompt-injection isolation (planned Phase 1):** retrieved document text will be treated as untrusted data separate from system instructions in the answer-layer prompt.
* **Read-only:** the system never modifies admission portals, sends external messages, or accesses private APIs.
* **Anonymised evaluation:** future real applicant questions will be collected only with admissions-office permission and stripped of personal identifiers before indexing or publication.
* **Licensing check:** confirm redistribution permission before making full official-document text publicly downloadable; otherwise release questions/answer keys/citations only.

