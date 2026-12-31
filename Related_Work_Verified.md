# Admissions QA — Verified Related Work (search date: 31 Dec 2026)

Scope: metadata and abstracts checked against publisher/index pages on 31 Dec 2026.
Full texts of paywalled papers were not read; claims below are limited to titles,
abstracts and publication records. Re-read any paper before quoting a specific number.

## Closest admissions / university RAG work

| Work | Venue / ID | What it does | Difference from our project |
|---|---|---|---|
| Simiuc & Alexandrescu, 2026 — *Hybrid RAG-Based Conversational Assistant with Adaptive LLM Roulette for University Admissions* | ICSTCC 2026, pp. 152–157, IEEE (doc. 11800974); 21–24 Oct 2026, Iași | Hybrid RAG + adaptive LLM selection for university admissions | No Roman Urdu/code-mixed queries, no table-heavy fee-sum benchmark, no version-conflict arbitration/disclosure, no abstention metric |
| Trienes et al., 2025 — *Marcel: A Lightweight and Open-Source Conversational Agent for University Student Support* | EMNLP 2025 System Demonstrations, ACL `2025.emnlp-demos.13` | Open-source RAG agent for prospective-student admission inquiries (Marburg University) | English/German single-language resources; no Roman Urdu, no fee/merit table benchmark, no document-version conflicts or clause-level refusal metric |
| Nguyen & Quan, 2025 — *URAG: Implementing a Unified Hybrid RAG for Precise Answers in University Admission Chatbots — A Case Study at HCMUT* | arXiv:2501.16276; SOICT/Springer `10.1007/978-981-96-4285-4_7` | Hybrid document + FAQ RAG for HCMUT admissions chatbot, Vietnamese | Single language (Vietnamese), no Roman Urdu, no table/version-conflict/abstention evaluation |
| Tran, Nguyen & Ngo, 2026 — *Optimizing Factuality in Admission Chatbots Through Parent-Child Chunking and Hybrid Search: A Case Study at Can Tho University* | FDSE/ACOMPA 2026; Springer chapter `10.1007/978-981-92-8107-7_31` | Parent-child chunking + hybrid search for an undergraduate admissions RAG chatbot; explicitly motivated by fees, programme codes and quotas breaking naive chunking | Closest to our table/structured-document claim, but Vietnamese only; no Roman Urdu, no cross-version conflict disclosure or refusal/abstention benchmark |
| Thananont & Nookhao, 2026 — *RMUTTOBot: Transforming University Admission Services with a TAG-based RAG LLM Chatbot* | Recent Science and Technology, `10.65411/rst.2026.267581` | TAG-based RAG with dual-source retrieval for university admission services | Thai-language system; no bilingual Roman Urdu, no table/version-conflict/abstention study |
| Stepanov et al., 2026 — *A Three-Tier Hybrid Architecture for an Admissions Dialogue Assistant with Graph-Aware Context Routing* | Big Data and Cognitive Computing 10(5):156, MDPI `10.3390/bdcc10050156` | Deterministic FAQ + hybrid BM25/vector RAG + GraphRAG for complex multi-step admissions questions (including temporal comparisons) | Not Roman Urdu; not a public bilingual benchmark of fee tables, conflict disclosure and evidence-based refusal |
| Nguyen, Hoang, Tinh & Van, 2025 — *Efficient chatbot for university admission consultation using large language models* | J. Sci. Technol. — Univ. Da Nang 23(9A), `10.31130/ud-jst.2025.23(9a).329e` | Semantic retrieval + RAG chatbot for admission consultation (Vietnamese) | Single-language; no table/version-conflict/abstention benchmark |
| arXiv:2601.04206 (2026) — *Enhancing Admission Inquiry Responses with Fine-Tuned Models and Retrieval-Augmented Generation* | arXiv:2601.04206 (v1 Dec 2025) | Fine-tuned LLM + RAG for high-volume admissions inquiries | Single language; no Roman Urdu, no version-conflict/abstention benchmark |
| Sultan, Bibi, Khan & Din, 2026 — *CUIConnect: Bridging Students and University Through Smart AI Conversations* | ICACS 2026, IEEE (doc. 11433143) | Bilingual English/Urdu university support chatbot | Bilingual but no evidence in record of retrieval over fee tables, document-version conflict handling or evidence-based abstention |
| Maqbool et al., 2025 — *A Sentence-Level Encoder–Decoder Architecture for Designing an Administrative Roman Urdu Chatbot* | Wiley Applied Computational Intelligence and Soft Computing, `10.1155/acis/4728280` | Seq2seq Roman Urdu administrative chatbot trained on UET Lahore office data | No retrieval grounding, citations, table/version handling or abstention |
| Brohi et al., 2025 — *AI-Powered Chatbot for Conversational Understanding in Roman Urdu* | Int. J. Innovations in Science & Technology 7(6):127–138 | RAG + GPT-based Roman Urdu conversational chatbot | General Roman Urdu chatbot; not university admissions, no table/version-conflict/abstention protocol |

