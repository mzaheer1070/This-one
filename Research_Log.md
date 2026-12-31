# Admissions QA — Research Log & Source Index

Date: 1 Jan 2027 (updated) · Project folder: `AdmissionsQA/`

This is the local record of the literature search, source links, findings and corrections used for the FYP **Reliability-Aware Multilingual University Admissions Question Answering System** (short name: Admissions QA).

## Local research documents

| File | Purpose |
|---|---|
| `AdmissionsQA_Research_Gap_and_Plan.md` | Full research-gap note: verdict, related work, gap statement, research questions, contributions, phased plan, guidelines, fact-check corrections, corrected one-line defence answer, references |
| `Related_Work_Verified.md` | Publisher/index-checked metadata for the verified related work; expanded 31 Dec 2026 with chunking/context-sufficiency/abstention papers and safe citation wording |
| `SRS_AdmissionsQA.md` / `SDS_AdmissionsQA.md` | Current SRS/SDS v1.1: requirements, architecture, data flow, status, acceptance criteria (updated 1 Jan 2027) |
| `DEFENCE_PACKAGE.md` | Canonical defence script, implementation-status facts, Q&A, demo guide and checklist |
| `Risks_and_Mitigations.md` | Current risk register: data, retrieval, evaluation, security, team/timeline risks and mitigations |
| `defence_output/AdmissionsQA_FYP_Design_Defence.pptx` / `.pdf` | Current 12-slide Design Defence deck with embedded speaker notes and verified title/names |
| `defence_output/demo_backup/` | Offline demo screenshot PDF and four WebP screenshots of the workbench |
| `Research_Log.md` | This file — search queries, source links, findings and correction log |

> Old title-defence decks, their builders, the initial proposal draft and the superseded cheatsheet were removed on 1 Jan 2027 to avoid conflicting wording. The current source of truth is the files above plus `run_eval.py`, `make_report.py`, `eval/`, `data/`, `out/` and the workbench application files.

## Search queries used (31 Dec 2026)

- `Retrieval-Augmented Generation for Large Language Models A Survey Gao 2023`
- `TAT-QA table-and-text question answering ACL 2021`
- `FinQA numeric reasoning financial reports EMNLP 2021`
- `MIRACL multilingual retrieval benchmark 2023`
- `Roman Urdu question answering retrieval research paper`
- `Urdu Roman Urdu code-mixed information retrieval paper`
- `table retrieval augmented generation TableRAG paper`
- `knowledge conflicts for large language models survey 2024`
- `retrieval augmented generation abstention uncertainty calibration paper`
- `selective prediction abstention question answering paper`
- `university admissions chatbot retrieval augmented generation evaluation paper`
- `RAG evaluation faithfulness citation faithfulness paper RAGAS 2023`
- `temporal conflict outdated documents retrieval augmented generation paper 2024 2025`
- `Attributed Question Answering Evaluation and Modeling for Attributed Large Language Models 2022`
- `self-RAG self-reflection retrieval augmented generation 2023`
- `RAGAS automated evaluation retrieval augmented generation 2023`
- `retrieval augmented generation table question answering administrative documents version conflict`
- `document version conflict RAG temporal knowledge conflict QA paper`
- `citation faithfulness retrieval augmented generation evaluation benchmarks`
- `university admissions chatbot vendors Ivy.ai Mainstay Ocelot Element451`
- `university chatbot RAG admissions 2024 2025 paper evaluation`
- `Roman Urdu RAG question answering chatbot research`
- `Pakistan university admission chatbot Urdu research paper`
- `Ivy.ai Mainstay university chatbot 24/7 admissions platform features`
- `higher education chatbot adoption study campuses 2024`
- `college admissions FAQ chatbot RAG paper 2025`
- `university information system chatbot Urdu NLP Pakistan thesis`
- `"Hybrid RAG-Based Conversational Assistant with Adaptive LLM Roulette for University Admissions"`
- `TimelyRAG Semantic-Temporal Hybrid Retrieval time-critical question answering overlapping evolving documents`
- `Lifecycle Faithfulness for Grounded Retrieval-Augmented Generation Vera-Life`

## Verified sources and links

