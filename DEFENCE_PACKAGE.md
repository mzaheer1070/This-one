# Admissions QA — Complete FYP Design Defence Package (SRS & SDS)

**Project:** *Admissions QA — Table-Aware, Citation-Grounded Question Answering with Calibrated Abstention for English and Roman Urdu Administrative Documents*  
**Institution:** National University of Technology (NUTECH), Islamabad — Department of Computer Science (`BSCS, CS-23A`)  
**Official Supervisor:** Ma'am Amna Ikram  
**Current Team Members (per `SRS_AdmissionsQA.md` v1.0):**
- **Muhamad Zaheer** — `F23605043`
- **Muhammad Mozzan** — `F23605016`
- **Abdullah Iftikhar** — `F23605042`

> **Generated Files:**
> - `defence_output/AdmissionsQA_FYP_Design_Defence.pptx` — **Editable 12-slide PowerPoint** (16:9 widescreen, native shapes/tables/text, embedded speaker notes on every slide).
> - `defence_output/AdmissionsQA_FYP_Design_Defence.pdf` — **Matching 12-page vector PDF** (generated directly from the same layout script via `pdfkit`, since LibreOffice is not installed in this container).
> - `DEFENCE_PACKAGE.md` — This speaking script, 18 panel Q&As, verified demo guide, audit report, and checklist.

---

## 1. Pre-Defence Consistency & Data Audit

### A. Discrepancy Reconciled: `16/18` vs `14/18` Top-1 Evidence
Verified directly against `out/eval_results.json`, `out/summary_numbers.json`, and our live TypeScript re-run:
- **Total answerable (`n = 18`):** **16/18 (88.9%)** evidence in top-1 chunk (`18/18` in top-3).
- **English non-Roman-Urdu (`n = 16`):** **14/16 (87.5%)** evidence in top-1 chunk.
- **Roman Urdu (`n = 2`):** **2/2 (100.0%)** evidence in top-1 chunk.
- **`14 + 2 = 16`.** There is **no contradiction** in the data — earlier notes confused `answerable_non_ru_supported_at_1 = 14` with total `supported_at_1 = 16`. Missed at rank-1 in Prototype v1: `E2` and `DOC1` (both retrieved within top-3).

### B. Real NUTECH Source Conflicts Verified in `data/extracted/` (Snapshot: 30 Dec 2026)
| Item | Fall 2027 Web Page (`admissions_undergraduate.txt`) | Fee Page 2025 (`fee_structure.txt`) | Prospectus 2026 (`prospectus_2026.txt`) |
|---|---|---|---|
| Application processing fee | **PKR 5,000** (line 289) | PKR 3,000 (line 108) | PKR 3,000 (line 2508, PDF p.67) |
| Admission fee (one-time) | **PKR 35,000** (line 293) | PKR 30,000 (line 111) | PKR 30,000 (line 2509, PDF p.67) |
| Semester fee (other UG) | **PKR 160,000** (line 309) | PKR 148,600 (line 123) | PKR 148,600 (line 2513, PDF p.67) |
| Security deposit (refundable) | **PKR 20,000** | PKR 10,000 | PKR 25,000 (line 2510, PDF p.67) |
| Attested photocopies | **Three** copies (line 274) | Not listed | **Four** copies each (lines 2355–2356, PDF p.63) |
| Engineering eligibility | **SSC 50% + HSSC 60%** (lines 228–230) | Not listed | **SSC 60% + HSSC 60%** (lines 2285–2289, 2373–2377) |

*(Consistent across all sources: Misc. charges PKR 7,500; BET Civil semester fee PKR 92,500.)*

