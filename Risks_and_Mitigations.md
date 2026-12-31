# Risk Register & Mitigation Plan — University Information Assistant

**Project:** University Information Assistant (NUTECH Admissions QA core; English + Roman Urdu)  
**Register date:** 31 Dec 2026  
**Status:** Formally structured risk + solution register for the FYP / SRS.

**Owners:** `PL` = Project Lead / Architecture · `AB` = AI & Backend developer · `FE` = Frontend & Information member · `ALL` = whole team.

**Ratings:** Likelihood `L` and Impact `I` are High / Medium / Low; Severity is derived from those two.

---

## Top critical risks (quick view)

1. **No access to reliable university data** (R01)
2. **Outdated or conflicting official information** (R02, R03)
3. **AI generating incorrect answers** (R06)
4. **Scope becoming too large** (R37)
5. **Unequal team contribution / one-person dependency** (R34, R35)
6. **Incorrect Roman Urdu retrieval** (R08)
7. **Weak research evaluation** (R27–R32)
8. **Incorrect room and campus information** (R15, R19)
9. **PDF extraction errors** (R04)
10. **API dependency and cost** (R12, R13)

---

## A. Data-related risks (R01–R05)

| ID | Risk | L | I | Severity | Mitigation / solution | Owner |
|---|---|---|---|---|---|---|
| R01 | Access to official university documents may be incomplete or unavailable | M | H | High | Start with publicly available official documents; request internal documents with permission; maintain an approved-source list with dates | PL / ALL |
| R02 | Outdated information is returned (e.g., last year's fee) | H | H | Critical | Store publication date, effective date, admission cycle and document status; prefer the latest **applicable** document, not merely the newest uploaded file | AB / PL |
| R03 | Official documents conflict (fees, deadlines, eligibility, photocopy counts) | H | H | Critical | Priority rules by effective date; show both values with citations; flag unresolved conflicts for human verification; maintain a conflict register | AB / PL |
| R04 | PDF extraction errors (tables, columns, scanned pages, formatting) | H | H | High | Table-aware extraction; OCR where needed; manually verify important fee/eligibility tables; gold numerical values in the test set | AB |
| R05 | Incomplete information (missing room numbers, contacts, updated roadmaps) | M | M | Medium | Identify unavailable information clearly; provide a route to the responsible office; do not guess | FE / AB |

## B. AI and technical risks (R06–R14)

| ID | Risk | L | I | Severity | Mitigation / solution | Owner |
|---|---|---|---|---|---|---|
| R06 | AI hallucination invents a fee, room, requirement or contact | H | H | Critical | RAG with strict evidence-based prompting; answer validation; three-level response policy (below); refuse when evidence is insufficient | AB |
| R07 | Incorrect document retrieval — fluent answer from the wrong source | H | H | Critical | Test retrieval independently; hybrid keyword + semantic search; metadata filters (programme, cycle, document type); top-k evidence checks | AB |
| R08 | Roman Urdu understanding — same query spelled many ways (`kya`/`kia`/`kitha`, `fee`/`fees`, etc.) | H | H | High | Multilingual embeddings; query normalization/spelling glossary; evaluation set with multiple Roman Urdu variants; per-language reporting | AB / PL |
| R09 | Urdu-script support adds language/processing challenges | M | M | Medium | Treat Urdu script as an extension after English + Roman Urdu work reliably | AB |
| R10 | Context loss in follow-ups ("What about hostel?") | M | M | Medium | Conversation history + context-aware query reformulation; test multi-turn follow-ups | AB / FE |
| R11 | Incorrect citations — cited document does not support the answer | M | H | High | Display exact document, page and section; validate claim evidence; score citation correctness separately from answer correctness | AB / FE |
| R12 | Model/provider dependency — pricing, rate limits, unavailable API | M | H | High | Keep LLM layer replaceable; avoid dependence on one provider; have an offline/no-LLM fallback for core demo | AB |
| R13 | Slow responses and API costs from retrieval + generation steps | M | M | Medium | Cache common questions; optimize retrieval; measure latency and cost per query; hard budget cap | AB |
| R14 | Prompt injection through uploaded/malicious documents | M | H | High | Treat retrieved documents as untrusted evidence, not instructions; restrict tool access; validate uploaded files; never expose credentials | AB |

## C. Campus-related risks (R15–R19)

| ID | Risk | L | I | Severity | Mitigation / solution | Owner |
|---|---|---|---|---|---|---|
| R15 | Incorrect room/office directions | H | H | High | Verified campus directory with building, floor, room number, responsible department and contact; single source of truth | FE |
| R16 | Campus map accuracy — construction, moved offices, blocked entrances | M | H | High | Start with verified static locations; add an administrator update mechanism; date-stamp every entry | FE |
| R17 | Live parking availability cannot be known without cameras/sensors/reliable reporting | H | H | High | Provide parking-zone information and static directions only; treat live occupancy detection as future work | ALL |
| R18 | Academic roadmap errors after curriculum/prerequisite changes | M | H | High | Use approved curriculum documents; label as general guidance, not official academic advising; include revision date | FE / PL |
| R19 | Wrong office referral (admissions vs examinations vs accounts) | M | H | High | Verified issue-to-office mapping with responsibilities and contact details; escalate when mapping is unclear | FE |

## D. Privacy, security and ethical risks (R20–R25)

| ID | Risk | L | I | Severity | Mitigation / solution | Owner |
|---|---|---|---|---|---|---|
| R20 | Collection/exposure of personal information | M | H | High | Collect minimum necessary information; no CNIC/passwords/admission credentials; anonymize any query logs | ALL |
| R21 | Conversation-history storage exposing private questions | M | H | High | Retention limits; access controls; no personal data retained by default | AB |
| R22 | Unauthorized access to internal documents | L | H | High | Role-based access; only approved documents in the indexed corpus; future integration read-only and university-approved | AB / PL |
| R23 | Malicious file uploads (malware, prompt injection) | L | H | Medium–High | File validation; sandboxed processing; uploaded documents not treated as instructions; admin-only uploads in production | AB |
| R24 | Incorrect sensitive guidance leads to costly student decisions | M | H | High | Official sources only; human escalation; clear disclaimer; answer-refusal policy when evidence is weak | ALL |
| R25 | Misleading AI identity — users think they are talking to an official human | M | M | Medium | Clearly disclose "AI assistant"; show sources; provide office handoff | FE |

## E. Research and FYP-evaluation risks (R26–R33)

| ID | Risk | L | I | Severity | Mitigation / solution | Owner |
|---|---|---|---|---|---|---|
| R26 | RAG is already established — a basic RAG chatbot is not novel | H | M | High | Identify a measurable technical contribution: bilingual version-aware retrieval + evidence validation + benchmark ablation; frame as a research study, not just a product | PL |
| R27 | No proper test dataset | H | H | Critical | Build a question-answer benchmark (target 50–100; pilot currently 20) from official documents with reference answers | PL / AB |
| R28 | Only testing our own hand-written questions (bias) | H | H | High | Include realistic applicant questions (consented/anonymized); hold out test split; do not tune on test; report all limitations | PL |
| R29 | No baseline comparison — improvements cannot be shown | M | H | High | Compare: basic RAG → hybrid retrieval → Roman Urdu normalization → version-aware + evidence validation; report each configuration | AB / PL |
| R30 | Weak Roman Urdu evaluation — language feature becomes a marketing claim | H | H | High | Test multiple spelling variants; separate Roman Urdu score; at least ~25% Roman Urdu questions in the expanded benchmark; report honestly | AB |
| R31 | No ground-truth answers — accuracy becomes unreliable | M | H | High | Reference answers verified against official documents; two annotators; adjudicate disagreements with the source | PL |
| R32 | No error analysis — failures unexplained | M | M | Medium | Categorize retrieval, language, table extraction, version and generation failures; write per-question failure table | AB / PL |
| R33 | Overclaiming innovation / claiming features not built | H | H | High | Claims proportional to results; use qualified wording ("to our knowledge / our review found no public benchmark"); mark conflict flags/citations as planned until implemented | PL |

## F. Project management and team risks (R34–R42)

| ID | Risk | L | I | Severity | Mitigation / solution | Owner |
|---|---|---|---|---|---|---|
| R34 | One-person dependency — most work falls on one member | H | H | High | Distribute independent modules; shared repository; define interfaces; cross-train | PL |
| R35 | Member inactivity or unequal contribution | H | H | High | Weekly deliverables and demos; assign small, measurable tasks; follow up early rather than at deadline | PL |
| R36 | Integration problems between separately developed modules | M | H | High | Define API contracts/data schemas early; integrate every week; end-to-end smoke test | PL / AB |
| R37 | Scope creep — too many features, nothing completed | H | H | Critical | Freeze MVP scope; new feature only by removing/delaying another; maintain Core / Secondary / Future table | PL |
| R38 | Late supervisor feedback causes redesign | M | H | High | Show progress regularly; get scope/title confirmation early in writing | PL |
| R39 | Time shortage — testing/documentation neglected | H | H | High | Weekly milestones; evaluation harness before UI polish; phase-gate reviews | PL |
| R40 | Unequal technical skills | M | M | Medium | Assign tasks based on capability; pair-program/training; keep critical work with capable members | PL |
| R41 | Poor documentation — report doesn't match implementation | M | M | Medium | Document as development proceeds; shared README, decision log, reproducible commands | ALL |
| R42 | Dependency on one developer's laptop or account | M | H | High | Shared GitHub repository; setup instructions; no single personal API key/account in critical path | ALL |

## G. Deployment and real-world adoption risks (R43–R52)

| ID | Risk | L | I | Severity | Mitigation / solution | Owner |
|---|---|---|---|---|---|---|
| R43 | University does not officially adopt the system | M | M | Medium | Build a standalone demonstrator first; seek feedback; don't make adoption a project success criterion | PL |
| R44 | Staff do not update documents / no content owner | M | H | High | Admin upload + document-expiry workflow (future); show update dates; single approved-source list | PL / FE |
| R45 | Students prefer asking people | M | M | Medium | Faster answers, clear citations, easy verification; avoid friction | FE |
| R46 | Low internet connectivity | M | M | Medium | Lightweight frontend; graceful error handling; minimal assets | FE |
| R47 | Server downtime / hosting failure | L | M | Medium | Monitoring, backups, recovery plan; static demo fallback | AB |
| R48 | Large document collection overwhelms retrieval | M | M | Medium | Metadata filtering; efficient indexing; top-k evidence; chunk-size tuning | AB |
| R49 | Different departments/offices use different terminology | M | M | Medium | University-specific terminology dictionary; alias list; office-owned definitions | AB / PL |
| R50 | Accessibility issues (mobile, screen readers, readability) | M | M | Medium | Mobile-friendly interface; readable font sizes; simple language; test with users | FE |
| R51 | Poor user experience — users cannot find/trust answers | M | M | Medium | Test with actual students/prospective applicants; clear citations; simple chat flow | FE |
| R52 | No maintenance after FYP | H | M | High | Setup/maintenance documentation; admin guide; handover package | ALL |

## H. Risks in additional features (H01–H07)

| ID | Feature / risk | L | I | Severity | Recommendation / solution | Owner |
|---|---|---|---|---|---|---|
| H01 | 8-semester roadmap — curriculum/prerequisite changes can make it wrong | M | H | High | Extension only; use approved curriculum documents; revision date; flag as guidance | FE |
| H02 | Career guidance — AI may recommend unsuitable paths | M | H | Medium–High | General, source-backed guidance only; no personalised guarantees; human advising referral | ALL |
| H03 | Orientation guidance — changes every semester | M | M | Medium | Include verified orientation notices with dates; update ownership | FE |
| H04 | Campus navigation — incorrect maps/room locations | M | H | High | Static verified directions first; administrator update mechanism; no live navigation promise | FE |
| H05 | Parking — no real-time occupancy data | H | H | High | Future extension only; static parking-zone info if official; no live availability claim | ALL |
| H06 | Blood availability — real-time hospital inventory/emergency reliability | H | H | High | Separate project; do not add to this FYP; requires hospital/blood-bank coordination | PL |
| H07 | Sign-language recognition — dataset quality, accuracy, real-time processing | M | H | Medium–High | Separate project; not in this FYP | PL |

## I. Project-specific additional risks (X01–X09)

| ID | Risk | L | I | Severity | Mitigation / solution | Owner |
|---|---|---|---|---|---|---|
| X01 | The retrieval prototype has no runtime conflict-flag output; claiming "catches conflicts" is false | H | H | High | State that conflicts were discovered manually; runtime conflict flagging is the next milestone; keep this in speaker notes/slides | AB / PL |
| X02 | Evaluation numbers inconsistent across summary files (earlier: 16/18 vs 14/18) | M | H | High | Single source-of-truth evaluation script; reconcile `summary_numbers.json` vs `eval_results.json`; archive results; verify before reporting | AB |
| X03 | Arbitrary "100% conflict detection" target unrealistic | M | M | Medium | Replace with recall on seeded conflicts; choose thresholds from development data; report limitations | PL / AB |
| X04 | Quoting numbers/metrics from paywalled papers without reading full text | M | H | High | Quote only verified titles/abstracts; do not quote RAGAS 0.893/0.840 etc. until full text is read; keep `Related_Work_Verified.md` as source of truth | PL |
| X05 | LLM nondeterminism / non-reproducible results | M | M | Medium | Pin model/version/temperature; store prompts/outputs; multiple runs; report variability | AB |
| X06 | Demo/laptop/network failure at presentation | M | M | Medium | Offline cached outputs; screenshots; PDF + PPTX backups; local copy of data; test presentation laptop beforehand | ALL |
| X07 | Prototype tuned on the same test set (overfitting/leakage) | H | H | High | Hold-out test split; tune only on dev set; report current 18/20 as preliminary/in-sample only | AB / PL |
| X08 | Real applicant data collected without proper consent/anonymization | M | H | High | Consent; anonymize; no names/phones/CNIC; retention limit; collect only what evaluation needs | PL |
| X09 | Out-of-scope promises (merit-list tracking, live seat status, student login, Odoo, QR portal) creep into claims | M | H | High | Keep explicit Future/Out-of-scope list; put merit tracker, login, Odoo and parking/blood in future work; no claim of implementation | PL |

---

## J. Solution design controls for accuracy and handoff

These are the **solutions** that control the answer/abstention risks (R06, R07, R11, R24, R33).

### Three-level response policy

1. **Level 1 — Verified answer (high confidence):** retrieve official evidence, answer, show document + page/section + effective date.
2. **Level 2 — Guided assistance (insufficient information):** explain what is missing, say what could not be verified, and tell the student what information/office is needed.
3. **Level 3 — Human handoff (cannot verify / personal case):** identify the appropriate office, provide verified contact details/room if available, and optionally generate a **draft email** for the student.

### Email-draft handoff

- The student asks a question; the assistant identifies the responsible department (e.g., Accounts Office).
- It offers a **suggested email draft** with a clear subject and message.
- The **student reviews, edits and sends** the email independently.
- The system **does not send email automatically**, does not request email-account permissions, and does not forward personal data.

### Explain the refusal

Instead of only "I don't know", the system says:

> "I couldn't verify the latest hostel fee from the available official documents. Please contact the hostel administration before making a payment."

### Project requirement

> **The system shall prioritise factual accuracy and verified university information over response coverage. When sufficient supporting evidence is unavailable, it shall communicate uncertainty and provide an appropriate human-support channel.**

### Version-conflict handling rule

- Every document chunk carries: **source, publication date, effective date/applicable cycle, document type and status**.
- For conflicting official values, prefer the **newest applicable** official notice but **show the older value** and note the conflict; direct the user to the admissions office when the conflict is unresolved.
- Do not silently pick one value; do not claim runtime conflict flagging is implemented until it is built and tested.

### Verification gate for answers

- Answer only from retrieved evidence.
- Show the exact source (document, page/section, effective date).
- Validate that each claim is supported by the cited chunk; otherwise refuse/handoff.
- Measure answer correctness, retrieval quality, citation correctness, Roman Urdu performance, refusal accuracy and document freshness separately.
- Evaluate on a held-out set and report limitations honestly.