### Closest admissions / university RAG work
- Simiuc, A., & Alexandrescu, A. (2026). *Hybrid RAG-Based Conversational Assistant with Adaptive LLM Roulette for University Admissions*. ICSTCC 2026, pp. 152–157, IEEE. https://ieeexplore.ieee.org/document/11800974 — full text not read; RAGAS numbers not independently verified.
- Trienes, J., et al. (2025). *Marcel: A Lightweight and Open-Source Conversational Agent for University Student Support*. EMNLP 2025 System Demonstrations. https://aclanthology.org/2025.emnlp-demos.13/
- Nguyen & Quan (2025). *URAG: Implementing a Unified Hybrid RAG for Precise Answers in University Admission Chatbots — A Case Study at HCMUT*. arXiv:2501.16276; Springer `10.1007/978-981-96-4285-4_7`.
- Tran, Nguyen & Ngo (2026). *Optimizing Factuality in Admission Chatbots Through Parent-Child Chunking and Hybrid Search: A Case Study at Can Tho University*. FDSE/ACOMPA 2026; Springer `10.1007/978-981-92-8107-7_31`. Closest work to the table-chunking claim; Vietnamese only.
- Thananont & Nookhao (2026). *RMUTTOBot: Transforming University Admission Services with a TAG-based RAG LLM Chatbot*. Recent Science and Technology, DOI `10.65411/rst.2026.267581`.
- Stepanov et al. (2026). *A Three-Tier Hybrid Architecture for an Admissions Dialogue Assistant with Graph-Aware Context Routing*. Big Data and Cognitive Computing 10(5):156, MDPI `10.3390/bdcc10050156`.
- Nguyen, Hoang, Tinh & Van (2025). *Efficient chatbot for university admission consultation using large language models*. J. Sci. Technol. — Univ. Da Nang 23(9A), DOI `10.31130/ud-jst.2025.23(9a).329e`.
- *Enhancing Admission Inquiry Responses with Fine-Tuned Models and Retrieval-Augmented Generation* (2026). arXiv:2601.04206.
- Sultan, Bibi, Khan & Din (2026). *CUIConnect: Bridging Students and University Through Smart AI Conversations*. ICACS 2026, IEEE. https://ieeexplore.ieee.org/abstract/document/11433143
- Maqbool et al. (2025). *A Sentence-Level Encoder–Decoder Architecture for Designing an Administrative Roman Urdu Chatbot*. Wiley Applied Computational Intelligence and Soft Computing, DOI `10.1155/acis/4728280`. https://onlinelibrary.wiley.com/doi/10.1155/acis/4728280
- Brohi et al. (2025). *AI-Powered Chatbot for Conversational Understanding in Roman Urdu*. Int. J. Innovations in Science & Technology 7(6):127–138.

### Survey / evaluation
- Dey (2026). *Evaluating Retrieval-Augmented Generation Assistants for Higher-Education Information Services: A Systematic Review of Metrics, Test Sets and Failure Modes*. Zenodo preprint `10.5281/zenodo.23659588`. https://zenodo.org/records/23659588 — 59 studies (53 from 2025–26), only 10 tested on real user questions, 24/38 with ≤100 questions, only 3 reported human-rater agreement.

### Temporal / version-conflict RAG
- Nam et al. (2026). *TimelyRAG: Semantic-Temporal Hybrid Retrieval for Time-Critical QA in Overlapping-Evolving Documents*. Findings of EMNLP 2026, ACL `2026.findings-emnlp.398`; arXiv:2609.11572. https://aclanthology.org/2026.findings-emnlp.398/
- Li et al. (2025). *T-GRAG: A Dynamic GraphRAG Framework for Resolving Temporal Conflicts and Redundancy in Knowledge Retrieval*. arXiv:2508.01680; DOI `10.1145/3746027.3755628`.
- Yang et al. (2026). *Lifecycle Faithfulness for Grounded RAG: Benchmarks, Evaluation, and the Vera-Life Controller*. GroundLM 2026, ACL `2026.groundlm-1.18`. https://aclanthology.org/2026.groundlm-1.18/
- Xu et al. (2024). *Knowledge Conflicts for LLMs: A Survey*. EMNLP 2024. https://aclanthology.org/2024.emnlp-main.486/