### C. Items Flagged for Team Confirmation Before Presenting
1. **Member name spellings** across project files:
   - `Muhamad Zaheer` (`SRS_AdmissionsQA.md`, `SDS_AdmissionsQA.md`) vs `Mohamad Zaheer` (`Defence_Cheatsheet.md`, `prepare_defence_final.py`) — **verify against NUTECH registration card**.
   - `Muhammad Mozzan` (`SRS_AdmissionsQA.md`, `SDS_AdmissionsQA.md`) vs `Muhammad Mozan` (`Defence_Cheatsheet.md`, `prepare_defence_final.py`) vs `Muhammad Moazzan` (`AdmissionsQA_Research_Gap_and_Plan.md`) — **verify against NUTECH registration card**.
2. **Former member & advisor check:**
   - **Shoaib Khan** is excluded from current team members.
   - **Ma'am Amna Ikram** is listed as Official Supervisor. **Ma'am Kainat Zafar** is NOT listed as supervisor.
3. **Minor outdated note in `SDS_AdmissionsQA.md` (Section 4, line 104):** Still refers to the `16 vs 14` discrepancy as an open Phase 0 task — it is now verified as `14/16 English + 2/2 Roman Urdu = 16/18 total`.

---

## 2. Ten-Minute Speaking Script (Total: Exactly 10:00 Including 80s Live Demo)

| Slide | Section | Time Window | Duration |
|---|---|---|---|
| Slide 1 | Title & Team | `0:00 – 0:25` | 25s |
| Slide 2 | Roadmap | `0:25 – 0:40` | 15s |
| Slide 3 | Problem Statement & Real Conflicts | `0:40 – 1:30` | 50s |
| Slide 4 | Aim & Specific Objectives | `1:30 – 2:10` | 40s |
| Slide 5 | Existing Solutions & Research Gap | `2:10 – 3:10` | 60s |
| Slide 6 | Proposed Solution & Status | `3:10 – 4:10` | 60s |
| Slide 7 | SDS Architecture & Workflow | `4:10 – 5:50` | 100s |
| Slide 8 | Scope, Boundaries & Feasibility | `5:50 – 6:25` | 35s |
| Slide 9 | Methodology & Pilot Evaluation | `6:25 – 7:15` | 50s |
| Slide 10 | Timeline & Milestones | `7:15 – 7:35` | 20s |
| Slide 11 | Resources, Risks, Team & Deliverables | `7:35 – 8:05` | 30s |
| Slide 12 | **Live Prototype Demo** | `8:05 – 9:25` | **80s** |
| Slide 12 | Closing & Transition to Q&A | `9:25 – 10:00` | 35s |

### Spoken Script

