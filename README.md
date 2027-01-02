# AdmitIQ: Table-Aware, Citation-Grounded Question Answering for Administrative Documents

> **CampusIQ Platform** — *Your University, One Intelligent Assistant*  
> **AdmitIQ Module** — *Intelligent, Evidence-Grounded Admissions Assistance*

---

## 📌 Project Overview & Academic Focus

**AdmitIQ** is a structure-aware, retrieval-first question answering system engineered to process official university administrative documents in both English and Roman Urdu. Developed as an academic Final Year Project (FYP) for the **National University of Technology (NUTECH)**, AdmitIQ addresses critical limitations in standard RAG architectures—specifically table parsing degradation, cross-document policy contradictions, and hallucinated answers on unanswerable queries.

### Academic FYP Title
> *Table-Aware, Citation-Grounded Question Answering with Calibrated Abstention for English and Roman Urdu Administrative Documents*

Unlike generic unconstrained chatbots, AdmitIQ enforces a **retrieval-first, evidence-grounded paradigm**: answers are generated exclusively from verified, retrieved document chunks. The platform implements automated conflict detection across divergent policy documents, verifies single-digit numeric claims, and provides calibrated refusal with an automated admissions office handoff workflow when source evidence is insufficient.

---

## 🚀 Key System Features

AdmitIQ integrates specialized NLP pipelines and verification mechanisms to maintain absolute fidelity to official institutional sources:

* **Structure-Aware Document Ingestion**: Parses official HTML and PDF documents while preserving section hierarchies, page numbers, effective dates, and self-contained table rows (maintaining column headers).
* **Multilingual & Roman Urdu Normalization**: Handles English, Roman Urdu, and code-mixed queries via a dedicated domain glossary, spelling normalization, and cross-language matching rules.
* **Hybrid Retrieval (RRF)**: Combines probabilistic lexical search (BM25) with dense multilingual vector embeddings, fusing rank lists using Reciprocal Rank Fusion (RRF) with optional recency weighting.
* **Cross-Document Conflict Detection**: Detects divergent fees, eligibility criteria, dates, and required documents across official sources, presenting conflicting figures side-by-side with source provenance rather than silently overwriting older policies.
* **Calibrated Abstention (Refusal)**: Evaluates evidence confidence against a development-set-calibrated threshold, gracefully refusing ungrounded queries to eliminate false answers.
* **Citation & Numeric Claim Verification**: Cross-checks generated text to ensure every inline citation points to a retrieved chunk and validates numeric claims (including single-digit quantities).
* **Admissions Office Handoff**: Automatically drafts pre-filled inquiry emails and provides official contact channels when the system abstains or flags unresolved policy conflicts.

---

## 🏗️ System Architecture & Processing Pipeline

AdmitIQ isolates offline document ingestion, online retrieval/verification, and offline benchmark evaluation into clean, decoupled layers.

```text
+-------------------------------------------------------------------------+
|                       CLIENT LAYER (Mobile-Friendly Web UI)             |
|  [Query Input: EN / Roman Urdu]  [Answer Card + Clickable Citations]    |
|  [Conflict Warning Panel]        [Office Handoff / Email Draft Modal]   |
+------------------------------------+------------------------------------+
                                     | HTTPS (JSON REST API)
                                     v
+-------------------------------------------------------------------------+
|                     APPLICATION / API LAYER (Backend)                   |
|  [API Gateway / Rate Limiter / Secrets Manager (Server-Side Keys)]      |
+------------------------------------+------------------------------------+
                                     |
        +----------------------------+----------------------------+
        |                                                         |
        v                                                         v
+-------------------------------+         +-------------------------------+
|   OFFLINE INGESTION PIPELINE  |         |    ONLINE QA & VERIFICATION   |
| 1. HTML / PDF Extractor       |         | 1. Roman Urdu Normalizer &    |
| 2. Table-Row & Section Parser |         |    Glossary / Spell Handler   |
| 3. Provenance & Date Tagger   |         | 2. Hybrid Retriever:          |
| 4. Dual Indexer:              |         |    BM25 + Multilingual Dense  |
|    - BM25 Inverted Index      |         |    -> Reciprocal Rank Fusion  |
|    - Dense Vector Index       |         | 3. Conflict Detector          |
+---------------+---------------+         | 4. Abstention Gate (Calib.)   |
                |                         | 5. Optional Groq Generator    |
                v                         | 6. Citation & Numeric Checker |
+-------------------------------+         | 7. Office Handoff Builder     |
|     DATA & INDEX STORAGE      |<--------+---------------+---------------+
| - Raw Official Docs (NUTECH)  |                         |
| - Structured Chunks & Tables  |                         v (External HTTPS)
| - BM25 Index & Vector Store   |         +-------------------------------+
| - Office Contact Directory    |         |     Groq Inference API        |
+---------------+---------------+         | (Optional Grounded Synthesis) |
                ^                         +-------------------------------+
                |
+---------------+---------------------------------------------------------+
|                 EVALUATION & ABLATION HARNESS (Offline)                 |
|  [Frozen v2.0 Dev/Test Benchmark] -> [Metrics: Support@k, Faithfulness, |
|   Conflict P/R, False-Answer Rate, Latency & Token Cost Logger]         |
+-------------------------------------------------------------------------+
```

