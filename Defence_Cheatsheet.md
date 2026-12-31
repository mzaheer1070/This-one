# Admissions QA — defence cheatsheet (prepared 30 Dec 2026, evening)

**Title on deck:** *University Information Assistant: A Multilingual, Citation-Grounded Assistant for Admissions and Campus Queries* (admissions QA is the core)

**Supervisor:** Ma'am Amna Ikram · BS Computer Science · Section CS23A

---

## 1. One-sentence pitch (memorise)

> "We are not building another PDF chatbot. We are building and measuring a reliable question-answering pipeline over NUTECH's own admission documents that keeps fee tables intact, cites the source and its date, is designed to flag numbers that disagree between official pages, understands Roman Urdu questions, and refuses when the documents do not contain the answer."

## 2. The problem in one breath

- Students ask the same admission questions every season, in English and Roman Urdu ("admission fee kitni hai?").
- A wrong fee or deadline can cost an applicant their place — so a model answering from memory is dangerous.
- Live NUTECH sources genuinely disagree (scraped 30 Dec 2026):
  - Fee items differ across the **Fall 2027 admissions page**, the **Fee Structure page (UG Fee Structure 2025)** and **Prospectus 2026 (PDF p.67)**.
  - Required attested photocopies: **three** (admissions page) vs **four** (Prospectus 2026 p.63).
  - Engineering eligibility: web page says **SSC 50% + HSSC 60%**; Prospectus p.62 shows **60% + 60%** and p.64 says <60% SSC is ineligible for any UG programme (50% for technology).
- A naive flat-chunk retrieval baseline scores **5/20** in a preliminary retrieval-only test (no LLM; 20 hand-written questions; prototype tuned on the same small set).

## 3. Preliminary numbers (retrieval-only, no LLM — say this every time)

| Metric | Naive flat-chunk baseline | Table-aware prototype v1 |
|---|---:|---:|
| Evidence in top-1 chunk (answerable, n=18) | **5/18 (28%)** | **16/18 (89%)** |
| Evidence in top-3 chunks (answerable, n=18) | 9/18 (50%) | **18/18 (100%)** |
| Correct refusals (unanswerable, n=2) | 0/2 | **2/2** |
| Supported/refused correctly — retrieval-only score (n=20) | **5/20 (25%)** | **18/20 (90%)** |

Test set: 20 hand-written questions (30 Dec 2026) — 18 answerable (English 16 + Roman Urdu 2) + 2 unanswerable traps (hostel fee, Rawalpindi bus service). Categories: fee tables 4, dates 3, eligibility 2, merit 2, scholarship 1, documents 1, refund 2, programme 1, Roman Urdu 2.

**Honest caveats (say them before the panel does):**
- Retrieval-only proxy: no LLM in either system; "supported" = the reference evidence is present in the retrieved chunk(s).
- Test set is small and hand-written by us; reference answers taken from the live pages.
- Prototype stopword list, glossary, recency weight, and abstention rule were tuned while looking at this same test set → 18/20 is optimistic, not a generalisation claim.
- Next step: collect real applicant questions (with admissions office permission, anonymised) and run a held-out evaluation.

## 4. What is new / what is not claimed

**Not claimed as innovation:** scraping pages, BM25, chunking, RAG itself, or a chat UI.

**Claimed contribution:** a reliability-focused pipeline for low-resource administrative document QA:
1. **Table-aware chunking** — section + one chunk per fee/date/eligibility/refund row with document, page/section and date metadata.
2. **Recency prior + planned conflict-aware grounding** — current prototype prefers the newest dated source (Fall 2027 page); runtime conflict flagging (showing both values and their effective dates) is the next milestone and is **not yet implemented**.
3. **English + Roman Urdu retrieval** — small domain glossary / query expansion, evaluated separately.
4. **Calibrated abstention** — idf-weighted query-coverage + answer-type check (fee question needs an amount; date question needs a date) → refuse and hand off to the admissions office.
5. **An evaluation protocol** for this document genre (support@1/@3, citation, correct refusal, conflict probes).

## 5. 60-second opening for the supervisor / panel