- **Slide 1 (`0:00–0:25`, 25s):** "Assalam-o-Alaikum respected panel members. Today we present our BSCS Final Year Project Design Defence — SRS and SDS — titled *Admissions QA: Table-Aware, Citation-Grounded Question Answering with Calibrated Abstention for English and Roman Urdu Administrative Documents*. Our team is Muhamad Zaheer, Muhammad Mozzan, and Abdullah Iftikhar, supervised by Ma'am Amna Ikram."
- **Slide 2 (`0:25–0:40`, 15s):** "Over the next ten minutes we will cover the problem with real NUTECH source conflicts, our objectives, verified related work and research gap, the proposed system with honest implementation status, our SDS architecture, scope, methodology with pilot results, timeline, risks, team roles, and an 80-second live retrieval demo."
- **Slide 3 (`0:40–1:30`, 50s):** "We are not building a generic university chatbot. We study four reliability failures in official administrative documents. First, key numbers sit inside multi-row tables across 8 web pages and a 159-page prospectus, and flat chunking splits them apart. Second, applicants ask in English and Roman Urdu with informal spellings. Third, official NUTECH sources genuinely disagree across dates: on 30 December 2026, the Fall 2027 web page listed application fee as 5,000, admission fee as 35,000, and semester fee as 160,000 — while the 2025 fee page and Prospectus 2026 page 67 list 3,000, 30,000, and 148,600. Attested photocopies are three versus four, and engineering SSC eligibility is 50% versus 60%. Fourth, naive RAG answers unanswerable questions instead of refusing."
- **Slide 4 (`1:30–2:10`, 40s):** "Our aim is to build and reproducibly evaluate a reliability-aware, citation-grounded QA pipeline over NUTECH admissions documents in English and Roman Urdu. We separate completed v1 objectives on the left — ingesting 9 official documents, table-aware row chunking, Roman Urdu glossary expansion v1, BM25 with a Fall 2027 recency prior, and coverage/type abstention v1 — from future targets on the right: hybrid dense retrieval, automatic conflict detection and disclosure, evidence-constrained answer generation, a full web UI, and a 50–100 query held-out benchmark."
- **Slide 5 (`2:10–3:10`, 60s):** "We do not claim to invent RAG, BM25, chunking, or abstention. Admissions RAG exists: Simiuc & Alexandrescu 2026, Marcel 2025, URAG 2025, and especially Tran et al. 2026 at Can Tho University, which is closest to our table-chunking motivation using parent-child chunking for Vietnamese admissions fees and quotas. On language, Butt et al. 2025, Maqbool et al. 2025, and CUIConnect 2026 study Urdu/Roman Urdu systems. TimelyRAG 2026, T-GRAG 2025, and Vera-Life 2026 study versioned evidence, while UAEval4RAG 2025 and CiteGuard-RAG 2026 define refusal metrics. Dey's 2026 review of 59 studies found only 10 tested on real user questions. Our qualified gap is that our literature review found no public, reproducible evaluation combining all four challenges on English/Roman Urdu Pakistani administrative documents."
- **Slide 6 (`3:10–4:10`, 60s):** "This slide separates exactly what works today from what is planned. Implemented today: document ingestion, table-aware chunking (201 clean chunks vs 481 flat chunks), BM25 with a 1.20x Fall 2027 recency prior, and citation metadata. Implemented v1: Roman Urdu glossary expansion and our coverage plus answer-type refusal gate. Marked in dashed amber as Planned: automatic conflict detection, dual-source disclosure, multilingual dense embeddings with RRF, evidence-constrained LLM generation, and the complete end-user web app. We never label BM25-only as hybrid retrieval."
- **Slide 7 (`4:10–5:50`, 100s):** "Here is our SDS architecture across 11 implemented stages in solid boxes. Offline indexing takes the 8 HTML pages and 159-page Prospectus PDF (stage 1), extracts UTF-8 text (stage 2), builds section and single-row table chunks (stage 3), and attaches document/page/date metadata into the BM25 index (stage 4). At query time, a user enters English or Roman Urdu (stage 5), which passes through stopword removal and our Roman Urdu glossary v1 (stage 6), BM25 ranking with a configurable 1.20x Fall 2027 recency weight (stage 7), and top-3 selection (stage 8). Next, stage 9 runs our IDF-weighted coverage threshold of 0.35 and regex answer-type check — fee queries must hit an amount, date queries must hit a date. Stage 10 either passes supported evidence or triggers a calibrated refusal pointing to the Admissions Office, and stage 11 displays raw chunks, scores, and source metadata in our evaluation workbench. The dashed amber band at the bottom shows strictly planned Phase 1–2 layers: dense RRF hybrid search, automatic conflict detection and dual disclosure, grounded JSON LLM answers, and the full web UI."
- **Slide 8 (`5:50–6:25`, 35s):** "Our target users are applicants, parents, admissions staff, and researchers. In scope: official public NUTECH undergraduate admissions documents in English and Roman Urdu covering fees, eligibility, merit, NUET dates, scholarships, documents, and refunds. Out of scope: payments, account logins, ERP integration, live merit-list scraping, WhatsApp bots, hostel booking, and training an LLM. Core retrieval runs locally on CPU with zero paid API dependency and zero private student data."
- **Slide 9 (`6:25–7:15`, 50s):** "Our preliminary pilot has 20 hand-written questions: 16 English answerable, 2 Roman Urdu answerable, and 2 unanswerable traps. In this retrieval-only test with no LLM, the naive flat-chunk baseline gets 5/18 (28%) top-1, 9/18 (50%) top-3, 0/2 refusals, and 5/20 overall. Prototype v1 gets 16/18 (89%) top-1, 18/18 (100%) top-3, 2/2 refusals, and 18/20 overall. To clarify the earlier 14/18 vs 16/18 note: raw `eval_results.json` confirms 14/16 English plus 2/2 Roman Urdu equals 16/18 total answerable top-1. Critically, this is not generated-answer accuracy, it is small and hand-written, and rules were tuned in-sample — so results are optimistic and must be re-tested on a held-out 50–100 query dual-annotated benchmark."
- **Slide 10 (`7:15–7:35`, 20s):** "December 2026 foundation work is done. All remaining phases are proposed pending supervisor approval: finalizing SRS/SDS and the 50–100 dual-annotated benchmark, adding dense RRF hybrid retrieval, implementing automatic conflict disclosure, building the grounded answer layer and full UI, running held-out ablations, and completing the thesis."
- **Slide 11 (`7:35–8:05`, 30s):** "Resources are Python, local CPU, public NUTECH HTML/PDFs, Git/GitHub, and our evaluation workbench. Key risks — conflicting values, PDF table extraction, Roman Urdu variants, small test sets, hallucinations, and scope creep — each have concrete mitigations. Per SRS v1.0, Zaheer handles data ingestion, versioning, and table-aware chunking; Mozzan handles retrieval, Roman Urdu expansion, and evaluation; and Abdullah handles abstention, answer layer, UI, and demo. Deliverables are SRS, SDS, prototype, benchmark, evaluation reports, and final report."
- **Slide 12 — Live Demo (`8:05–9:25`, 80s):** Run the 4 verified queries from Section 4 below, narrating Naive vs Prototype v1 side-by-side.
- **Slide 12 — Close (`9:25–10:00`, 35s):** "That concludes our design presentation for Admissions QA. We are honest about what is implemented today versus planned next, and we welcome your questions and feedback."

