# Admissions QA — Design Defence Package (SRS & SDS)

**Project:** *Reliability-Aware Multilingual University Admissions Question Answering System*  
**Short name:** Admissions QA  
**Institution:** NUTECH University, Islamabad — Department of Computer Science (BSCS, 7th Semester, Section CS-23A)  
**Supervisor:** Ma'am Amna Ikram  
**Team:** Muhammad Zaheer (`F23605043`) — data, corpus versioning, chunking; Muhammad Moazzan (`F23605016`) — retrieval, Roman Urdu expansion, evaluation; Abdullah Iftikhar (`F23605042`) — evidence gate, answer layer, UI and demo.

**Primary artefacts:** `defence_output/AdmissionsQA_FYP_Design_Defence.pptx` / `.pdf`; offline demo fallback `defence_output/demo_backup/Prototype_Demo_Backup.pdf`; live workbench https://mzaheer1070.github.io/This-one/

---

## 1. Current State — What Is Built and What Is Not

### Corpus and prototype
- **Corpus:** 9 official NUTECH documents = 8 web pages + 159-page Prospectus 2026 PDF, snapshot **30 Dec 2026**.
- **Retrieval:** **BM25 only** — no dense embeddings, no LLM. Top-3 chunks returned.
- **Recency prior:** 1.20× BM25 weight for chunks from the Fall 2027 admissions page.
- **Roman Urdu:** lowercase/stopword filtering + small domain expansion glossary (v1).
- **Evidence gate:** IDF-weighted query-term coverage threshold **0.35** plus regex answer-type check (fee needs an amount; date needs a date). This is a **rule-based heuristic**, not calibrated abstention.
- **Workbench:** static Vite/React app showing naive vs prototype retrieval side by side, scores, coverage/gate status, raw chunks, and a **manual** conflict-audit table.

### Correct chunk composition (state precisely)
**201 clean chunks = 161 heading/section/page chunks + 40 hand-curated row-level records.**
- Row records: 18 admissions, 6 fee-structure, 11 Prospectus fee/refund, 5 refund-policy. They include numeric-integrity checks against the source text.
- Most prototype top-1 hits are **section or page chunks**, not row chunks: F1–F4, D3, M1, S1, R1, R2, P1, RU1, RU2, U1 and U2. Literal row chunks are top-1 for D1, D2, E1, E2, M2 and DOC1.
- Therefore say **"structure-aware chunking: section/page chunks plus hand-curated row records"** — never "201 single-row table chunks".

### Planned, NOT implemented
- Automated HTML/PDF extraction (current prototype reads pre-extracted UTF-8 `.txt` files).
- Multilingual dense embeddings + hybrid BM25/RRF.
- Automatic cross-version conflict detection/disclosure.
- LLM answer generation with inline citations.
- Calibrated abstention thresholds; full office-handoff flow.
- Full end-user QA web interface.

### Preliminary pilot (retrieval-only, no LLM)
| Metric | Naive flat-chunk BM25 | Structure-aware prototype v1 |
|---|---:|---:|
| Evidence in top-1 chunk (n=18 answerable) | 5/18 | **16/18** |
| Evidence in top-3 chunks (n=18 answerable) | 9/18 | **18/18** |
| Correct refusals (n=2 unanswerable) | 0/2 | **2/2** |
| Combined supported/refused correctly (n=20) | 5/20 | **18/20** |

- Pilot composition: 20 hand-written questions — 16 English answerable, 2 Roman Urdu answerable, 2 unanswerable traps.
- Rank-1 misses: **E2** and **DOC1**, both recovered in top-3. DOC1 requires both conflict values ("three" and "four attested"); the top-1 admissions chunk supplies only "three".
- **16/18 = 14/16 non-Roman-Urdu English + 2/2 Roman Urdu.** Keep this definition separate from top-3 and combined scores.
- **18/20 is not answer accuracy.** It is top-1 evidence support plus correct refusal, on an in-sample, hand-written pilot; prototype stopwords, glossary, recency weight and gate threshold were tuned while viewing this same set. It is optimistic and not a generalisation claim.

### Manual NUTECH source conflicts (snapshot 30 Dec 2026)
| Item | Fall 2027 admissions page | Fee page 2025 / Prospectus 2026 |
|---|---:|---:|
| Application processing fee | PKR 5,000 | PKR 3,000 |
| Admission fee (one-time) | PKR 35,000 | PKR 30,000 |
| Security deposit | PKR 20,000 | PKR 10,000 / PKR 25,000 |
| Semester fee, other UG | PKR 160,000 | PKR 148,600 |
| Misc. charges | PKR 7,500 | PKR 7,500 (matches) |
| Attested photocopies | Three | Four (Prospectus p.63) |
| Engineering eligibility | SSC 50% + HSSC 60% | SSC 60% + HSSC 60% (Prospectus p.62, p.64) |

Six conflicting items; misc. charges and BET Civil semester fee (PKR 92,500) agree. Conflicts were found manually; runtime detection is planned.