"Sir/Ma'am, after the panel's feedback we narrowed the project to a reliability question on documents every applicant and every panel member knows — NUTECH's admission pages and prospectus. We scraped the live admissions page, fee page, refund page and the 159-page Prospectus 2026. The first thing we found is that the official sources disagree: the Fall 2027 page lists the admission fee as 35,000 and the semester fee as 160,000, while the 2025 fee page and the prospectus list 30,000 and 148,600. So a chatbot answering from memory is not just unhelpful, it is dangerous. We built a 20-question test set in English and Roman Urdu including two questions the documents cannot answer. A naive flat-chunk retrieval baseline gets 5/20 in this preliminary retrieval-only evaluation. Our table-aware prototype gets 18/20 — it keeps fee tables intact, uses a recency prior for the newest dated page, and refuses the unanswerable questions. These are retrieval-only numbers on our own small hand-written test set, and the prototype was tuned on that same set, so they are optimistic, not end-to-end answer accuracy. Conflict flagging is not yet implemented — we manually discovered the conflicts; the next milestones are a citation-grounded answer layer, runtime conflict flags, and a held-out test set of real applicant questions collected with the admissions office's permission."

## 6. Likely questions and answers

**Q: Isn't this just a chatbot / RAG project like every batch builds?**
We deliberately do not call it a chatbot and do not claim RAG as new. The project measures where ordinary RAG fails on these documents — tables split by fixed chunking, stale fee versions, Roman Urdu queries, unanswerable questions — and contributes table-aware, date-aware grounding with calibrated refusal. Our preliminary retrieval-only test shows the failure concretely: 5/20 vs 18/20.

**Q: Isn't table QA / abstention / multilingual retrieval already researched?**
Yes, each component exists in the literature (we will cite table QA, selective prediction/abstention, and cross-lingual retrieval work in the literature review). Our angle is the combination on English/Roman Urdu university admission documents that conflict across versions, with an evaluation protocol for that genre. We do not claim to invent BM25, chunking or abstention.

**Q: Where does the data come from? Any privacy issue?**
Public official NUTECH pages and the public Prospectus 2026 PDF, scraped 30 Dec 2026. No applicant data. The test questions are written by us. Later, real applicant questions will be collected only with admissions-office permission and anonymised (no names or phone numbers).

**Q: What is a "correct answer" without an LLM?**
For this preliminary evaluation, "supported" means the retrieved top-1 (or top-3) chunks contain the reference values we checked against the documents. That isolates retrieval and evidence grounding. The planned answer layer will generate only from those retrieved chunks and must cite them; we will then measure answer correctness and citation accuracy separately.

**Q: Why 18/20 — is that not suspiciously high?**
It is a small hand-written set and the prototype's rules were tuned on it, so we present it as preliminary and optimistic. The meaningful signal is the gap against the naive baseline (5/20) and the per-category failures: naive fails fee tables, dates, merit, scholarship, refunds and Roman Urdu. The next milestone is a held-out set of real questions.

**Q: What does "conflict flagging" mean in practice?**
This is the planned behaviour, not something the current retrieval prototype outputs yet. When two official sources disagree, the answer should say so with both citations, e.g. "Fall 2027 admissions page: PKR 35,000 (current); the 2025 fee page and Prospectus 2026 list PKR 30,000" and advise confirming with the admissions office. The current prototype's recency prior prefers the Fall 2027 page; the runtime conflict flag is the next milestone.

**Q: What is still left to build?**
(a) the citation-grounded answer layer (extractive first; an LLM constrained to the retrieved evidence later), (b) conflict-aware answer templates, (c) real-question held-out evaluation with admissions staff reference answers, (d) a simple web UI with feedback, (e) final report and demo.

**Q: Why no hardware? The group originally wanted hardware.**
The panel asked for innovation; hardware made the scope electrical-engineering-heavy and added demo risk. This is a software/AI project that fits BS Computer Science and costs nothing: public documents and Python.

**Q: What about the member change?**
Be transparent: Shoaib Khan left the group; three members remain: Mohamad Zaheer, Muhammad Mozan and Abdullah Iftikhar. Roles: Mohamad Zaheer - data, documents & table-aware chunking; Muhammad Mozan - retrieval, Roman Urdu & evaluation; Abdullah Iftikhar - generation, UI & demo. (Confirm the three roll numbers before presenting — see section 8.)

