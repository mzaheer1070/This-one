# Admissions QA — Canonical FYP Roadmap

**Project:** *Table-Aware, Citation-Grounded Question Answering with Calibrated Abstention for English and Roman Urdu Administrative Documents*  
**Institution:** National University of Technology (NUTECH), Islamabad — Department of Computer Science (`BSCS, CS-23A`)  
**Official Supervisor:** Ma'am Amna Ikram  
**Team:** Muhammad Zaheer (`F23605043`), Muhammad Moazzan (`F23605016`), Abdullah Iftikhar (`F23605042`)  
**Scope:** NUTECH Admissions, BSCS FYP  
**Status:** Locked canonical roadmap (1 Jan 2027, post-Design Defence)

The roadmap has two views:
- **Versions (`v0`–`v3.0`):** Software and research development tags.
- **Stages (`0`–`6`):** Practical execution order.

---

## 1. Complete Version Roadmap

| Version | Name | Status |
|---|---|---|
| **v0** | Naive flat-chunk BM25 baseline | Frozen |
| **v1** | Structure-aware retrieval prototype | Frozen |
| **v1.5** | Full-stack application + optional Groq answer layer | Stabilisation |
| **v2.0** | Benchmark + held-out baseline evaluation | **Next milestone** |
| **v2.1** | Automated document and table extraction | Planned |
| **v2.2** | Hybrid retrieval + Roman Urdu improvements | Planned |
| **v2.3** | Automatic document-version conflict detection | Planned |
| **v2.4** | Grounded answer generation + calibrated abstention | Planned |
| **v2.5** | Final UI, deployment, evaluation, thesis and demo | Planned |
| **v3.0** | Multi-university platform | Post-FYP |

---

## 2. Detailed Version Specifications

### v0 — Naive baseline *(Completed · Frozen)*
- 481 flat 600-character text chunks (100-character overlap).
- BM25 retrieval only.
- No metadata, glossary, recency weighting, or refusal mechanism.
- Pilot result: **5/20 (25.0%)** (Top-1: `5/18`, Top-3: `9/18`, Refusals: `0/2`).
- **Rule:** Preserve this version permanently as the original reference baseline.

### v1 — Structure-aware retrieval prototype *(Completed · Frozen)*
- 9 official NUTECH documents (snapshot 30 Dec 2026: 8 web pages + 159-page Prospectus 2026 PDF).
- 201 chunks:
  - 161 heading/section/page chunks.
  - 40 hand-curated table-row records.
- BM25 top-3 retrieval.
- Roman Urdu glossary (v1).
- `1.20×` Fall 2027 recency prior.
- IDF-weighted query coverage threshold `≥ 0.35`.
- Rule-based answer-type gate (fee → amount, date → date).
- Manual document-conflict audit.
- Reproducible Python scripts (`run_eval.py`, `make_report.py`) and static retrieval evaluation workbench.

**Pilot results (in-sample, retrieval-only):**

| Metric | Result |
|---|---|
| Overall | `18/20` (90.0%) |
| Support@1 | `16/18` (88.9%: `14/16` EN + `2/2` RU) |
| Support@3 | `18/18` (100.0%) |
| Correct refusals | `2/2` (100.0%) |

> **Important:** These are small, hand-written pilot retrieval/refusal results — **not** generated-answer accuracy and **not** a held-out benchmark.

**Not included:** LLM generation, dense retrieval, runtime conflict detection, or calibrated abstention.

### v1.5 — Full-stack answer demo *(Implemented · Needs stabilisation)*
- Redesigned mobile-friendly application interface (`Ask`, `Pilot results`, `Sources`).
- Express backend (`server.ts`, `server/answer.ts`).
- Optional Groq-powered answer generation (`openai/gpt-oss-120b`).
- Retrieval evidence gate refuses before calling Groq when evidence is insufficient.
- Clickable inline evidence citations (`[1][2][3]`).
- Number warnings for unsupported values (currently 2+ digits).
- Manually audited conflict notes supplied to the answer layer.

**Remaining work:**
1. Revoke/rotate the exposed Groq API key.
2. Purge `.env` from public Git history.
3. Verify `.env` is ignored and `.env.example` contains placeholders only.
4. Deploy the backend securely (e.g., Render) with environment secrets.
5. Update SRS/SDS and presentation documentation to note the optional LLM layer accurately.

**Evaluation status:** LLM answer correctness and citation faithfulness have **not yet been evaluated**.

### v2.0 — Benchmark and held-out baseline *(Next mandatory milestone)*
Build a verified benchmark of **50–100 questions** including:
- English questions.
- Roman Urdu questions and spelling variants (**≥ 25%**).
- Unanswerable questions.
- Conflicting-document questions.
- Multi-row table questions.

**Per-question schema:** question text & language, gold answer or expected refusal, gold supporting document & evidence location, source provenance & document date, answerability label, conflict label.

**Evaluation procedure:**
1. Two annotators independently label the questions.
2. Adjudicate disagreements.
3. Calculate inter-annotator agreement.
4. Separate development and held-out test sets.
5. **Freeze the test set before any tuning.**
6. Run the existing `v1` pipeline unchanged on the held-out test set.

**Metrics:** Support@1, Support@3, English vs. Roman Urdu separate, refusal precision & recall, false-answer rate, and per-question error analysis.

**Done when:** Benchmark, annotation records, frozen split, and unchanged `v1` baseline report are complete.