---

## 2. Ten-Minute Defence Script (12 slides + 80-second demo)

| Slide | Time | Content |
|---|---|---|
| 1 | 0:00–0:25 | Title, team, supervisor |
| 2 | 0:25–0:40 | Roadmap |
| 3 | 0:40–1:30 | Problem and real NUTECH conflicts |
| 4 | 1:30–2:10 | Aim, completed objectives vs future targets |
| 5 | 2:10–3:10 | Related work and qualified gap |
| 6 | 3:10–4:10 | Solution features with status badges |
| 7 | 4:10–5:50 | SDS architecture and workflow |
| 8 | 5:50–6:25 | Scope, boundaries, feasibility |
| 9 | 6:25–7:15 | Methodology and preliminary pilot |
| 10 | 7:15–7:35 | Roadmap after pilot |
| 11 | 7:35–8:05 | Resources, risks, team roles, deliverables |
| 12 | 8:05–9:25 | Live retrieval demo (80s) |
| 12 | 9:25–10:00 | Close and transition to Q&A |

**Opening:**
> "Respected panel, today we present our BSCS FYP Design Defence: Admissions QA — a Reliability-Aware Multilingual University Admissions Question Answering System. Our team is Muhammad Zaheer, Muhammad Moazzan and Abdullah Iftikhar, supervised by Ma'am Amna Ikram."

**One-breath pipeline:**
> "Ingest 9 dated NUTECH documents → extract text → 161 section/page chunks plus 40 hand-curated row records → BM25 index with Roman Urdu glossary and 1.20× Fall 2027 recency prior → top-3 → IDF coverage gate (0.35) plus answer-type regex check → pass evidence with metadata to the audit workbench or refuse with an Admissions Office notice. Dense/RRF hybrid, automatic conflict detection, LLM answers, citations and full UI are planned."

**Three safety sentences:**
- "That module is planned for Phase 1–2 and is marked accordingly."
- "Our pilot is preliminary, retrieval-only and in-sample; 18/20 is top-1 evidence support plus refusals, not generated-answer accuracy. A held-out 50–100 query benchmark is next."
- "We don't claim to invent RAG or chunking; our gap is the joint evaluation of tables, Roman Urdu, version conflicts and evidence-based refusal on Pakistani admissions documents."

**Never say:** "100% conflict detection", "we detect conflicts at runtime", "calibrated" for the current v1 gate, "201 row chunks", "we use pdfplumber now", or "18/20 accuracy".

---

## 3. Likely Panel Questions

1. **Is this just another admissions chatbot/RAG project?**  
   No. Admissions RAG exists; we frame the work as an information-retrieval and reliability study across four failure modes, with a benchmark and ablation as the contribution.

2. **What exactly is novel?**  
   To our knowledge, no public reproducible evaluation jointly covers table-heavy English/Roman Urdu admissions documents, version-conflict disclosure, and evidence-based refusal on Pakistani university sources. Can Tho 2026 is closest on table chunking but is Vietnamese-only and does not evaluate conflict/refusal.

3. **Why BM25 now instead of embeddings?**  
   BM25 is deterministic, local, CPU-only and strong on exact codes/numbers (`NUET-1`, `PKR 35,000`, `160,000`); it is a transparent baseline. Dense/RRF hybrid is planned, but we need a labelled development split first to evaluate any gain.

4. **What exactly are the 201 chunks?**  
   161 section/page chunks + 40 hand-curated row-level records. Section chunks preserve table headers/context; row records isolate values. Most top-1 hits are section/page chunks, so evidence-in-chunk is a lenient metric and we must test component effects in an ablation.

5. **How does Roman Urdu expansion work?**  
   A small domain glossary maps terms like `kitni` → fee/charges and `kitne`/`chahiye` → eligibility/marks/criteria, after stopword filtering. Only two Roman Urdu pilot questions exist; formal comparison of spelling normalisation, cross-lingual rewriting and multilingual dense retrieval is future work.

6. **What is "Support@1" and why is 18/20 not accuracy?**  
   Support@k counts an answerable question as supported if the reference evidence values appear somewhere in the top-k chunk(s). It does not test answer fluency, numeric reasoning, or citation formatting. 18/20 additionally includes 2 correct refusals on unanswerable traps.

7. **Why is the pilot not generalisable?**  
   n=20 hand-written questions; only 2 Roman Urdu and 2 unanswerable; no held-out split; glossary/threshold/recency weight tuned in-sample. It is a feasibility signal only.

8. **What is the current refusal rule?**  
   IDF-weighted query coverage threshold 0.35 plus regex answer-type check. If either fails, the workbench marks refusal and points to Admissions Office. It is heuristic, not calibrated; calibration and coverage-vs-safety curves are planned on a development split.

9. **How do you handle conflicting official values today?**  
   We discovered them in a manual audit; the workbench displays that audit. The prototype merely has a recency prior preferring Fall 2027. Automatic detection and disclosure of both values with dates is Phase 1. A recency prior is a stopgap, not an authority policy; final resolution must be agreed with the admissions office.

