# Risk Register & Mitigation Plan — Admissions QA

**Project:** Reliability-Aware Multilingual University Admissions Question Answering System  
**Updated:** 1 Jan 2027 · **Owner:** 3-member BSCS FYP team (Muhammad Zaheer, Muhammad Moazzan, Abdullah Iftikhar)  
**Scope:** NUTECH undergraduate admissions documents in English and Roman Urdu; retrieval-only prototype v1 currently; planned benchmark, answer layer and ablation. Campus roadmap/office directory, payment/login, ERP and WhatsApp integrations are out of scope.

---

## 1. Current-State Assumptions
- Corpus is 9 public official documents — 8 web pages + 159-page Prospectus 2026 — snapshot 30 Dec 2026.
- Prototype v1 is BM25-only with a small Roman Urdu glossary, 1.20× Fall 2027 recency prior and rule-based evidence gate (coverage ≥ 0.35 + answer-type check).
- No LLM generation, generated citations, runtime conflict detection, calibrated thresholds or end-user QA UI exists yet; all are labelled planned.
- Pilot is 20 hand-written questions, tuned in-sample; results are preliminary and optimistic.

---

## 2. Risk Register

| ID | Risk | Likelihood | Impact | Mitigation / Status |
|---|---|---|---|---|
| R-01 | Official pages change or become unavailable | Medium | High | Date-stamp snapshots (30 Dec 2026); version-corpus references; re-scrape and record changes before final evaluation. |
| R-02 | Conflicting official values mislead users | High | High | Manual audit documented; recency prior is a stopgap only. Phase 1 must detect/disclose both values with source dates and route ambiguous authority to Admissions Office. |
| R-03 | Fixed-size chunking breaks tables | Already observed in baseline | High | Structure-aware prototype uses 161 section/page chunks + 40 hand-curated row records with numeric-integrity checks. |
| R-04 | "Table-aware" claim overstates row isolation | Medium | High | Report exact composition (161+40); note most top-1 hits are section/page chunks; plan row-level and table-serialization ablations. |
| R-05 | Roman Urdu spelling/code-mixing misses lexical retrieval | High | High | Small glossary v1; larger Roman Urdu subset and comparison of normalisation, cross-lingual rewriting and multilingual dense retrieval planned. |
| R-06 | Pilot overfitting / in-sample tuning | High (already true) | High | Report pilot as optimistic and retrieval-only; create dev/test split; never tune on held-out test; lock evaluation script and seeds. |
| R-07 | Small samples and unstable subgroup claims | High | High | n=20 pilot with only 2 Roman Urdu and 2 unanswerable; expand to 50–100 verified questions, dual annotation, adjudication and confidence intervals. |
| R-08 | Retrieval hit confused with correct answer | Medium | High | Separate evidence Support@k from end-to-end answer/citation metrics; do not report 18/20 as accuracy; plan deterministic numeric checks. |
| R-09 | Unsupported answers / hallucination | High when LLM added | High | Current rule-based refusal gate; planned answer layer must use evidence-only prompt, citations, abstain flag and human handoff. |
| R-10 | Rule-based gate mistaken for calibrated abstention | Medium | Medium | Label current gate "v1 heuristic"; calibrate thresholds on dev split and report coverage-vs-safety and false-refusal trade-offs. |
| R-11 | Name/spelling and document-version inconsistencies across artefacts | Medium | Medium | Confirmed names: Muhammad Zaheer F23605043, Muhammad Moazzan F23605016, Abdullah Iftikhar F23605042. Keep SRS/SDS/deck/scripts synchronised from this folder. |
| R-12 | Automatic extraction errors if added later | Medium | High | Current prototype uses pre-extracted UTF-8 snapshots; planned pdfplumber/PyMuPDF extraction needs numeric spot checks, layout comparison and manual audit. |
| R-13 | Evaluation summary disagrees with per-question log | Low after reconciliation | High | Single source `out/eval_results.json`; `summary_numbers.json` matches it. Keep the metric definitions (Support@1 by language vs total) explicit. |
| R-14 | Scope creep (campus, ERP, WhatsApp, UI polish) | High for student projects | High | Freeze MVP to admissions QA; defer campus roadmap/office directory and integrations; prioritise benchmark and evaluation. |
| R-15 | Privacy / licensing / prompt injection | Medium | High | Public documents only; no applicant PII; verify redistribution permission; planned LLM must isolate retrieved text as untrusted data; read-only system. |
| R-16 | Timeline slip across benchmark, hybrid, conflict layer, answers, UI | High | High | Start with 40–50 query benchmark v1, then expand; mark all later phases proposed pending supervisor approval; cut extras (campus, polish) first. |
| R-17 | Hardware/network failure during defence demo | Medium | Medium | Use static GitHub Pages workbench; keep `defence_output/demo_backup/Prototype_Demo_Backup.pdf` offline; no live tuning during demo. |
| R-18 | Literature overclaim | Medium | High | Keep "to our knowledge, our review found no public benchmark…"; metadata/abstract verification only for paywalled works; never quote unread full-text metrics. |

---

## 3. De-Scope Order (if time slips)
1. Campus roadmap/office directory and any non-admissions modules.
2. Full end-user UI polish (keep evaluation workbench and a minimal answer demo).
3. Advanced LLM features beyond a simple evidence-constrained answer layer.
4. Hybrid dense retrieval may be evaluated as an ablation rather than deployed if schedule is tight.

**Must not cut:** held-out benchmark, dual annotation/adjudication, honest status labels, conflict-audit evidence, reproducible evaluation, and the retrieval baseline.

---

## 4. Fallback Plan
- If 50–100 real questions cannot be collected in time: use verified publicly sourced questions plus team-written questions, clearly state provenance and sampling limitations.
- If LLM API is unavailable: demonstrate retrieval + citations/metadata + refusal, and label answer generation as not evaluated.
- If official-document redistribution permission is unclear: publish questions, gold answers, citations and reproducible scripts; keep full snapshots internal or link to official sources.
- If a demo query fails: explain retrieval evidence and limitation; use offline screenshots; do not improvise results.