### v2.1 — Automated extraction
- Automate HTML and PDF document extraction (`pdfplumber` / PyMuPDF).
- Build automated table-row extraction.
- Add explicit chunk metadata: `effective_date`, `doc_type`, `is_table`, document and section/page identifiers.
- Preserve document snapshots and provenance.
- Validate extracted numeric values.
- **Validation rule:** Preserve the existing **40 curated table rows** as gold validation records; verify the automated parser reproduces them accurately.
- **Experiment:** Flat vs. structure-aware vs. table-aware chunking on the frozen test set.

### v2.2 — Hybrid retrieval and Roman Urdu
- Combine BM25 with multilingual dense embeddings via **Reciprocal Rank Fusion (RRF)**.
- Improve Roman Urdu normalization and test spelling normalization + cross-lingual query rewriting.
- **Compare:** BM25 alone, dense alone, hybrid (RRF), and Roman Urdu normalization variants.
- **Done when:** Ablation results are reported on the frozen `v2.0` test benchmark (report honestly if BM25 wins on any slice).

### v2.3 — Automatic conflict detection
- Detect disagreements between dated official documents involving: fees, admission dates, percentages, required document copies, and eligibility criteria.
- Display both values, effective dates, and both source citations — never silently picking the newest value without an explicit authority policy.
- **Evaluation:** Conflict detection precision and recall on real NUTECH conflicts and seeded test conflicts.

### v2.4 — Grounded answers and calibrated abstention
- Generate answers strictly from retrieved evidence using structured output (`answer`, `citations`, `conflict_flag`, `abstain`).
- Validate every citation and check exact numeric values against supporting evidence.
- **Critical numeric-integrity fix:** Extend the number checker beyond 2+ digits to include **single-digit and unit checks** (e.g., catching `3` vs. `4` attested copies).
- Calibrate refusal thresholds using the **development set only** (coverage-vs.-safety trade-off curve).
- Add Admissions Office handoff (`https://nutech.edu.pk/contact-us/`, `admission@nutech.edu.pk`, `051-5463983 Ext 129`, draft-only `mailto:`).
- **Metrics:** Answer correctness, citation faithfulness (**≥ 95% target, measured rather than assumed**), false-answer rate, false-refusal rate, and conflict-detail accuracy.

### v2.5 — Final application and research delivery
- Final mobile-friendly UI (query input, answer card, evidence panel, conflict warnings, office handoff).
- Secure backend deployment with environment secrets only.
- Full ablation table, error analysis, latency & API-cost reporting.
- Reproducible GitHub repository, final thesis, and working live demo.

### v3.0 — Multi-university platform *(Post-FYP only)*
- Additional universities & institution-specific document collections (configurable profiles).
- Urdu Nastaliq script and voice-based queries.
- WhatsApp/SMS integration.
- ERP and admissions portal integration.
- SaaS/cloud deployment.

---

## 3. Execution Stages — Planning View

| Stage | Version | Main Deliverable |
|---|---|---|
| **0** | `v1` / `v1.5` | Foundation frozen, defence documentation and demo stabilised |
| **1** | `v2.0` | Benchmark, frozen test split, and unchanged `v1` baseline |
| **2** | `v2.1` + `v2.2` | Automated extraction and hybrid retrieval experiments |
| **3** | `v2.3` | Automatic conflict detection |
| **4** | `v2.4` | Grounded answers and calibrated refusal |
| **5** | `v2.5` | Final interface, secure deployment, and usability testing |
| **6** | `v2.5-final` | Full evaluation, thesis submission, and final defence |
| **Future** | `v3.0` | Multi-university expansion |

---

## 4. Research Rules

1. **Freeze `v0` and `v1`.** Never modify their historical reference results.
2. **Freeze the `v2.0` test set.** All `v2.x` versions evaluate against the same held-out questions.
3. **Tune only on development data.** Never use test results to pick thresholds, prompts, or retrieval weights.
4. **Keep ablations reproducible.** Record code commit/tag, dataset version, configuration, and metrics.
5. **Report negative results honestly.** Newer does not automatically mean better.
6. **Separate retrieval from answer generation.** Never present `Support@k` as generated-answer accuracy.
7. **Keep NUTECH as the core case study.** Multi-university expansion stays post-FYP unless supervisor approves a scope change.

---

## 5. Immediate Action Plan

### Priority 1 — Security
- [ ] Revoke exposed Groq key and generate a replacement.
- [ ] Purge `.env` from public Git history.
- [ ] Verify `.env` is ignored and `.env.example` contains placeholders only.

### Priority 2 — Documentation
- [ ] Update SRS/SDS to describe `v1.5` accurately.
- [ ] State clearly that the optional Groq answer layer is implemented but **not yet evaluated**.

### Priority 3 — `v2.0` Research
- [ ] Create 50–100 benchmark questions.
- [ ] Prepare gold evidence and annotation guidelines.
- [ ] Complete two independent annotations.
- [ ] Adjudicate disagreements, compute agreement, and freeze the test split.
- [ ] Run unchanged `v1` on the held-out benchmark.

---

## 6. Central Research Question

> *Do structure-aware retrieval, multilingual handling, document-version awareness, and calibrated abstention measurably improve the reliability of university admissions question answering?*

The single most important milestone is **`v2.0`** — it establishes the held-out evidence against which every later improvement is judged.
