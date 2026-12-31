"""Build the consolidated defence deck from the 14-slide title-defence deck.

Reads the existing deck, keeps its template and backup literature slides,
corrects status/claim wording, adds the preliminary pilot results slide and
one backup slide on the pilot protocol, and writes a new PPTX.
"""
from __future__ import annotations

from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt

ROOT = Path(r"C:\.Z\Semester\Semester 7\FYP\AdmissionsQA")
OUT = Path(r"C:\.Z\Semester\Semester 7\FYP\Defence_Final")
SRC = ROOT / "University Information Assistant — FYP Title Defence.pptx"
DST = OUT / "Reliability-Aware Admissions QA — Title Defence FINAL.pptx"

WHITE = RGBColor(0xFF, 0xFF, 0xFF)
INK = RGBColor(0x1C, 0x19, 0x17)
BODY = RGBColor(0x44, 0x40, 0x3C)
MUTED = RGBColor(0x57, 0x53, 0x4E)
INDIGO = RGBColor(0x31, 0x2E, 0x81)
BORDER = RGBColor(0xE7, 0xE5, 0xE4)
BG = RGBColor(0xFA, 0xFA, 0xF9)


def find_shape(slide, pred):
    for sh in slide.shapes:
        if sh.has_text_frame and pred(sh.text_frame.text.strip()):
            return sh
    raise KeyError("shape not found")


def set_runs(shape, texts, size=None):
    """Replace the runs of the first paragraph, cloning formatting."""
    p = shape.text_frame.paragraphs[0]
    runs = p.runs
    if not runs:
        r = p.add_run()
        r.text = texts[0]
        runs = p.runs
    while len(runs) < len(texts):
        new_r = __import__("copy").deepcopy(runs[-1]._r)
        p._p.append(new_r)
        runs = p.runs
    for r, t in zip(runs, texts):
        r.text = t
        if size is not None:
            r.font.size = Pt(size)
    for r in runs[len(texts):]:
        r._r.getparent().remove(r._r)


def add_tb(slide, x, y, w, h, lines, color=BODY, font="Inter", space_after=3,
           size=11, bold=False, align=None):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    for i, item in enumerate(lines):
        if isinstance(item, tuple):
            text, sz, bd = item
        else:
            text, sz, bd = item, size, bold
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.space_after = Pt(space_after)
        if align is not None:
            p.alignment = align
        r = p.add_run()
        r.text = text
        r.font.name = font
        r.font.size = Pt(sz)
        r.font.bold = bd
        r.font.color.rgb = color
    return tb


def add_table(sl, headers, rows, col_widths, top=1.72, header_h=0.42, row_h=0.72,
              body_size=9.8, header_size=10.8):
    from pptx.enum.text import MSO_ANCHOR

    nrows = len(rows) + 1
    total_h = header_h + row_h * len(rows)
    gf = sl.shapes.add_table(nrows, len(headers), Inches(0.67), Inches(top),
                             Inches(sum(col_widths)), Inches(total_h))
    tbl = gf.table
    for i, w in enumerate(col_widths):
        tbl.columns[i].width = Inches(w)
    tbl.rows[0].height = Inches(header_h)
    for ri in range(1, nrows):
        tbl.rows[ri].height = Inches(row_h)
    for ri, row in enumerate([headers] + rows):
        for ci, text in enumerate(row):
            cell = tbl.cell(ri, ci)
            cell.fill.solid()
            cell.fill.fore_color.rgb = INDIGO if ri == 0 else WHITE
            cell.margin_left = cell.margin_right = Inches(0.07)
            cell.margin_top = cell.margin_bottom = Inches(0.03)
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            tf = cell.text_frame
            tf.word_wrap = True
            p = tf.paragraphs[0]
            p.space_after = Pt(0)
            p.space_before = Pt(0)
            r = p.add_run()
            r.text = text
            r.font.name = "Inter"
            if ri == 0:
                r.font.size = Pt(header_size)
                r.font.bold = True
                r.font.color.rgb = WHITE
            else:
                r.font.size = Pt(body_size)
                r.font.bold = (ci == 0)
                r.font.color.rgb = INK if ci == 0 else BODY
    return tbl