### Roman Urdu / multilingual retrieval
- Butt, Varanasi & Neumann (2025). *Roman Urdu as a Low-Resource Language: Building the First IR Dataset and Baseline*. LowResNLP 2025, ACL `2025.lowresnlp-1.9`. https://aclanthology.org/2025.lowresnlp-1.9/ — first Roman Urdu IR dataset; MS MARCO-derived; say "under-resourced, baselines lag", not "lexical baselines fail sharply".
- Zhang et al. (2023). *MIRACL*. TACL. https://aclanthology.org/2023.tacl-1.63/

### Abstention / refusal
- Peng, Choubey, Xiong & Wu (2025). *Unanswerability Evaluation for Retrieval Augmented Generation* (UAEval4RAG). ACL 2025 Long `2025.acl-long.415`; arXiv:2412.12300 — six unanswerable-query categories; metrics **unanswered ratio** and **acceptable ratio**.
- *CiteGuard-RAG* (2026). arXiv:2609.15830 — true refusal rate, false refusal rate, false answer rate.
- *DeclineCraft* (2026). arXiv:2610.28340 — abstention benchmark.

### Table QA / chunking / context sufficiency (verified 31 Dec 2026)
- Zhu et al. (2021). *TAT-QA*. ACL 2021. https://aclanthology.org/2021.acl-long.254/
- *TableRAG: Million-Token Table Understanding with Language Models*. NeurIPS 2024. https://proceedings.neurips.cc/paper_files/paper/2024/hash/88dd7aa6979e352fda7c4952ca8eac59-Abstract.html
- *TableRAG: A Retrieval Augmented Generation Framework for Heterogeneous Document Reasoning* (2025). arXiv:2506.10380 — distinct paper from the NeurIPS 2024 one; always cite full title/year.
- Jimeno Yepes et al. (2024). *Financial Report Chunking for Effective Retrieval Augmented Generation*. arXiv:2402.05131 — evaluated on FinanceBench only (80 docs, 141 questions); TAT-QA only in related work; chunks by structural element types (tables use caption prefix), not "row/header duplication".
- Joren et al. (2025). *Sufficient Context: A New Lens on Retrieval Augmented Generation Systems*. ICLR 2025; arXiv:2411.06037 — stronger models often output incorrect answers instead of abstaining when context is insufficient.
- Roychowdhury et al. (2024). *ERATTA: Extreme RAG for Table To Answers with Large Language Models*. IEEE BigData 2024; arXiv:2405.03963 — enterprise tables-to-answers, multi-LLM routing, hallucination scoring; not admissions/bilingual.
- Es et al. (2023). *RAGAS*. arXiv:2309.15217.
- Bohnet et al. (2022). *Attributed Question Answering*. arXiv:2212.08037.

### Commercial context
- Ivy.ai — campus-wide conversational AI; 700+ deployments claimed. https://www.crunchbase.com/organization/ivy-ai
- Mainstay (formerly AdmitHub) — SMS/chat admissions outreach; Pounce at Georgia State; RCT evidence on enrolment. Comparison: https://www.fullfabric.com/articles/best-ai-software-admissions-teams
- Ocelot/Gravyty, Element451 — conversational AI + CRM. Roundup: https://dbotmaker.io/best/best-higher-education-chatbots

## Key findings from our own AdmissionsQA folder (verified 1 Jan 2027)

- Corpus: 8 web pages + Prospectus 2026 (159 pages) = 9 documents, snapshot 30 Dec 2026; 481 naive flat chunks.
- Prototype chunking: **201 = 161 heading/section/page chunks + 40 hand-curated row-level records**. Most top-1 hits are section/page chunks; the 201 are not all single-row table chunks.
- Test set: 20 hand-written questions — 18 answerable (16 English + 2 Roman Urdu) + 2 unanswerable; 5 conflict probes.
- Retrieval-only results (no LLM; prototype tuned in-sample):
  - evidence in top-1 (answerable n=18): naive 5/18 → prototype 16/18
  - evidence in top-3 (answerable n=18): naive 9/18 → prototype 18/18
  - correct refusals: naive 0/2 → prototype 2/2
  - supported/refused correctly: naive 5/20 → prototype 18/20
  - prototype top-1 breakdown: 14/16 non-Roman-Urdu English + 2/2 Roman Urdu = 16/18; rank-1 misses E2 and DOC1 (both in top-3).