---

## 3. Eighteen Likely Panel Questions & Defensible Answers

1. **Why is this an FYP rather than a basic chatbot?**  
   We deliberately frame it as an information retrieval and reliability study, not a chatbot. We measure where standard fixed-chunk RAG fails on official university documents — broken fee tables, Roman Urdu queries, conflicting versions, and missing evidence — and evaluate targeted fixes with reproducible ablations.
2. **What is the actual research contribution?**  
   A reproducible bilingual (English/Roman Urdu) benchmark and ablation-based evaluation on NUTECH admissions documents combining four reliability challenges: table-aware chunking, Roman Urdu query handling, version-conflict handling, and calibrated refusal with office handoff. We do not claim to invent RAG, BM25, or chunking.
3. **Why use BM25 right now instead of embeddings?**  
   BM25 is fast, deterministic, runs locally on CPU with zero API cost, handles exact numbers and codes (like `NUET-1`, `PKR 5,000`, `160,000`) reliably, and gives us an interpretable lexical baseline. Multilingual dense embeddings fused via RRF are planned in Phase 1.
4. **What is table-aware chunking?**  
   Instead of slicing raw extracted text every 600 characters (which cuts numbers away from column/row headers), we chunk by document headings and store one self-contained chunk per table row prefixed with its document title, section, and effective date (201 clean chunks vs 481 flat chunks).
5. **How does Roman Urdu expansion work today?**  
   It is a small domain glossary in v1 that maps common Roman Urdu terms (e.g., `kitni` → fee/charges, `kitne`/`chahiye` → eligibility/marks/criteria) while filtering stopwords. Because a static glossary cannot cover all spelling variants (`kithy`, `kitny`), dense multilingual retrieval is planned next.
6. **What is the recency prior?**  
   A configurable `1.20×` BM25 score multiplier applied to chunks from the newer Fall 2027 admissions page so current figures outrank older 2025/Prospectus 2026 pages when queries do not specify a year.
7. **How will conflicting official values be handled?**  
   Today conflicts are only documented manually and mitigated via the recency prior. In Phase 1, a conflict-detection layer will compare retrieved values across document versions and disclose **both** values with their effective dates and source citations, advising confirmation with the Admissions Office.