prs = Presentation(SRC)
S = list(prs.slides)

# ---------- Slide 1: title ----------
s1 = S[0]
set_runs(find_shape(s1, lambda t: t.startswith("University Information Assistant")),
         ["Reliability-Aware Multilingual University Admissions Question Answering System"])
set_runs(find_shape(s1, lambda t: t.startswith("Admissions & Campus Information")),
         ["NUTECH Admissions Documents in English & Roman Urdu • BS Computer Science, Section CS-23A"])

# ---------- Slide 3: problem statement ----------
s3 = S[2]
set_runs(find_shape(s3, lambda t: t.startswith("How can a grounded assistant")),
         ["How can retrieval and evidence validation keep admissions answers reliable across tables, English–Roman Urdu queries and conflicting versions?"],
         size=15.0)
set_runs(find_shape(s3, lambda t: t.startswith("High Stakes:")),
         ["High Stakes:", " A wrong fee or deadline can cost a place."])
set_runs(find_shape(s3, lambda t: t.startswith("Roman Urdu Gap:")),
         ["Roman Urdu:", " Informal spellings and code-mixing challenge retrieval."])
set_runs(find_shape(s3, lambda t: t.startswith("Broken Tables:")),
         ["Broken Tables:", " Flat chunks split fee and eligibility rows."])
set_runs(find_shape(s3, lambda t: t.startswith("Silent Conflicts:")),
         ["Silent Conflicts:", " Official pages disagree across document versions."])
set_runs(find_shape(s3, lambda t: t.startswith("Campus Info Gap:")),
         ["Unsupported Answers:", " Models answer without sufficient evidence."])

# ---------- Slide 4: aim and objectives ----------
s4 = S[3]
set_runs(find_shape(s4, lambda t: t.startswith("Aim:")),
         ["Aim:", " Develop and evaluate a reliability-aware QA system over NUTECH admissions documents in English and Roman Urdu — with table-aware retrieval, version awareness and evidence-based abstention."])
set_runs(find_shape(s4, lambda t: t.strip() == "1. Table Parsing"), ["1. Table Retrieval"])
set_runs(find_shape(s4, lambda t: t.strip() == "Preserve headers and version metadata."),
         ["Section + row chunks preserve structure."])
set_runs(find_shape(s4, lambda t: t.strip() == "2. Hybrid Retriever"), ["2. Roman Urdu"])
set_runs(find_shape(s4, lambda t: t.strip() == "BM25 plus multilingual dense embeddings."),
         ["Glossary-based query expansion (v1)."])
set_runs(find_shape(s4, lambda t: t.strip() == "3. Conflict Check"), ["3. Conflict Handling"])
set_runs(find_shape(s4, lambda t: t.strip() == "Planned: flag conflicts; cite newest date."),
         ["Planned: detect & disclose conflicting values."])
set_runs(find_shape(s4, lambda t: t.strip() == "4. Safe Abstention"), ["4. Evidence Refusal"])
set_runs(find_shape(s4, lambda t: t.strip() == "Refuse politely when confidence drops."),
         ["Coverage + answer-type rule (v1); calibrate later."])
set_runs(find_shape(s4, lambda t: t.strip() == "5. Evaluation Set"), ["5. Evaluation Set"])
set_runs(find_shape(s4, lambda t: t.strip() == "50–100 verified multilingual test queries."),
         ["50–100 verified queries; held-out test split."])
set_runs(find_shape(s4, lambda t: t.strip() == "6. Campus Info"), ["6. Answer Layer"])
set_runs(find_shape(s4, lambda t: t.strip() == "Office/room lookup + 8-semester roadmap (secondary)."),
         ["Planned: evidence-grounded answers + citations."])

# ---------- Slide 6: four levers / status ----------
s6 = S[5]
set_runs(find_shape(s6, lambda t: t.strip() == "CORE INNOVATION"), ["CORE APPROACH"])
set_runs(find_shape(s6, lambda t: t.strip() == "Proposed Solution Features"),
         ["Reliability Levers & Prototype Status"])
