# Admissions QA — Research Gap, Related Work & Plan

**Project title:** *Reliability-Aware Multilingual University Admissions Question Answering System*  
Date: 1 Jan 2027 (v1.1 post-audit update) · Prepared from the workspace folder `AdmissionsQA/` and literature search.

> **Update (1 Jan 2027):** Publisher-checked metadata and the expanded related-work table are in `Related_Work_Verified.md`. The current Design Defence deck (`defence_output/AdmissionsQA_FYP_Design_Defence.pptx` / `.pdf`) uses that verified set, including URAG (2025), Can Tho parent–child chunking (2026), CUIConnect (2026), and temporal/abstention work. The gap claim remains qualified as "to our knowledge / our review found no public benchmark". Can Tho 2026 is the closest table-chunking work and must be cited explicitly. The current implementation is retrieval-only: BM25 with a Roman Urdu glossary, recency prior and rule-based evidence gate; generation, inline citations, automatic conflict disclosure, dense/hybrid retrieval and calibration are planned.

---

## 1. Honest verdict on the idea

**Good FYP, weak novelty as a "chatbot".**

- Real local problem: NUTECH admissions queries are repetitive, scattered across PDFs/pages, asked in English and Roman Urdu, and official pages conflict (2025 vs Fall 2027 fee values).
- You already have 9 official documents, a retrieval-only prototype, a 20-question pilot and manually discovered real fee conflicts. That is a strong starting point.
- But **admissions RAG is already published and commercialized** (see section 3). If the project is pitched as "we built a chatbot for admissions", the panel can fairly say it already exists.

**Therefore the FYP's contribution must be narrow, measured and reproducible**: a domain benchmark + ablation study of four specific failure modes on NUTECH admissions documents. That is a legitimate bachelor's-level applied-research contribution.

---

## 2. What is already out there (academic)

