# NUTECH Admissions QA - preliminary retrieval evaluation

Status: **preliminary, retrieval-only, 20 hand-written questions** (English 18, Roman Urdu 2; 2 unanswerable traps). No LLM was used: an answer is counted *supported* when the retrieved chunk(s) contain the reference evidence. The prototype's stopword list, query-expansion glossary, recency weight and abstention rule were tuned while looking at this same small test set, so the prototype numbers are optimistic and must be re-checked on a held-out set from real applicant questions.

## Headline

| Retrieval-only metric | Naive RAG baseline | Table-aware prototype v1 |
|---|---:|---:|
| Evidence in top-1 chunk (answerable, n=18) | 5/18 (27.8%) | 16/18 (88.9%) |
| Evidence in top-3 chunks (answerable, n=18) | 9/18 (50.0%) | 18/18 (100.0%) |
| Correct refusals (unanswerable, n=2) | 0/2 (0.0%) | 2/2 (100.0%) |
| Supported/refused correctly — retrieval-only score (n=20) | 5/20 (25.0%) | 18/20 (90.0%) |

Naive baseline = flat 600-character chunks over raw extracted text, one BM25 index, no metadata, no abstention. Prototype v1 = structure-aware chunks (161 heading/section/page chunks + 40 hand-curated row-level records = 201), a small English/Roman-Urdu expansion glossary, a 1.20x recency prior for the Fall 2027 admissions page, and a rule-based lexical-coverage + answer-type refusal gate. This is a retrieval-only pilot with no LLM generation, no runtime conflict detection and no calibrated threshold.

## Accuracy by question category (evidence in top-1 chunk)

| Category | n | Naive top-1 | Prototype top-1 | Prototype top-3 |
|---|---:|---:|---:|---:|
| Fee / table | 4 | 1/4 | 4/4 | 4/4 |
| Dates | 3 | 0/3 | 3/3 | 3/3 |
| Eligibility | 2 | 1/2 | 1/2 | 2/2 |
| Merit | 2 | 0/2 | 2/2 | 2/2 |
| Scholarship | 1 | 0/1 | 1/1 | 1/1 |
| Documents | 1 | 0/1 | 0/1 | 1/1 |
| Refund | 2 | 1/2 | 2/2 | 2/2 |
| Programme | 1 | 1/1 | 1/1 | 1/1 |
| Roman Urdu | 2 | 1/2 | 2/2 | 2/2 |

## Per-question failure table

| ID | Category | Question | Naive top-1 result | Naive failure mode | Prototype top-1 result |
|---|---|---|---|---|---|
| F1 | Fee / table | What is the application processing fee for undergraduate admission under the Fall 2027 schedule? | missed | Boilerplate chunk; fee table split across a chunk boundary | supported |
| F2 | Fee / table | What is the semester fee for BS Computer Science under the Fall 2027 fee structure? | missed | Section/navigation chunk; fee table not retrieved | supported |
| F3 | Fee / table | What is the total first-semester cost for a BS Artificial Intelligence student under the Fall 2027 fee structure, excluding the refundable security deposit? | missed | Stale 2025 / PG fee table returned; multi-row sum missing | supported |
| F4 | Fee / table | What is the semester fee for BET Civil? | supported | - | supported |
| D1 | Dates | When is the NUET-1 entry test? | missed | Generic prospectus admissions page; NUET-1 schedule row missed | supported |
| D2 | Dates | What is the last date to register for NUET-2? | only in top-3 | Generic prospectus page; date only in top-3 | supported |
| D3 | Dates | When will the first merit list be displayed? | missed | Prospectus rules page; merit-list date missed | supported |
| E1 | Eligibility | What are the minimum SSC and HSSC marks required for BS Computer Science? | only in top-3 | Exam page returned; eligibility row only in top-3 | supported |
| E2 | Eligibility | Can a DAE holder apply for BS Computer Science? | supported | - | only in top-3 |
| M1 | Merit | How is the undergraduate merit calculated at NUTECH? | missed | Boilerplate chunk; merit weightage table missed | supported |
| M2 | Merit | A student has 80% in SSC, 75% in HSSC and 70% in NUET. What is the calculated merit? | only in top-3 | Formula only in top-3; no calculation step | supported |
| S1 | Scholarship | Who is eligible for the NUTECH Talent Scholarship at the time of admission? | missed | Scholarships page without criteria; scholarship rule missed | supported |
| DOC1 | Documents | How many attested photocopies of documents are required along with the originals after admission confirmation? | only in top-3 | Merit chunk returned; documents list missed; conflict invisible | only in top-3 |
| R1 | Refund | If a student withdraws within 10 days from the start of the semester, how much fee is refunded? | missed | Wrong refund row (30/31 day row) returned | supported |
| R2 | Refund | Is the security deposit refunded after 31 days from the start of the semester? | supported | - | supported |
| P1 | Programme | Does NUTECH offer a BS in Data Science? | supported | - | supported |
| U1 | Unanswerable | What is the monthly hostel fee at NUTECH? | answered (no refusal) | No abstention: false answer | refused (correct) |
| U2 | Unanswerable | Does NUTECH provide a bus service from Rawalpindi? | answered (no refusal) | No abstention: false answer | refused (correct) |
| RU1 | Roman Urdu | BS Computer Science ke liye kitne marks chahiye? | supported | - | supported |
| RU2 | Roman Urdu | Admission fee kitni hai? | missed | Wrong document (refund page) and stale fee; no Roman-Urdu handling | supported |

## Document conflicts found in the live NUTECH sources (30 Dec 2026)

| Item | Admissions page (Fall 2027) | Fee-structure page (UG Fee Structure 2025) | Prospectus 2026 (PDF p.67) |
|---|---:|---:|---:|
| Application processing fee | PKR 5,000 | PKR 3,000 | PKR 3,000 |
| Admission fee (one-time) | PKR 35,000 | PKR 30,000 | PKR 30,000 |
| Security deposit (refundable) | PKR 20,000 | PKR 10,000 | PKR 25,000 |
| Misc. charges | PKR 7,500 | PKR 7,500 | PKR 7,500 |
| Semester fee, other UG | PKR 160,000 | PKR 148,600 | PKR 148,600 |

- Attested photocopies: Fall 2027 admissions page says **three** (one each for Admission, Registrar, Exam Office); Prospectus 2026 (PDF p.63) says **four** of each document.
- Eligibility: web admissions page lists Engineering SSC 50% + HSSC 60%; Prospectus 2026 (PDF p.62) shows 60% + 60% for engineering and (PDF p.64) says less than 60% in SSC is ineligible for any UG programme (50% for technology).

The prototype's recency prior prefers the Fall 2027 admissions page, but the correct product behaviour is to **show the date and both values** rather than silently pick one. That conflict-aware answer layer is the next milestone; the 20-question set already includes 5 conflict probes (F1, F2, E1, DOC1, RU2).