set_runs(find_shape(s6, lambda t: t.strip() == "Table-Aware"), ["Table-Aware"])
set_runs(find_shape(s6, lambda t: t.startswith("Structured Markdown")),
         ["Section + row chunks preserve fee tables."])
set_runs(find_shape(s6, lambda t: t.strip() == "Cross-Lingual"), ["Roman Urdu"])
set_runs(find_shape(s6, lambda t: t.startswith("Normalizes Roman Urdu")),
         ["Domain glossary expands query terms."])
set_runs(find_shape(s6, lambda t: t.strip() == "Conflict Flag"), ["Conflict Handling"])
set_runs(find_shape(s6, lambda t: t.startswith("Planned: flag conflicts")),
         ["Planned: detect & disclose; manual audit done."])
set_runs(find_shape(s6, lambda t: t.strip() == "Safe Refusal"), ["Evidence Refusal"])
set_runs(find_shape(s6, lambda t: t.startswith("Refuses safely")),
         ["Coverage + answer-type rule (v1)."])

# ---------- Slide 7: implemented workflow ----------
s7 = S[6]
set_runs(find_shape(s7, lambda t: t.strip() == "ARCHITECTURE"), ["ARCHITECTURE — PROTOTYPE v1"])
set_runs(find_shape(s7, lambda t: t.strip() == "System Workflow Design"),
         ["Implemented Workflow & Planned Layers"])
set_runs(find_shape(s7, lambda t: t.strip() == "Docs & Directory"), ["Admissions Corpus"])
set_runs(find_shape(s7, lambda t: t.strip() == "Fees, NUET, office info"), ["9 official NUTECH docs"])
set_runs(find_shape(s7, lambda t: t.strip() == "Markdown + date tags"), ["Section + row chunks"])
set_runs(find_shape(s7, lambda t: t.strip() == "Hybrid Search"), ["BM25 Retrieval"])
set_runs(find_shape(s7, lambda t: t.strip() == "BM25 + dense vectors"),
         ["Glossary expansion + recency"])
set_runs(find_shape(s7, lambda t: t.strip() == "Conflict Gate"), ["Evidence Gate"])
set_runs(find_shape(s7, lambda t: t.strip() == "Flag or safe refusal"),
         ["Coverage + answer check"])
set_runs(find_shape(s7, lambda t: t.strip() == "Audit UI"), ["Audit Workbench"])
set_runs(find_shape(s7, lambda t: t.strip() == "Citations & safe handoff"),
         ["Compare chunks & scores"])
set_runs(find_shape(s7, lambda t: t.startswith("Example Query:")),
         ["Example: “BS CS ke liye kitne marks chahiye?” → table evidence retrieved; generation & citations are next."])

# ---------- Slide 8: scope ----------
s8 = S[7]
set_runs(find_shape(s8, lambda t: t.strip() == "• Conflict handling & citations (planned)"),
         ["• Table-aware retrieval & evaluation"])
set_runs(find_shape(s8, lambda t: t.strip() == "• Office/room guidance + roadmap (secondary)"),
         ["• Version conflicts & evidence-based refusal"])
set_runs(find_shape(s8, lambda t: t.strip() == "• Live portal writes & personal data"),
         ["• Live portal writes & personal data"])
set_runs(find_shape(s8, lambda t: t.strip() == "• WhatsApp bot & social-media rumours"),
         ["• Campus roadmap & office directory (future)"])
set_runs(find_shape(s8, lambda t: t.strip() == "• Live parking slots, blood bank, navigation"),
         ["• WhatsApp, parking, blood bank, navigation"])
set_runs(find_shape(s8, lambda t: t.startswith("Feasibility:")),
         ["Feasibility:", " Public official docs • Python (BM25, PyMuPDF) • Deployed workbench • Standard laptop; no hardware."])

# ---------- Slide 9: preliminary evidence (replaces targets with results) ----------
s9 = S[8]
set_runs(find_shape(s9, lambda t: t.strip() == "METHODOLOGY & VALIDATION"),
         ["METHODOLOGY & VALIDATION"])
set_runs(find_shape(s9, lambda t: t.strip() == "Evaluation Metrics & Targets"),
         ["Evaluation Design & Pilot Results"])