| Work | What it does | What it does NOT cover (your opening) |
|---|---|---|
| Simiuc & Alexandrescu (ICSTCC 2026) — [IEEE](https://ieeexplore.ieee.org/document/11800974) | Hybrid RAG + adaptive "LLM roulette" for university admissions; reports a RAGAS-based evaluation (specific numbers not independently verified; paywalled full text) | No Roman Urdu, no table-heavy fee-sum evaluation, no version-conflict arbitration, no abstention metrics |
| Marcel (EMNLP 2025 demo) — [ACL Anthology](https://aclanthology.org/2025.emnlp-demos.13/) | Lightweight open-source RAG agent for prospective students; FAQ retriever that beats dense/hybrid baselines | English university resources; no Roman Urdu, tables, conflicts, handoff |
| Systematic review of RAG assistants for higher-ed information services — [Zenodo](https://zenodo.org/records/23659588) | Reviews metrics/evidence; notes that policies, fees and deadlines change annually and international students ask in several languages | A review, not a bilingual table/conflict benchmark for Pakistani administrative documents |
| Swacha & Gracel (2025); Brown et al. (2025); Yu et al. (2024) | Reviews of RAG in education / RAG techniques & metrics / RAG evaluation | Surveys; do not supply your domain benchmark |
| CUIConnect — [IEEE](https://ieeexplore.ieee.org/abstract/document/11433143) | Bilingual English/Urdu university chatbot | Intent/rule-style, no grounded RAG over tables, no citations/conflicts |
| UET Lahore Roman Urdu administrative chatbot — [Wiley](https://onlinelibrary.wiley.com/doi/10.1155/acis/4728280) | Sentence-level encoder-decoder chatbot in Roman Urdu for a Pakistani university | Older seq2seq approach; no retrieval grounding, citations, table/version handling |
| Fine-tuned + RAG admission responses — [arXiv 2601.04206](https://arxiv.org/abs/2601.04206) | Fine-tuning + RAG for admission inquiries | Single language; no conflict/abstention benchmark |
| Van et al. (2025) | LLM+RAG pre-admission counselling compared with human counsellors (BERTScore) | Not Roman Urdu; not table/version focused |

## 3. What is already out there (commercial)

| Product | What it is | Why you are not competing |
|---|---|---|
| Ivy.ai — [profile](https://www.crunchbase.com/organization/ivy-ai) | Campus-wide conversational AI, 700+ deployments, extracts facts from web content, multichannel | English/enterprise, closed, sales-led pricing |
| Mainstay (formerly AdmitHub) — [comparison](https://www.fullfabric.com/articles/best-ai-software-admissions-teams) | SMS/chat outreach (Pounce at Georgia State), RCT evidence of enrolment gains | Closed platform; not a Pakistani Roman Urdu table/conflict QA benchmark |
| Ocelot/Gravyty, Element451 — [2026 roundup](https://dbotmaker.io/best/best-higher-education-chatbots) | Conversational AI + CRM, agentic workflows | Closed, English-centric, enterprise pricing |

**Market lesson:** the product category exists and is validated. Your project cannot win on "cheap chatbot". It can win on **measured reliability in a setting the existing products/papers do not evaluate** — bilingual Roman Urdu, official Pakistani administrative tables, and version conflicts.

---

## 4. The defensible research gap

> Although retrieval-augmented generation, table-aware retrieval, multilingual retrieval, temporal/version-aware retrieval and abstention have each been studied separately, our literature review found **no public, reproducible evaluation of a grounded university-admissions QA system that jointly addresses four failure modes in one pipeline**: (i) table-heavy official administrative documents with multi-row numeric questions; (ii) English/Roman Urdu code-mixed queries; (iii) conflicting versions of official notices that require arbitration and disclosure; and (iv) calibrated refusal with human-office handoff. Existing admissions-RAG papers report aggregate RAGAS/BERTScore scores on single-language localized datasets; existing temporal-RAG work targets evolving regulation-heavy documents rather than university fee/merit notices. This project contributes an open **benchmark and ablation-based evaluation** of these failure modes on NUTECH admissions documents.

Use "our review found no public benchmark" — never "nobody has ever done this". Update the claim after your own literature review.

## 5. Research questions

- **RQ1 (tables):** How much does table-aware chunking with row/column metadata improve exact numerical answer correctness and citation faithfulness versus fixed-size chunking on fee/merit/NUET questions?
- **RQ2 (language):** How does Roman Urdu normalization plus hybrid (BM25 + multilingual dense) retrieval affect retrieval and answer accuracy relative to English queries with the same intent?
- **RQ3 (versions):** How accurately can version-aware retrieval detect conflicting values across official notices and prefer the current effective version while disclosing the conflict?
- **RQ4 (abstention):** How does calibrated abstention + office handoff affect false-answer rate versus answer coverage on unanswerable or ambiguous queries?

## 6. Contributions you can claim

1. A bilingual (English + Roman Urdu) admissions-QA benchmark of 50–100 verified queries with categories, dual annotation, document snapshots and a held-out test split.
2. An end-to-end grounded QA pipeline: table-aware parsing → hybrid retrieval → version/conflict gate → grounded answer with citations → calibrated refusal/handoff.
3. An ablation study: Naive flat-chunk BM25 → +Table-aware → +Roman Urdu/hybrid → +Conflict gate → +Abstention, with error analysis.
4. The live NUTECH fee-conflict case study (Fall 2027 vs 2025/prospectus) as motivating evidence.

**Do NOT claim** as novelty: RAG itself, BM25/dense retrieval, LLM prompting, UI, or "first admissions chatbot".

---

## 7. What to do next (ordered plan)

### Phase 0 — completed preliminary foundation (30 Dec 2026–1 Jan 2027)
1. ✅ Corpus collected: 9 documents (8 official pages + 159-page Prospectus 2026), snapshot 30 Dec 2026.
2. ✅ Manual conflict audit completed (fees, photocopies, engineering eligibility).
3. ✅ Retrieval prototype v1 built: BM25 + small Roman Urdu glossary + 1.20× Fall 2027 recency prior + coverage-threshold/answer-type evidence gate.
4. ✅ Evaluation harness and workbench built; pilot results reconciled: prototype Support@1 = **16/18 = 14/16 non-Roman-Urdu English + 2/2 Roman Urdu**; Support@3 = 18/18; refusals 2/2; combined 18/20 vs naive 5/20.
5. ✅ Exact chunk composition documented: **201 = 161 heading/section/page chunks + 40 hand-curated row-level records**.
6. ✅ Related-work table with publisher metadata built (`Related_Work_Verified.md`); SRS v1.1, SDS v1.1 and design-defence deck aligned.

### Phase 1 — weeks 2–4 (benchmark v1)
5. Interview 10–15 applicants/students (consent, anonymized) and expand the question set to 50–100 verified queries. Start with a 40–50 question v1; targets: ≥25% Roman Urdu, ≥10% unanswerable/ambiguous, several conflict questions, multi-row fee sums, dates, eligibility, merit, scholarships, documents, refunds.
6. Two annotators write gold answers; split dev/test; **never tune on the test split** (your current pilot violates this).
7. Implement the end-to-end generator: strict evidence-only prompt returning JSON `{answer, citations[{doc, section/page, effective_date}], conflict_flag, conflict_explanation, confidence, abstain, handoff_office}`.
8. Evaluate real answers, not just retrieved chunks: exact numeric/table accuracy, citation faithfulness, conflict detection + correct-version choice, abstention precision/recall, English vs Roman Urdu breakdown, latency/cost.

### Phase 2 — months 2–6
9. Run the five-configuration ablation on the held-out set; report gains per failure mode.
10. Error analysis: where the system fails (stale versions, spelling variants, cross-row sums, missing evidence) and fix the highest-impact issue each iteration.
11. Calibrate the abstention threshold on a development set only; report the coverage-vs-safety trade-off curve.

### Phase 3 — months 6–8
12. Optional extension only if time: official office/room directory and 8-semester roadmap (static data). No login, no Odoo, no live merit status.
13. Thesis, reproducibility package (code, snapshots, prompts, seeds, logs), live demo.

**Team roles (per SRS v1.1):** Muhammad Zaheer — data ingestion, corpus versioning & structure-aware chunking; Muhammad Moazzan — retrieval, Roman Urdu expansion & evaluation; Abdullah Iftikhar — evidence gate, answer layer, UI & demo.

---

## 8. Important things and guidelines

1. **Framing:** call it *grounded admissions QA*, never "chatbot", on the title slide and in the thesis.
2. **Honesty about current results:** the 20-question pilot is retrieval-only, hand-written, tuned on the same set, with only 2 Roman Urdu questions. Do not report 18/20 as system accuracy.
3. **Version conflicts are a feature:** show both values with effective dates (e.g., application fee PKR 5,000 Fall 2027 vs PKR 3,000 2025/prospectus) and let the system disclose the conflict — do not silently pick one.
4. **Data governance:** dated snapshots of every source; official permission where possible; no applicant personal data; anonymized query logs; never store passwords.
5. **Security (future only):** if student login is ever added — official SSO, read-only APIs, RBAC, per-user data isolation, rate limiting, audit logs, and strict separation of instructions from retrieved data. Not part of this FYP.
6. **Benchmark hygiene:** held-out test set, two annotators, fixed metric definitions, seeds/pinned model versions, multiple runs, and a reproducible evaluation script.
7. **Scope guardrails:** no live merit-list tracking, no parking/blood-bank modules, no WhatsApp bot, no Odoo/ERP, no training of a foundation model. List these as future work.
8. **Cite before you claim:** verify every paper in your related-work table; 2026 arXiv IDs and claims (e.g., "94–98% FP reduction") must be checked against the actual paper before quoting.
9. **Evidence cadence:** keep weekly logs (query added, metric changed, why) so the final report writes itself.
10. **Supervisor:** agree the frozen scope and the Phase-1 benchmark plan in writing/email before expanding anything.

---

## 9. Fact-check and claim corrections (31 Dec 2026)

Publisher/index checks added in `Related_Work_Verified.md` force these wording corrections before presenting:

- **Runtime conflict flags are not implemented yet.** The prototype has a recency prior that prefers Fall 2027; the conflicts were discovered manually during corpus analysis. Say: "We discovered real conflicts in NUTECH's live sources; the conflict-flagging answer layer is the next milestone." Do not say the system "catches" or "outputs" conflict flags.
- **5/20 vs 18/20 is a retrieval-only score, not end-to-end answer accuracy.** No LLM generation is involved; the 20 questions are hand-written; the prototype was tuned on that same small set. Always state all four caveats: preliminary, retrieval-only, hand-written small test set, tuned in-sample.
- **No arbitrary "100% conflict detection" target.** Replace it with recall on seeded conflicts and report honestly; use the abstention vocabulary from UAEval4RAG / CiteGuard-RAG where possible (true refusal rate, false refusal rate, false answer rate, unanswered ratio, acceptable ratio).
- **NUTECH conflicts confirmed from scraped files (30 Dec 2026):** attested photocopies 3 (admissions page) vs 4 (Prospectus 2026 p.63); Engineering eligibility 50% + 60% (web) vs 60% + 60% (Prospectus p.62); fees 35,000 vs 30,000 admission, 160,000 vs 148,600 semester, 20,000 vs 25,000 security (Prospectus).
- **Financial Report Chunking (Jimeno Yepes et al., 2024, arXiv:2402.05131):** evaluated on FinanceBench only (80 docs, 141 questions); TAT-QA is related work only, not evaluated. It chunks by structural element types (tables use caption prefix), not "row/header duplication".
- **Sufficient Context (Joren et al., ICLR 2025, arXiv:2411.06037):** use the abstract wording: stronger models "often output incorrect answers instead of abstaining when the context is not sufficient." Do not say "adding RAG reduces abstention".
- **UAEval4RAG (Peng, Choubey, Xiong & Wu, ACL 2025 Long, arXiv:2412.12300):** the metric names are **unanswered ratio** and **acceptable ratio**; it defines six unanswerable-query categories. Do not say "acceptable rejection ratio".
- **ERATTA (Roychowdhury et al., IEEE BigData 2024, arXiv:2405.03963):** enterprise tables-to-answers, multi-LLM routing and hallucination scoring; not admissions or bilingual. Method-context only.
- **Butt, Varanasi & Neumann (2025):** say "Roman Urdu IR is under-resourced and baselines lag", not "lexical baselines fail sharply".
- **Two TableRAG papers:** always cite full title/year — *TableRAG: Million-Token Table Understanding* (NeurIPS 2024) vs *TableRAG: A Retrieval Augmented Generation Framework for Heterogeneous Document Reasoning* (arXiv 2025).

**Use this corrected one-line defence answer:**

> "We are not claiming to invent RAG or BM25. We are addressing a measurable reliability gap in conflicting, table-heavy, English + Roman Urdu university documents. On our preliminary retrieval-only, 20-question pilot, a naive flat-chunk baseline gets 5/20 while our table-aware prototype gets 18/20 — and we discovered real fee, document and eligibility conflicts across NUTECH's own live pages. Conflict-flagging and citation-grounded answers are the next milestone we will evaluate on a held-out real-question benchmark."

---

## 10. Key references

- Simiuc, A., & Alexandrescu, A. (2026). *Hybrid RAG-Based Conversational Assistant with Adaptive LLM Roulette for University Admissions*. ICSTCC 2026. [IEEE](https://ieeexplore.ieee.org/document/11800974)
- Trienes, J., et al. (2025). *Marcel: A Lightweight and Open-Source Conversational Agent for University Student Support*. EMNLP 2025 System Demonstrations. [ACL Anthology](https://aclanthology.org/2025.emnlp-demos.13/)
- Dey et al. (2026). *Evaluating Retrieval-Augmented Generation Assistants for Higher-Education Information Services: A Systematic Review*. [Zenodo](https://zenodo.org/records/23659588)
- Butt, M. U. T., Varanasi, S., & Neumann, G. (2025). *Roman Urdu as a Low-Resource Language: Building the First IR Dataset and Baseline*. LowResNLP 2025. [ACL Anthology](https://aclanthology.org/2025.lowresnlp-1.9/)
- Zhu, F., et al. (2021). *TAT-QA*. ACL 2021. [ACL Anthology](https://aclanthology.org/2021.acl-long.254/)
- *TableRAG: Million-Token Table Understanding*. NeurIPS 2024. [Proceedings](https://proceedings.neurips.cc/paper_files/paper/2024/hash/88dd7aa6979e352fda7c4952ca8eac59-Abstract.html)
- *TableRAG: A RAG Framework for Heterogeneous Document Reasoning* (2025). [arXiv](https://arxiv.org/abs/2506.10380)
- Zhang, X., et al. (2023). *MIRACL*. TACL. [ACL Anthology](https://aclanthology.org/2023.tacl-1.63/)
- Xu, R., et al. (2024). *Knowledge Conflicts for LLMs: A Survey*. EMNLP 2024. [ACL Anthology](https://aclanthology.org/2024.emnlp-main.486/)
- *T-GRAG* (2025). [arXiv](https://arxiv.org/abs/2508.01680)
- *TimelyRAG* (2026). [ACL Anthology](https://aclanthology.org/2026.findings-emnlp.398/)
- *Lifecycle Faithfulness for Grounded RAG / Vera-Life* (2026). [ACL Anthology](https://aclanthology.org/2026.groundlm-1.18/)
- Es, S., et al. (2023). *RAGAS*. [arXiv](https://arxiv.org/abs/2309.15217)
- Bohnet, B., et al. (2022). *Attributed QA*. [arXiv](https://arxiv.org/abs/2212.08037)
- Market context: [9 Best Higher Education Chatbots](https://dbotmaker.io/best/best-higher-education-chatbots) · [Mainstay/Admissions AI comparison](https://www.fullfabric.com/articles/best-ai-software-admissions-teams) · [CUIConnect (IEEE)](https://ieeexplore.ieee.org/abstract/document/11433143) · [UET Roman Urdu chatbot (Wiley)](https://onlinelibrary.wiley.com/doi/10.1155/acis/4728280)