### Strategic Scoping & Conflict Resolution Rules
1. **Separation of Retrieval & Generation**: Groq LLM generation operates purely as an optional synthesis layer. The system remains fully functional in extractive-only mode.
2. **Conflict Scoping Rule**: Discrepancies are flagged as conflicts only when two claims share the same entity scope (e.g., BS Computer Science) and attribute (e.g., admission fee) but present divergent values. This prevents false alarms across different academic programs.
3. **Single-Digit Numeric Safety**: Quantities such as minimum required subject counts, program duration in years, or document copy counts are verified with the same strict validation applied to fee figures.

---

## 🗺️ System Roadmap & Milestone Progression

The project is structured into three distinct phases. **Phase 2 (v2.5) forms the hard academic boundary for the degree thesis.** Subsequent phases transition the admissions QA system into the broader **CampusIQ** platform.

The following master roadmap table summarizes the version history, target deliverables, and status across all phases:

| Version | Milestone Name | Core Deliverables & Scope Focus | Development Status |
| :--- | :--- | :--- | :--- |
| **v0.0** | Basic Retrieval Baseline | Initial NUTECH document collection; flat chunking; basic BM25 retrieval baseline. | Completed / Frozen |
| **v1.0** | Structure-Aware QA | Section & table-row chunking across 9 NUTECH docs; Roman Urdu glossary; recency weighting; pilot eval (18/20). | Completed / Frozen |
| **v1.5** | Full-Stack Web Prototype | Web UI integration; backend REST API; optional Groq synthesis; clickable citation cards; basic refusal gate. | Stabilizing |
| **v2.0** | Verified Evaluation Benchmark | Frozen 50–100 question benchmark (≥25% Roman Urdu, dual-annotated); baseline evaluation on frozen v1.0. | **Next Milestone** |
| **v2.1** | Automated Processing | Automated HTML/PDF table-row extraction; provenance metadata; validation against 40 gold table rows. | Core FYP Deliverable |
| **v2.2** | Hybrid Retrieval System | Dense multilingual vector search + BM25; Reciprocal Rank Fusion (RRF); enhanced Roman Urdu normalizer. | Core FYP Deliverable |
| **v2.3** | Conflict Detection Engine | Scoped cross-document conflict detection (fees, dates, eligibility); side-by-side discrepancy warning UI. | Core FYP Deliverable |
| **v2.4** | Grounded Generation & Abstention | Dev-set-calibrated refusal thresholds; single-digit numeric checking; citation validation; office email handoff. | Core FYP Deliverable |
| **v2.5** | Final FYP Product & Thesis | Mobile-responsive web UI; secure backend deployment; latency/cost SLAs; full ablation suite & thesis defense. | **Core FYP Target Boundary** |
| **v3.0** | Multi-University Architecture | Tenant isolation; institution-specific ingestion pipelines; configurable terminology and policy metadata. | Future Platform Extension |
| **v3.1** | Campus Information Directory | Structured database for university offices, departments, room metadata, contacts, and working hours. | Future Platform Extension |
| **v3.2** | 2D Campus Map & Directions | Interactive 2D map interface; building markers; room/department search; walking route calculation. | Future Platform Extension |
| **v3.3** | 3D Indoor Navigation | 3D campus building models (Three.js/Blender); floor-to-floor indoor pathfinding via spatial graphs. | Future Platform Extension |
| **v3.4** | WhatsApp Integration | WhatsApp Business API connector; automated Q&A; user-consented notifications; human-office handoff. | Future Platform Extension |
| **v3.5** | Voice & Student Services | Urdu/English STT/TTS voice interaction; student portal & ERP integrations for personalized services. | Future Platform Extension |

---

### Detailed Phase Breakdown

#### Phase 1: Research Foundation (v0.0 – v1.5)
* **v0.0 (Basic BM25 Baseline)**: Established the initial baseline using flat text chunking and BM25 lexical ranking over initial NUTECH admission pages.
* **v1.0 (Structure-Aware Admissions QA)**: Implemented section-aware and table-row-aware chunking over 9 official NUTECH documents. Introduced an initial Roman Urdu glossary and recency weighting. Recorded a 20-question pilot score of 18/20 (Support@1: 16/18, Support@3: 18/18).
* **v1.5 (Full-Stack Prototype)**: Built the interactive web interface, connected the Python backend, integrated optional Groq generation, and added clickable evidence citations and basic refusal logic.