stats = [
    ("5/20 → 18/20", "Supported/refused correctly"),
    ("5/18 → 16/18", "Evidence in top-1 chunk"),
    ("9/18 → 18/18", "Evidence in top-3 chunks"),
    ("0/2 → 2/2", "Correct unanswerable refusals"),
]
num_shapes = [sh for sh in s9.shapes if sh.has_text_frame and sh.text_frame.text.strip() in
              ("≥95%", "Recall", "≥85%", "50–100")]
label_shapes = [sh for sh in s9.shapes if sh.has_text_frame and sh.text_frame.text.strip() in
                ("Citation Faithfulness", "on seeded conflicts", "Safe Refusal Rate", "Verified Test Queries")]
# Preserve left-to-right order by x position.
num_shapes.sort(key=lambda sh: sh.left)
label_shapes.sort(key=lambda sh: sh.left)
for sh, (num, label) in zip(num_shapes, stats):
    set_runs(sh, [num], size=29)
for sh, (num, label) in zip(label_shapes, stats):
    set_runs(sh, [label])

# Legend above the four result tiles.
add_tb(s9, 0.67, 2.45, 12.0, 0.30,
       [("Preliminary retrieval-only pilot (n = 20) · Naive flat-chunk BM25 → Table-aware prototype v1", 11.5, False)],
       color=MUTED, align=PP_ALIGN.CENTER, space_after=0)

set_runs(find_shape(s9, lambda t: t.startswith("Ablation Study:")),
         ["Research design:", " 50–100 verified queries, dual annotation and a held-out test split. Ablations add table-aware chunks, Roman Urdu handling, conflict handling and evidence-based abstention one at a time."])
set_runs(find_shape(s9, lambda t: t.startswith("Current pilot:")),
         ["Current pilot: 20 hand-written questions (2 Roman Urdu, 2 unanswerable) · retrieval-only, no LLM · prototype tuned in-sample → optimistic, not final accuracy."])
# Slightly smaller caveat font so the longer, more specific line stays on one line.
for r in find_shape(s9, lambda t: t.startswith("Current pilot:")).text_frame.paragraphs[0].runs:
    r.font.size = Pt(10.3)

# ---------- Slide 10: research roadmap with status ----------
s10 = S[9]
set_runs(find_shape(s10, lambda t: t.strip() == "Proposed 8-Month Timeline"),
         ["Research Roadmap & Current Status"])
# Replace each tile's label/title/subtitle in place. The original labels were
# M1-M2, M3-M4, M5-M6, M7, M8; preliminary work now occupies the first tile.
tile_changes = [
    ("M1 – M2", "DONE"),
    ("Corpus & Audit", "Corpus & Audit"),
    ("NUTECH docs & query rubric.", "9 docs; conflicts logged."),
    ("M3 – M4", "M1 – M2"),
    ("Parser & Search", "Benchmark v1"),
    ("Table extraction & hybrid BM25.", "Verified questions + rubric."),
    ("M5 – M6", "M3 – M4"),
    ("Conflict & UI", "Answer Layer"),
    ("Abstention tuning & citations.", "Citations + conflict disclosure."),
    ("M7", "M5 – M6"),
    ("Human check & error analysis.", "Held-out evaluation & error analysis."),
    ("M8", "M7 – M8"),
    ("Thesis report & live demo.", "Thesis, demo & reproducibility."),
]
for old, new in tile_changes:
    set_runs(find_shape(s10, lambda t, o=old: t.strip() == o), [new])

# ---------- Slide 11: risks / roles / deliverables ----------
s11 = S[10]
set_runs(find_shape(s11, lambda t: t.startswith("Outdated PDFs:")),
         ["Version conflicts:", " Source dates"])
set_runs(find_shape(s11, lambda t: t.startswith("Hallucinations:")),
         ["Unsupported claims:", " Refusal rule"])
set_runs(find_shape(s11, lambda t: t.startswith("Label bias:")),
         ["Label bias:", " Dual annotation"])
set_runs(find_shape(s11, lambda t: t.startswith("Muhammad Mozan:")),
         ["Muhammad Mozan:", " Retrieval & eval."])