## Surveys / evaluations

| Work | Venue / ID | Key finding relevant to us |
|---|---|---|
| Dey, 2026 — *Evaluating Retrieval-Augmented Generation Assistants for Higher-Education Information Services: A Systematic Review of Metrics, Test Sets and Failure Modes* | Zenodo preprint, `10.5281/zenodo.23659588` (2026-10-26) | 59 studies across 17 countries, 53 from 2025–2026; only 10 tested on real user questions; 24 of 38 reporting test size used ≤100 questions; only 3 reported human-rater agreement. Supports the need for a measured, reproducible benchmark. |

## Temporal / version-conflict RAG

| Work | Venue / ID | Difference from ours |
|---|---|---|
| Nam et al., 2026 — *TimelyRAG: Semantic-Temporal Hybrid Retrieval for Time-Critical QA in Overlapping-Evolving Documents* | Findings of EMNLP 2026 (ACL `2026.findings-emnlp.398`); arXiv:2609.11572 | Legal/policy evolving documents; ranks by temporal distance; not university fee notices, Roman Urdu, or table-row arithmetic |
| Li et al., 2025 — *T-GRAG: A Dynamic GraphRAG Framework for Resolving Temporal Conflicts and Redundancy in Knowledge Retrieval* | arXiv:2508.01680; ACM CIKM/DOI `10.1145/3746027.3755628` | General temporal GraphRAG; no bilingual admissions benchmark or user-facing conflict disclosure evaluation |
| Yang et al., 2026 — *Lifecycle Faithfulness for Grounded RAG: Benchmarks, Evaluation, and the Vera-Life Controller* | GroundLM 2026 (ACL `2026.groundlm-1.18`) | General versioned-evidence lifecycle benchmark (target-time validity, non-supersession, provenance); not admissions, tables or Roman Urdu |

## Roman Urdu / multilingual IR background

| Work | Venue / ID | Relevance |
|---|---|---|
| Butt, Varanasi & Neumann, 2025 — *Roman Urdu as a Low-Resource Language: Building the First IR Dataset and Baseline* | LowResNLP 2025 (ACL `2025.lowresnlp-1.9`) | First Roman Urdu IR dataset (MS MARCO-derived) + baseline; establishes Roman Urdu retrieval as a real low-resource problem, but not administrative tables/conflicts |
| Zhang et al., 2023 — *MIRACL* | TACL (ACL) | Multilingual retrieval benchmark; not Roman Urdu admissions documents |

## Abstention / refusal metrics

| Work | Venue / ID | Relevance |
|---|---|---|
| Peng et al., 2025 — *Unanswerability Evaluation for Retrieval Augmented Generation* | ACL 2025 Long Papers (`2025.acl-long.415`) | Evaluating RAG rejection of unanswerable queries; useful for defining refusal/abstention metrics |
| *CiteGuard-RAG* (2026) | arXiv:2609.15830 | Uses True Refusal Rate, False Refusal Rate and False Answer Rate; useful metric vocabulary for our RQ4 |
| *DeclineCraft* (2026) | arXiv:2610.28340 | Abstention benchmark; reference for evaluating when to decline |