10. **Can you answer multi-row calculations?**  
    Current v1 only retrieves evidence; no generation or arithmetic. The pilot checks whether required evidence is present (e.g., F3 fee rows, M2 merit weights). Deterministic calculation and end-to-end numeric accuracy are future evaluations.

11. **How was the 16/18 vs 14/18 discrepancy checked?**  
    From `out/eval_results.json`: 14/16 is non-Roman-Urdu English top-1; 2/2 is Roman Urdu top-1; sum = 16/18 total answerable top-1. This was a metric-label mismatch in an earlier note, not conflicting data.

12. **How does Can Tho 2026 differ?**  
    Tran et al. use parent–child chunking plus hybrid search for fee/quota tables in Vietnamese admissions. We cite it as closest table work; our proposed setting is English/Roman Urdu, conflicting official versions, and evidence-based refusal evaluation. We do not claim table-aware chunking as new.

13. **What is the research gap wording?**  
    "To our knowledge, our review found no public benchmark that jointly evaluates these four reliability challenges on Pakistani university admissions documents in English/Roman Urdu." Metadata/abstract check only for paywalled papers; do not quote unread full-text metrics.

14. **What about names/data/copyright?**  
    Team spellings per SRS: Muhammad Zaheer, Muhammad Moazzan, Abdullah Iftikhar. Public docs only; no applicant PII. Confirm redistribution permission before publishing full official texts; otherwise release questions/answer keys/citations.

15. **What will be done by final defence?**  
    Verified held-out benchmark (50–100, dual annotated), dense/RRF hybrid and comparison, conflict detection/disclosure, evidence-constrained answer layer with citations, calibrated gate + office handoff, end-user UI, ablation/error analysis, thesis and demo. All are proposed and subject to supervisor approval.

---

## 4. Demo Guide (80 Seconds)

**Before demo:** open https://mzaheer1070.github.io/This-one/ at 100% zoom. Do not move sliders; keep coverage 0.35 and Fall 2027 weight 1.20×. Offline fallback: `defence_output/demo_backup/Prototype_Demo_Backup.pdf`.

1. **Orientation (10s):** point to chips **9 docs, 481 naive chunks, 201 table-aware chunks** and amber banner "Preliminary retrieval-only evaluation (no LLM generation)". Say: *"This is an evaluation workbench, not the final answer generator."*
2. **English fee query:** click preset `What is the application processing fee for undergraduate admission under the Fall 2027 schedule?`  
   Naive returns a navigation/boilerplate chunk. Prototype returns the **Fall 2027 Fee Structure section chunk** containing PKR 5,000 (whole fee table, not a single row). Say "table-preserving section chunk".
3. **Roman Urdu:** click `Admission fee kitni hai?`  
   Naive returns the refund-policy page; prototype returns Fall 2027 fee structure containing Admission Fee PKR 35,000. Expanded tokens and coverage 0.662 shown. Audit note shows 2025/Prospectus values 3,000 / 30,000 / 148,600.
4. **Conflict audit:** point to **Corpus Audit Note** (or click Source Conflicts & Corpus). Say it is a **manual audit from 30 Dec 2026**; runtime disclosure is planned, not implemented.
5. **Unanswerable:** click `What is the monthly hostel fee at NUTECH?`  
   Naive returns a fee-structure chunk (false answer). Prototype shows **Abstained (Refuse)**: coverage 0.376, answer-type FAIL because the Prospectus accommodation chunk lacks an amount. Say "rule v1; UI says Calibrated Refusal, but calibration is future work."

**Reproduce Python evaluation from project root:**
```powershell
python run_eval.py
python make_report.py
```
Outputs update `out/` (JSON, CSV, failure table, charts). Live workbench source is in `src/`, `server/`, `public/`, `scripts/`.

---

## 5. Final Checklist

- [ ] Present from `defence_output/AdmissionsQA_FYP_Design_Defence.pdf` (or PPTX); do not open old title-defence decks.
- [ ] Names/roll numbers: Muhammad Zaheer F23605043; Muhammad Moazzan F23605016; Abdullah Iftikhar F23605042. Supervisor: Ma'am Amna Ikram.
- [ ] Title exact: *Reliability-Aware Multilingual University Admissions Question Answering System*.
- [ ] State pilot caveat before numbers: preliminary, retrieval-only, hand-written n=20, tuned in-sample.
- [ ] Use exact chunk wording: 161 section/page + 40 row records, not 201 row chunks.
- [ ] Say BM25-only; say no LLM/citations/runtime conflicts/full UI yet.
- [ ] Trial the four demo clicks; keep offline backup PDF ready.
- [ ] Rehearse once with timer; target 9:30–9:50, never over 10:00.
- [ ] After defence: write down every panel question/decision; lock title/scope in SRS/SDS; start benchmark v1 before adding features.