set_runs(find_shape(s11, lambda t: t.strip() == "• Verified QA evaluation set"),
         ["• Verified 50–100 query benchmark"])
set_runs(find_shape(s11, lambda t: t.strip() == "• Grounded QA web app"),
         ["• Retrieval prototype + workbench"])

# ---------- Slide 12: thank you / demo URL ----------
s12 = S[11]
set_runs(find_shape(s12, lambda t: t.startswith("Backup material:")),
         ["Live workbench: mzaheer1070.github.io/This-one • Backups: related work, conflicts & pilot protocol."])

# ---------- Speaker notes ----------
notes = [
    "Title: Reliability-Aware Multilingual University Admissions Question Answering System. One-line identity: we build and evaluate a reliability-aware QA system over NUTECH admissions documents in English and Roman Urdu. Say plainly: the system is what we build; the research is what we investigate; the contribution is what our experiments demonstrate. Team: Mohamad Zaheer (Data & Documents Lead), Muhammad Mozan (Retrieval & Evaluation Lead), Abdullah Iftikhar (Generation, UI & Demo Lead).",
    "Roadmap: problem, aim, gap, approach, implemented workflow, scope, evaluation + preliminary pilot, roadmap, risks/roles, thank you. Keep to 30 seconds.",
    "Problem: official admissions information is high stakes, scattered across table-heavy pages and PDFs, and the pages disagree across versions. Applicants ask in English and Roman Urdu. Four connected failure modes: broken tables, Roman Urdu spelling/code-mixing, silent version conflicts, and answering when the evidence is insufficient. Core question is reliability of grounded answers. We do not claim to invent RAG, BM25, chunking or abstention.",
    "Aim: develop and evaluate a reliability-aware QA system over NUTECH admissions documents in English and Roman Urdu. Current status: table-aware section/row chunking, a small Roman Urdu expansion glossary, a recency prior and a coverage + answer-type refusal rule exist in prototype v1. Planned: evidence-grounded answer generation with citations, runtime conflict detection and disclosure, calibrated abstention and office handoff, and a verified held-out benchmark. Current pilot is 20 questions; benchmark target is 50–100.",
    "Related work: admissions RAG already exists — Marcel (EMNLP 2025 demo), Simiuc & Alexandrescu (IEEE 2026), URAG (2025), Can Tho (2026), UET Roman Urdu admin chatbot (2025). Each component is studied. Can Tho 2026 is closest on table chunking (parent-child chunking + hybrid search for fees/codes/quotas, Vietnamese). Our gap is qualified: to our knowledge, our review found no public benchmark that jointly evaluates these four reliability challenges on English/Roman Urdu, table-heavy, versioned NUTECH/Pakistani admissions documents. Metadata/abstract check 31 Dec 2026; full texts of paywalled papers were not read; do not quote their metrics.",
    "Four levers, with honest status: table-aware section + row chunks — implemented in prototype v1; Roman Urdu — glossary query expansion implemented, but only two Roman Urdu questions in the pilot; conflict handling — manual audit done and a recency prior exists, runtime detection and disclosure are planned; evidence refusal — coverage threshold 0.35 plus answer-type check in v1, calibration and office handoff are future. Do not claim runtime conflict flags, generated citations or calibrated abstention.",
    "Implemented prototype v1 workflow: 9 official NUTECH docs -> section + row chunks (201 clean chunks vs 481 naive flat chunks) -> BM25 with domain glossary expansion and a Fall 2027 recency weight of 1.2 -> coverage threshold 0.35 plus answer-type check -> audit workbench. The workbench compares naive vs prototype retrieval side by side and shows the manual conflict audit. Planned layers: multilingual dense/hybrid retrieval, evidence-grounded answer generation with citations, runtime conflict detection/disclosure, calibrated abstention and office handoff.",
    "Scope: core is NUTECH undergraduate admissions QA in English and Roman Urdu; table-aware retrieval and evaluation; version conflicts and evidence-based refusal as research challenges. Out of scope: campus roadmap and office directory are future extensions; no live portal writes, personal data, WhatsApp/social media, parking/blood bank/navigation, or production mobile/SaaS. Feasibility: public official documents, Python BM25/PyMuPDF, deployed static workbench, standard laptop, no hardware. No LLM generation in the current prototype.",
    "Preliminary pilot (the only performance evidence): 20 hand-written questions — 18 answerable (16 English + 2 Roman Urdu) and 2 unanswerable traps; 5 conflict probes. Retrieval-only, no LLM. Evidence in top-1: 5/18 -> 16/18. Evidence in top-3: 9/18 -> 18/18. Correct refusals: 0/2 -> 2/2. Supported/refused correctly combined: 5/20 -> 18/20. The prototype's stopwords, glossary, recency weight and abstention rule were tuned on this same small set, so these numbers are optimistic and not end-to-end answer accuracy or citation accuracy. Planned evaluation: 50–100 verified queries, two annotators + adjudication, held-out test split, component-wise ablation, real answer correctness, citation faithfulness, conflict detection precision/recall and refusal metrics. Never use 18/20 as the headline answer accuracy.",
    "Roadmap after preliminary work: DONE — corpus, manual conflict audit, 20-question pilot, retrieval prototype v1 and audit workbench. M1–M2: benchmark v1 — 50+ verified questions, annotation guide, held-out split. M3–M4: answer layer — evidence-grounded generation, citations, conflict disclosure. M5–M6: ablation and held-out evaluation, error analysis, calibration on development data. M7–M8: thesis, live demo and reproducibility package. Timeline will be adjusted after supervisor feedback.",
    "Risks and mitigations: conflicting versions -> provenance/source dates plus an authority policy agreed with the admissions office; unsupported claims -> evidence-based refusal rule; label bias -> dual annotation + adjudication; privacy -> public documents only and anonymised query logs. Roles: Mohamad Zaheer data & documents; Muhammad Mozan retrieval & evaluation; Abdullah Iftikhar generation, UI & demo. Deliverables: verified benchmark, retrieval prototype + audit workbench, ablation results, thesis and demo. Three active members; Shoaib Khan left.",
    "Thank you. Demo: live NUTECH Admissions QA Evaluation Workbench (mzaheer1070.github.io/This-one). Backups: closest prior work, adjacent work/gap, pilot protocol & limits. Do not claim runtime conflict flags, generated answers, citations or office handoff yet.",
    "Backup slide 13 — Admissions RAG prior work: Simiuc & Alexandrescu 2026 (ICSTCC), Marcel 2025 (EMNLP demo), URAG 2025 (HCMUT), Can Tho 2026 (parent–child chunking), CUIConnect 2026 (bilingual English/Urdu), UET 2025 (Roman Urdu admin seq2seq). Can Tho is closest to the table-chunking claim — differentiate by language + conflict/refusal benchmark. Metadata/abstract check only; full texts of paywalled papers were not read.",
    "Backup slide 14 — Adjacent work: TimelyRAG 2026, T-GRAG 2025, Vera-Life 2026 cover temporal/versioned evidence; Butt 2025, CUIConnect 2026, Maqbool 2025, Brohi 2025 cover Roman Urdu/Urdu; UAEval4RAG (Peng 2025) uses unanswered ratio/acceptable ratio and six unanswerable categories; CiteGuard-RAG 2026, DeclineCraft 2026 define refusal metrics. Method context: Financial Report Chunking (Jimeno Yepes 2024) evaluated FinanceBench only (not TAT-QA) with structural-element chunks; Sufficient Context (Joren et al., ICLR 2025) says stronger models often answer instead of abstaining when context is insufficient; ERATTA (IEEE BigData 2024) is enterprise tables-to-answers. Dey 2026 systematic review: 59 studies, only 10 tested on real user questions, only 3 reported human-rater agreement. Cite the two TableRAG papers with full titles/years. Keep the gap claim qualified: 'to our knowledge / our review found no public benchmark'. Do not claim runtime conflict flags: they are manually discovered conflicts; flagging is the next milestone.",
]
for sl, note in zip(prs.slides, notes):
    sl.notes_slide.notes_text_frame.text = note