## Table QA / RAG evaluation background (canonical, cite as method context)

| Work | Venue |
|---|---|
| Zhu et al., 2021 — *TAT-QA* | ACL 2021 |
| *TableRAG: Million-Token Table Understanding with Language Models* | NeurIPS 2024 |
| Es et al., 2023 — *RAGAS* | arXiv:2309.15217 |
| Xu et al., 2024 — *Knowledge Conflicts for LLMs: A Survey* | EMNLP 2024 |

## Chunking / context sufficiency / abstention (verified 31 Dec 2026)

| Work | Venue / ID | What it actually shows | Safe way to cite it |
|---|---|---|---|
| Jimeno Yepes, You, Milczek, Laverde & Li, 2024 — *Financial Report Chunking for Effective Retrieval Augmented Generation* | arXiv:2402.05131 | Chunking by document structural elements (including tables, with table captions as prefix) improves RAG results on financial reports. Dataset: **FinanceBench only** (80 documents, 141 questions). TAT-QA is only mentioned in related work, not evaluated. | "Structure-aware chunking improved RAG on FinanceBench financial reports over flat paragraph chunking." Do not say "FinanceBench/TAT-QA". |
| Joren, Zhang, Ferng, Juan, Taly & Rashtchian, 2025 — *Sufficient Context: A New Lens on Retrieval Augmented Generation Systems* | ICLR 2025; arXiv:2411.06037 | Defines "sufficient context"; shows larger, stronger models often answer incorrectly instead of abstaining when retrieved context is insufficient, while smaller models may hallucinate or over-abstain even with sufficient context. | "When retrieved context is insufficient, LLMs often answer instead of abstaining; sufficient-context classification can improve reliability." Do not say "adding RAG reduces abstention" without reading the exact section. |
| Peng, Choubey, Xiong & Wu, 2025 — *Unanswerability Evaluation for Retrieval Augmented Generation* (UAEval4RAG) | ACL 2025 Long (`2025.acl-long.415`); arXiv:2412.12300 | Taxonomy of six unanswerable-query categories; synthesizes unanswerable requests for any knowledge base; metrics are **unanswered ratio** and **acceptable ratio** (not "acceptable rejection ratio"). | Use UAEval4RAG to justify testing unanswerable query categories and report both answerable accuracy and rejection behaviour. |
| Roychowdhury, Krema, Mahammad, Moore, Mukherjee & Prakashchandra, 2024 — *ERATTA: Extreme RAG for Table To Answers with Large Language Models* | IEEE BigData 2024; arXiv:2405.03963 | Multi-LLM RAG pipeline for enterprise tables-to-answers with structured responses and hallucination scoring; reports >90% confidence over hundreds of queries in enterprise domains. | Method-context citation for enterprise table QA; not admissions or bilingual documents. |

## Bottom line for the gap statement

As of 31 Dec 2026, the closest works cover pieces separately:
- admissions RAG (Simiuc & Alexandrescu 2026; Marcel 2025; URAG 2025; Can Tho 2026; RMUTTOBot 2026; MDPI 2026; arXiv:2601.04206);
- Roman Urdu / Urdu chatbots (Butt et al. 2025; Maqbool et al. 2025; CUIConnect 2026; Brohi et al. 2025);
- temporal/version conflict handling (TimelyRAG 2026; T-GRAG 2025; Vera-Life 2026);
- abstention evaluation (ACL 2025 Unanswerability; CiteGuard-RAG 2026; DeclineCraft 2026).

No public work found that jointly evaluates (i) table-heavy Pakistani university admission documents,
(ii) English/Roman Urdu code-mixed queries, (iii) conflicting official notices with disclosure,
and (iv) evidence-based refusal + office handoff. Use "to our knowledge / our review found no public benchmark",
not "nobody has done this". The Can Tho 2026 chapter is the closest to the table chunking claim and
should be cited explicitly in the proposal and defence.