**Q: Ma'am Kainat suggested room/office referral, the 8-semester roadmap and orientation guidance. Why are they not in the core?**
They are good extensions that fit the same pipeline, not separate products. Core stays admissions QA; the refusal/hand-off already points to the admissions office. Room/office referral, the 8-semester roadmap and orientation guidance are listed as future extensions pending data and supervisor approval — we will not let them dilute the core evaluation.

**Q: What will you show at the final defence?**
A working system answering real applicant questions in English and Roman Urdu with citations, dates, conflict flags and refusals; a held-out evaluation table; an error analysis; a live demo using the Fall 2027 NUTECH documents.

## 7. Files and how to reproduce

Everything is in `C:\.Z\Semester\Semester 7\FYP\AdmissionsQA\` (plus the deck in the FYP folder):

- `data/raw/` — 8 NUTECH pages + `prospectus_2026.pdf` (159 pages, 47 MB), downloaded 30 Dec 2026.
- `data/extracted/` — text extracted for indexing.
- `eval/questions.json` — the 20-question test set with reference answers and expected evidence.
- `run_eval.py` — builds naive chunks, table-aware chunks (section + row chunks), BM25, runs both systems, writes `out/eval_results.json` / `.csv`.
- `make_report.py` — writes `out/failure_table.md`, `out/summary_numbers.json`, `out/fig_category_accuracy.png`, `out/fig_overall.png`.
- `out/failure_table.md` — summary, category table, per-question failures, conflict table.
- `FYP Defence Presentation - Admissions QA.pptx` / `.pdf` — 12 main slides + 5 backup slides (13–17), built on the official template.
- `build_admissions_deck.py` — regenerates the deck from the template; edit `ACTIVE_MEMBERS` and re-run.

PowerShell (Python at `%LOCALAPPDATA%\Python\bin\python.exe`):
```powershell
$py = "$env:LOCALAPPDATA\Python\bin\python.exe"
& $py "C:\.Z\Semester\Semester 7\FYP\AdmissionsQA\run_eval.py"
& $py "C:\.Z\Semester\Semester 7\FYP\AdmissionsQA\make_report.py"
& $py "C:\.Z\Semester\Semester 7\FYP\build_admissions_deck.py"
```
PDF export: open the PPTX in PowerPoint and save as PDF, or use the PowerPoint COM `SaveAs(..., 32)` call as before.

## 8. Before the supervisor meeting (Thursday) / defence (Friday)

1. **Verify the three active members + roll numbers** on slide 1 and slide 11 against `ACTIVE_MEMBERS` in `build_admissions_deck.py` (currently Mohamad Zaheer F23605043, Muhammad Mozan F23605016, Abdullah Iftikhar F23605042; Shoaib Khan left). If any roll number is wrong, edit, re-run the script, re-export the PDF.
2. **Message to Ma'am (draft):**

   > Assalam-o-Alaikum Ma'am, after the panel's feedback on the first defence we have narrowed our FYP to a new direction and would like your guidance before the second defence.
   > **Title (draft):** *Admissions QA — Table-Aware, Citation-Grounded Question Answering with Calibrated Abstention for English and Roman Urdu Administrative Documents.*
   > We scraped NUTECH's official admission pages and the Prospectus 2026 and found that the live sources conflict on fees and required documents. We built a 20-question test set (English + Roman Urdu, including unanswerable questions) and compared a naive flat-chunk retrieval baseline with a table-aware prototype: retrieval-only score 5/20 vs 18/20 (preliminary, no LLM, hand-written own small test set, prototype tuned on it). We have slides and a reproducible script ready.
   > Also, Shoaib Khan left the group, so we are now a three-member team (Mohamad Zaheer, Muhammad Mozan, Abdullah Iftikhar). Could we meet tomorrow to confirm whether this scope and contribution are acceptable, and whether we may request anonymised applicant questions from the admissions office later? Ma'am Kainat also suggested office/room referral, the 8-semester roadmap and orientation guidance — we see those as future extensions after the core admissions QA evaluation.
3. **Bring to the meeting:** the revised PDF on the laptop, backup slides 13–17 (charts, conflict table, test set/limitations, failure examples), and the naive failure table.
4. **Backup plan if Ma'am says another group already took a university RAG/chatbot topic:** the narrowed Cadence direction (adaptive routine-break detection on GeoLife only — no carpool/risk/elderly features) — one sentence only, do not present another deck unless asked.