#### Phase 2: Research & Evaluation (v2.0 – v2.5) — Core FYP Boundary Target
* **v2.0 (Verified Evaluation Benchmark)**: Constructing a frozen, dual-annotated benchmark dataset of 50–100+ questions. Includes ≥25% Roman Urdu queries, multi-row table queries, conflicting policy pairs, and unanswerable questions. Serves as the frozen evaluation harness.
* **v2.1 (Automated Document Processing)**: Automating HTML and PDF extraction with metadata preservation (effective dates, section paths, page numbers). Extraction outputs are benchmarked against 40 manually curated gold table rows.
* **v2.2 (Hybrid Retrieval & Ranking)**: Implementing Reciprocal Rank Fusion (RRF) to merge BM25 and multilingual dense vector embeddings, paired with query normalization for Roman Urdu spelling variants.
* **v2.3 (Document Conflict Detection)**: Developing rule-based and NLI conflict detectors to flag divergent figures across documents, rendering side-by-side comparison tables without overwriting older sources.
* **v2.4 (Grounded Generation & Abstention)**: Tuning refusal thresholds on the dev set, enforcing single-digit numeric claim checks, verifying inline citations, and providing pre-filled inquiry email drafts for admissions office handoff.
* **v2.5 (Final FYP Product & Thesis)**: Completing the responsive mobile UI, securing server-side API credentials, evaluating system latency and token costs, running full ablation studies, and publishing the degree thesis.

#### Phase 3: Platform Extensions (v3.0 – v3.5) — CampusIQ Vision
* **v3.0 (Multi-University Architecture)**: Generalizing the core ingestion and retrieval engine to support multi-tenant university deployment with isolated indexes.
* **v3.1 (Campus Directory)**: Introducing a structured relational database for campus offices, faculty rooms, labs, working hours, and contact metadata.
* **v3.2 (2D Map & Directions)**: Rendering interactive 2D campus maps with building locations and outdoor walking routes.
* **v3.3 (3D Indoor Navigation)**: Building 3D architectural models and graph-based indoor pathfinding for complex campus buildings.
* **v3.4 (WhatsApp Assistant)**: Connecting the grounded Q&A backend to the WhatsApp Business API for direct messaging support.
* **v3.5 (Voice & ERP Integration)**: Supporting speech-to-text / text-to-speech in Urdu and English alongside secure student portal API integration.

---

## 📊 Evaluation & Benchmark Schema

The **v2.0 benchmark suite** establishes a rigorous evaluation harness for measuring retrieval accuracy, citation faithfulness, and abstention reliability.

```json
{
  "query_id": "q_nutech_bmk_042",
  "query_text": "BS CS ki per semester tuition fee kitni hai aur kya last year se change hui hai?",
  "language": "roman_urdu",
  "category": "conflict",
  "split": "test",
  "gold_answer": "Fee Structure 2025 lists BS CS tuition fee as PKR 145,000 per semester, whereas Prospectus 2024 listed PKR 130,000.",
  "gold_evidence_ids": [
    "nutech_ug_2025_p04_t02_r03",
    "nutech_ug_2024_p06_t01_r02"
  ],
  "annotator_status": "agreed"
}
```

### Key Performance Metrics & Targets
* **Support@k (Retrieval Accuracy)**: Target Support@1 ≥ 85% and Support@3 ≥ 95% across English and Roman Urdu queries.
* **Citation Faithfulness**: 100% of generated claims must map directly to retrieved chunk IDs (zero hallucinated citations).
* **Conflict Precision & Recall**: Scoped detection of genuine policy contradictions across fee structures and prospectus versions.
* **Abstention F1 Score**: Maximum refusal accuracy on out-of-scope or ungrounded queries.
* **End-to-End Latency SLA**: Sub-3-second p95 latency for query processing, verification, and grounded answer synthesis.

---

## 🛠️ Repository Layout & Local Setup

```text
admitiq/
├── data/
│   ├── raw_documents/          # Official NUTECH HTML and PDF files
│   ├── processed_chunks/       # Structured section & table-row JSON records
│   └── benchmark_v2.0/         # Frozen dev and test evaluation datasets
├── src/
│   ├── ingestion/              # PDF/HTML parsers & metadata extractors (v2.1)
│   ├── preprocessor/           # Roman Urdu normalizer & glossary mapper
│   ├── retrieval/              # BM25, Dense Vector, and RRF rankers (v2.2)
│   ├── verification/           # Conflict detector (v2.3) & Abstention gate (v2.4)
│   ├── generator/              # Groq API client & prompt wrappers
│   └── api/                    # REST API backend & endpoint handlers
├── web/                        # Responsive web UI frontend (React/Vite)
├── tests/                      # Unit tests & evaluation benchmark harness
└── requirements.txt            # Python dependencies
```

### Installation & Execution

1. **Environment Setup**:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

2. **Configure Server Environment**:
   Set required server-side environment variables for API credentials and service endpoints in your local environment.

3. **Run Ingestion & Build Retrieval Index**:
   ```bash
   python -m src.ingestion.build_index --data_dir data/raw_documents
   ```

4. **Launch API Backend & Frontend Web UI**:
   ```bash
   # Launch REST API server
   uvicorn src.api.main:app --reload --port 8000

   # Launch Web UI (in separate terminal)
   cd web && npm run dev
   ```

5. **Execute Benchmark Evaluation Suite**:
   ```bash
   python -m tests.run_benchmark --benchmark_path data/benchmark_v2.0/test_set.json
   ```

---

## 📜 License & Academic Attribution

Developed as an academic Final Year Project for the **National University of Technology (NUTECH)**. Enforces strict structure-aware retrieval, conflict detection, and evidence-grounded generation.