# ---------- New backup slide 15: pilot protocol and limits ----------
def new_backup_slide(kicker, title, subtitle):
    sl = prs.slides.add_slide(prs.slide_layouts[6])
    for ph in list(sl.placeholders):
        ph._element.getparent().remove(ph._element)
    sl.background.fill.solid()
    sl.background.fill.fore_color.rgb = BG
    add_tb(sl, 0.67, 0.50, 12.67, 0.20, [(kicker, 10.5, True)], color=INDIGO, space_after=0)
    add_tb(sl, 0.67, 0.76, 12.67, 0.45, [(title, 27, True)], color=INK, font="Lora", space_after=0)
    add_tb(sl, 0.67, 1.30, 12.0, 0.25, [(subtitle, 11, False)], color=MUTED, space_after=0)
    return sl


sl15 = new_backup_slide(
    "BACKUP • PILOT PROTOCOL & LIMITS",
    "What the 20-Question Pilot Measures — and What It Does Not",
    "Preliminary retrieval-only pilot, 30–31 Dec 2026. These are not end-to-end answer-accuracy results.",
)
for x, w in ((0.67, 5.9), (6.75, 5.9)):
    panel = sl15.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(1.72), Inches(w), Inches(4.88))
    panel.fill.solid()
    panel.fill.fore_color.rgb = WHITE
    panel.line.color.rgb = BORDER
    panel.line.width = Pt(0.75)