- NUTECH live-source conflicts confirmed: attested photocopies 3 (admissions page) vs 4 (Prospectus 2026 p.63); Engineering eligibility 50%+60% (web) vs 60%+60% (Prospectus p.62); fees 35,000 vs 30,000 admission, 160,000 vs 148,600 semester, 20,000 vs 25,000 security deposit.
- `summary_numbers.json` and `eval_results.json` now agree on the headline retrieval numbers.
- **Not implemented yet:** runtime conflict-flag output. `run_eval.py` has no conflict-flag logic; it uses a recency prior that prefers Fall 2027. Conflicts were discovered manually. Conflict-flagging answer layer is the next milestone.
- **Extraction:** the prototype reads pre-extracted UTF-8 `.txt` snapshots; automated HTML/PDF extraction (pdfplumber/PyMuPDF) is planned, not currently used in the prototype scripts.
- **Current scope boundary:** the refusal rule is heuristic (coverage ≥ 0.35 + regex answer-type check), not calibrated; dense/hybrid retrieval, LLM answers, inline citations and full web UI are planned.

## Claim corrections log (31 Dec 2026)

1. Never say the prototype "catches real conflicts" — say "we discovered real conflicts in NUTECH's live sources; conflict-flagging answer layer is the next milestone."
2. Always describe 5/20 vs 18/20 as "preliminary, retrieval-only, 20 hand-written questions, prototype tuned on the same set, no LLM."
3. Do not set an arbitrary "100% conflict detection" target; report recall on seeded conflicts; use standard refusal metrics (true/false refusal rate, false answer rate) where applicable.
4. Financial Report Chunking: FinanceBench only, not TAT-QA; structural element chunking, not row/header duplication.
5. Sufficient Context: use abstract wording (stronger models often answer instead of abstaining when context is insufficient).
6. UAEval4RAG: metrics are unanswered ratio / acceptable ratio; six unanswerable categories.
7. ERATTA: enterprise table QA context only, not admissions/bilingual.
8. Butt et al. 2025: phrase as Roman Urdu IR under-resourced and baselines lag.
9. Two TableRAG papers: cite full title/year each time.
10. Gap claim must remain "to our knowledge / our review found no public benchmark …", not "nobody has done this."
11. RAGAS numbers 0.893/0.840 from Simiuc & Alexandrescu are not quoted in the deck because the paywalled full text was not read.
12. Say "201 chunks = 161 section/page + 40 hand-curated row records", not "201 single-row table chunks". Most top-1 hits are section/page chunks.
13. Say "rule-based evidence gate/refusal (v1)" for the current threshold; "calibrated" is planned for a development split.
14. Say "source metadata" for implemented retrieval output; "citation-grounded answers/generated citations" are planned with the answer layer.
15. Extraction is currently from pre-extracted text snapshots; pdfplumber/PyMuPDF are planned additions.
16. Correct team spelling in current artefacts: **Muhammad Zaheer, Muhammad Moazzan, Abdullah Iftikhar**. Do not reintroduce Muhamad/Mohamad/Mozzan/Mozan variants.

## Corrected one-line defence answer

> "We are not claiming to invent RAG or BM25. We are addressing a measurable reliability gap in conflicting, table-heavy, English + Roman Urdu university documents. On our preliminary retrieval-only, 20-question pilot, a naive flat-chunk baseline gets 5/20 while our table-aware prototype gets 18/20 — and we discovered real fee, document and eligibility conflicts across NUTECH's own live pages. Conflict-flagging and citation-grounded answers are the next milestone we will evaluate on a held-out real-question benchmark."

## Repo / folder check

Everything admissions-related lives in `C:\.Z\Semester\Semester 7\FYP\AdmissionsQA\`. The duplicate `___Git/This-one` checkout contents and the earlier `Defence_Final` title-defence folder were removed on 1 Jan 2027 after syncing their latest corrected files; the FYP root keeps only shared idea-comparison files and non-admissions decks/scripts. (An empty `___Git/This-one` directory shell remained locked by another process at the time of cleanup and can be deleted once that process releases it; no files remain inside.)