8. **What is calibrated abstention?**  
   Refusing to answer when supporting evidence is weak instead of guessing. Prototype v1 uses IDF-weighted query coverage (`threshold = 0.35`) plus regex answer-type checks (fee queries require an amount; date queries require a date). In Phase 2 we will calibrate thresholds on a development split and report true/false refusal trade-offs.
9. **How is retrieval evaluated without an LLM?**  
   We use a retrieval-support proxy: `Support@k` counts a question as supported if the reference evidence values verified from official documents appear in the top-k retrieved chunks. That isolates retrieval quality before adding generation.
10. **Why is the 18/20 pilot result not generalizable?**  
    It uses only 20 hand-written questions (just 2 Roman Urdu and 2 unanswerable), has no LLM generation, and the glossary/stopwords/threshold were tuned while looking at that same set. It shows baseline failures clearly (`5/20` vs `18/20`), but it is optimistic and preliminary.
11. **What about the 16/18 vs 14/18 discrepancy?**  
    Reconciled directly in `out/eval_results.json`: `14/16` is English-only (non-Roman-Urdu) Support@1, and `2/2` is Roman Urdu Support@1 — summing to **16/18 (88.9%)** total answerable Support@1.
12. **How will the held-out benchmark be constructed?**  
    We plan 50–100 verified questions (target ≥25% Roman Urdu, ≥10% unanswerable/ambiguous, plus conflict and multi-row sum probes), drawn from realistic applicant questions (anonymized, with permission), dual-annotated by two raters with adjudication, and split into dev (for tuning) and held-out test (never tuned on).
13. **How will citation faithfulness be measured?**  
    In the planned answer layer, every generated claim must map to an exact retrieved chunk ID, document title, section/page, and effective date. Human annotators will verify whether each cited chunk strictly entails the claim (target ≥95% supported claims).
14. **Why is a full end-user UI not yet implemented?**  
    Following our SRS/SDS priority order, we validated data ingestion, table-aware chunking, retrieval baselines, and error analysis first. Right now we have an interactive retrieval evaluation workbench; the end-user conversational UI follows once the conflict-aware answer layer is stable.
15. **What are the security and privacy considerations?**  
    We index exclusively public official NUTECH documents — zero student CNICs, phone numbers, or passwords. In Phase 1, retrieved document text will be strictly isolated as untrusted data (preventing prompt injection), and any future applicant query logs will be anonymized.
16. **How did you verify Can Tho (2026) and other related work?**  
    Metadata and abstracts were checked on publisher/index pages on 31 Dec 2026 (`Related_Work_Verified.md`). We did not read full texts of paywalled papers and deliberately avoid quoting unverified numbers from them.
17. **What happens if an answer requires arithmetic across rows (e.g., total 1st-semester fee or merit formula)?**  
    Today the pilot checks only whether all required numeric rows/weights are retrieved (e.g., `F3` retrieves all four fee rows, `M2` retrieves 10%/20%/70%). Arithmetic computation will be handled deterministically in the planned answer layer rather than trusting an LLM to do mental math.
18. **What will be completed in the remaining FYP period?**  
    Finalizing the 50–100 dual-annotated benchmark, multilingual dense + RRF hybrid retrieval, automatic conflict detection and dual-source disclosure, evidence-constrained answer generation with citations, full web UI with office handoff, held-out ablation experiments, and final thesis + live demo.

---

## 4. Verified Prototype Demonstration Guide (80 Seconds — Real Commands Only)

> **No invented `demo.py`!** Only verified commands that exist in this repository:

### Option A — Interactive Retrieval Evaluation Workbench (Recommended for Live Demo)
Run locally in this workspace (already running on port `3000`):
```bash
npm run dev
```
Or open the static GitHub Pages build once pushed to `main`: `https://mzaheer1070.github.io/This-one/`