add_tb(sl15, 0.95, 1.88, 5.3, 0.30, [("What the pilot measured", 14, True)], color=INDIGO, space_after=0)
add_tb(sl15, 0.95, 2.28, 5.30, 4.15, [
    ("Corpus: 9 official NUTECH documents — 8 web pages + Prospectus 2026 (159 pages).", 11, False),
    ("20 hand-written questions: 18 answerable (16 English + 2 Roman Urdu) + 2 unanswerable traps; 5 conflict probes.", 11, False),
    ("\"Supported@k\" = the reference evidence values appear somewhere in the top-k retrieved chunk(s).", 11, False),
    ("Refusal = the prototype's idf-weighted query-coverage (threshold 0.35) + answer-type rule.", 11, False),
    ("Baseline: flat 600-character chunks, single BM25 index, no metadata, no glossary, no recency, no abstention.", 11, False),
], space_after=4)

add_tb(sl15, 7.03, 1.88, 5.3, 0.30, [("What it does NOT show", 14, True)], color=INDIGO, space_after=0)
add_tb(sl15, 7.03, 2.28, 5.30, 4.15, [
    ("Generated-answer accuracy or citation faithfulness — no LLM generation in either system.", 11, False),
    ("Generalisation: 20 hand-written questions, prototype tuned in-sample, only 2 Roman Urdu and 2 unanswerable items.", 11, False),
    ("Runtime conflict detection or disclosure — conflicts were found by manual audit; the prototype only has a recency prior.", 11, False),
    ("Reliable cross-row calculations — M2 (merit calculation) is scored only on evidence retrieval, not arithmetic.", 11, False),
    ("Office handoff — refusal is currently a retrieval-side rule, not an end-user workflow.", 11, False),
], space_after=4)

add_tb(sl15, 0.67, 6.72, 12.0, 0.25,
       [("Next: verified benchmark of 50–100 queries, dual annotation + adjudication, held-out test split, then end-to-end answer/citation/conflict/refusal metrics.", 9.8, False)],
       color=MUTED, space_after=0)

sl15.notes_slide.notes_text_frame.text = (
    "Backup slide 15 — pilot protocol and limits. Use this when the panel asks how reliable the 18/20 is. "
    "The pilot only checks whether reference evidence is present in retrieved chunks; it does not generate an answer. "
    "The prototype was tuned on this same 20-question set, so numbers are optimistic. "
    "Conflict probes require the current value in the gold answer; runtime conflict disclosure is not tested. "
    "Roman Urdu has only 2 items and unanswerable only 2, so no subgroup claim can be generalised. "
    "The next benchmark will use 50–100 verified queries, two annotators plus adjudication and a held-out test split."
)

prs.save(DST)
print("Saved:", DST)