**Exact 4-step demo sequence (80 seconds total):**
1. **English Fee Query (20s):** Click/paste  
   `What is the application processing fee for undergraduate admission under the Fall 2027 schedule?`  
   → Point out **Naive Baseline** (boilerplate navigation chunk) vs **Prototype v1** (clean Fall 2027 row chunk: `PKR 5,000`, citation metadata, BM25 score & coverage).
2. **Roman Urdu Query (20s):** Click/paste  
   `Admission fee kitni hai?`  
   → Show **Expanded tokens** (`admission, admissions, fee, fees, charges, semester`) retrieving the Fall 2027 admission fee row (`PKR 35,000`) while Naive returns the wrong `fee_refund_policy` chunk.
3. **Source Metadata & Manual Conflict Audit (20s):** Point to the **Corpus Audit Note** table above the hits showing Fall 2027 (`PKR 35,000` / `PKR 5,000`) vs 2025 Fee Page & Prospectus 2026 (`PKR 30,000` / `PKR 3,000`). **Explicitly say:** *"This table is from our manual corpus audit — runtime conflict detection in the answer generator is the next milestone."*
4. **Unsupported Query & Safe Refusal (20s):** Click/paste  
   `What is the monthly hostel fee at NUTECH?`  
   → Show **Abstained (Refuse)** badge with exact reason (`Top-1 chunk lacks an expected amount/date token` or coverage below `0.35`) and Admissions Office handoff notice — whereas Naive still answers blindly.

### Option B — Reproducing the Python Evaluation Scripts (Local Machine)
In PowerShell / terminal from the repo root (note: update `ROOT` in `run_eval.py` / `make_report.py` if running outside `C:\.Z\Semester\Semester 7\FYP\AdmissionsQA`):
```bash
python3 run_eval.py
python3 make_report.py
```
*(Or in Node inside this workspace to inspect exact live evaluation metrics without Python path edits:)*
```bash
node -e "import('./dist-server/server/evalEngine.js').then(m => console.log(m.runEvaluation().proto_summary))"
```

---

## 5. Final Defence-Readiness Checklist

- [ ] **Names & Registration Numbers Verified:** Confirm exact spelling of `Muhamad Zaheer (F23605043)`, `Muhammad Mozzan (F23605016)`, `Abdullah Iftikhar (F23605042)` against NUTECH registration cards.
- [ ] **Supervisor Correct:** `Ma'am Amna Ikram` listed as Official Supervisor everywhere; `Mam Kainat Zafar` NOT listed as supervisor; `Shoaib Khan` NOT listed as a current member.
- [ ] **Title Exact:** *Admissions QA — Table-Aware, Citation-Grounded Question Answering with Calibrated Abstention for English and Roman Urdu Administrative Documents.*
- [ ] **Honest Implementation Status:** Never claim BM25-only is hybrid retrieval, never claim runtime conflict flagging/LLM generation/full UI are built yet.
- [ ] **Pilot Caveats Stated Up Front:** Retrieval-only, no LLM, hand-written `n=20`, tuned in-sample, optimistic.
- [ ] **Discrepancy Ready:** If asked about `16/18 vs 14/18`, explain `14/16 English + 2/2 Roman Urdu = 16/18 total answerable Support@1`.
- [ ] **Offline Demo Backup Ready:** Keep both `AdmissionsQA_FYP_Design_Defence.pptx`, `AdmissionsQA_FYP_Design_Defence.pdf`, and screenshots of the 4 demo queries locally in case classroom Wi-Fi drops.
- [ ] **GitHub Pages Synced (Optional):** Push updated Vite files + `.github/workflows/deploy-pages.yml` to `main` and confirm **Settings → Pages → Source = GitHub Actions** if presenting from the live URL.
- [ ] **Timer Practiced:** Run through Slides 1–12 + 80s demo once with a stopwatch — target `9:30–9:50` (never exceed `10:00`).
- [ ] **Academic Backup:** Save energy for Monday exams — freeze slides once verified instead of endlessly polishing!
