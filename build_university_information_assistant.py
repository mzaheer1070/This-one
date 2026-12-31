"""Create the University Information Assistant deck (12 official slides + 2 backup slides + notes).

Source: AdmissionsQA/University Admissions QA — FYP Title Defence.pptx
Output: AdmissionsQA/University Information Assistant — FYP Title Defence.pptx

Team: Mohamad Zaheer (F23605043), Muhammad Mozan (F23605016), Abdullah Iftikhar (F23605042).
"""
from __future__ import annotations

import copy
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR
from pptx.oxml.ns import qn
from pptx.util import Inches, Pt

ROOT = Path(r"C:\.Z\Semester\Semester 7\FYP")
IDEAS = ROOT / "AdmissionsQA"
SRC = IDEAS / "University Admissions QA — FYP Title Defence.pptx"
DST = IDEAS / "University Information Assistant — FYP Title Defence.pptx"


def find_shape(slide, pred):
    for sh in slide.shapes:
        if sh.has_text_frame and pred(sh.text_frame.text.strip()):
            return sh
    raise KeyError("shape not found")


def set_runs(shape, texts):
    """Replace the runs of the first paragraph, cloning run formatting as needed."""
    p = shape.text_frame.paragraphs[0]
    runs = p.runs
    if not runs:
        r = p.add_run()
        r.text = texts[0]
        runs = p.runs
    while len(runs) < len(texts):
        new_r = copy.deepcopy(runs[-1]._r)
        p._p.append(new_r)
        runs = p.runs
    for r, t in zip(runs, texts):
        r.text = t
    for r in runs[len(texts):]:
        r._r.getparent().remove(r._r)


def clone_after(shape, texts, new_top_emu):
    new_el = copy.deepcopy(shape._element)
    xfrm = new_el.find(".//" + qn("a:xfrm"))
    off = xfrm.find(qn("a:off"))
    off.set("y", str(int(new_top_emu)))
    ts = new_el.findall(".//" + qn("a:t"))
    for t_el, text in zip(ts, texts):
        t_el.text = text
    shape._element.addnext(new_el)
    return new_el


prs = Presentation(SRC)
S = list(prs.slides)

# ---------- Slide 1: title ----------
s1 = S[0]
set_runs(find_shape(s1, lambda t: t.startswith("FYP TITLE DEFENCE")),
         ["FYP TITLE DEFENCE • NUTECH UNIVERSITY, ISLAMABAD"])
title_shape = find_shape(s1, lambda t: t.startswith("Table-Aware"))
set_runs(title_shape, ["University Information Assistant: A Multilingual, Citation-Grounded Assistant for Admissions and Campus Queries"])
for p in title_shape.text_frame.paragraphs:
    for r in p.runs:
        r.font.size = Pt(30)
set_runs(find_shape(s1, lambda t: t.startswith("For English & Roman Urdu")),
         ["Admissions & Campus Information in English and Roman Urdu • BS Computer Science, Section CS-23A"])
set_runs(find_shape(s1, lambda t: t.startswith("Supervisor:")),
         ["Supervisor: Ma'am Amna Ikram • Team: Mohamad Zaheer (F23605043) • Muhammad Mozan (F23605016) • Abdullah Iftikhar (F23605042)"])

# ---------- Slide 3: problem + 5th bullet + core question ----------
s3 = S[2]
set_runs(find_shape(s3, lambda t: t.startswith("How can document QA")),
         ["How can a grounded assistant answer admissions and campus queries in English and Roman Urdu — citing sources, flagging conflicts and refusing safely?"])
last_bullet = find_shape(s3, lambda t: t.startswith("Silent Conflicts:"))
clone_after(last_bullet,
            ["Campus Info Gap:", " room, office and roadmap details are hard to find."],
            last_bullet.top + Inches(0.40))
# Clone the red square bullet marker for the new fifth line.
markers = [sh for sh in s3.shapes if sh.name.startswith("Picture")]
if markers:
    marker = max(markers, key=lambda sh: sh.top)
    new_marker = copy.deepcopy(marker._element)
    xfrm = new_marker.find(".//" + qn("a:xfrm"))
    off = xfrm.find(qn("a:off"))
    off.set("y", str(int(marker.top + Inches(0.40))))
    marker._element.addnext(new_marker)

# ---------- Slide 4: aim + objective 6 ----------
s4 = S[3]
set_runs(find_shape(s4, lambda t: t.startswith("Aim:")),
         ["Aim:", " Build a grounded University Information Assistant for admissions and campus queries in English and Roman Urdu — with citations, conflict flags and safe handoff."])
set_runs(find_shape(s4, lambda t: t.strip() == "6. Audit UI"), ["6. Campus Info"])
set_runs(find_shape(s4, lambda t: t.strip() == "Display chunks, confidence, and warnings."),
         ["Office/room lookup + 8-semester roadmap (secondary)."])
set_runs(find_shape(s4, lambda t: t.strip() == "Surface newest authoritative document date."),
         ["Planned: flag conflicts; cite newest date."])

# ---------- Slide 5: research gap ----------
s5 = S[4]
gap = find_shape(s5, lambda t: t.startswith("Research Gap:"))
gap_runs = gap.text_frame.paragraphs[0].runs
gap_text = ("Our review found no public benchmark that jointly evaluates table-heavy Pakistani admissions documents, "
            "English/Roman Urdu queries, conflicting official notices with disclosure and calibrated refusal with office handoff.")
if len(gap_runs) >= 2:
    set_runs(gap, ["Research Gap:", " " + gap_text])
else:
    set_runs(gap, ["Research Gap: " + gap_text])

# Replace the generic slide-5 table with verified related work.
table = [sh for sh in s5.shapes if sh.has_table][0].table
slide5_rows = [
    ["Work / system", "What it does", "Gap for this project"],
    ["Simiuc & Alexandrescu (2026)", "Hybrid RAG + adaptive LLM selection",
     "No Roman Urdu, table sums, conflict or refusal tests"],
    ["Tran et al. (2026) — Can Tho", "Parent–child chunking for fee/quota tables",
     "Vietnamese only; no Roman Urdu/conflict/refusal benchmark"],
    ["Maqbool et al. (2025) — UET", "Seq2seq administrative Roman Urdu chatbot",
     "No grounding, citations, tables, versions or abstention"],
]
for ri, row in enumerate(slide5_rows):
    for ci, text in enumerate(row):
        cell = table.cell(ri, ci)
        p = cell.text_frame.paragraphs[0]
        if p.runs:
            p.runs[0].text = text
            for r in p.runs[1:]:
                r._r.getparent().remove(r._r)
        else:
            p.add_run().text = text

# ---------- Slide 6: feature card 4 title ----------
s6 = S[5]
set_runs(find_shape(s6, lambda t: t.strip() == "Abstention"), ["Safe Refusal"])
set_runs(find_shape(s6, lambda t: t.strip() == "Cites newest effective notice date."),
         ["Planned: flag conflicts & cite newest date."])

# ---------- Slide 7: workflow step details ----------
s7 = S[6]
set_runs(find_shape(s7, lambda t: t.strip() == "Official PDFs"), ["Docs & Directory"])
set_runs(find_shape(s7, lambda t: t.strip() == "Fees, NUET & notices"), ["Fees, NUET, office info"])
set_runs(find_shape(s7, lambda t: t.strip() == "Inline source citations"), ["Citations & safe handoff"])

# ---------- Slide 8: scope, boundaries, feasibility ----------
s8 = S[7]
set_runs(find_shape(s8, lambda t: t.strip() == "• Version-conflict flagging"), ["• Version conflicts & citations"])
set_runs(find_shape(s8, lambda t: t.strip() == "• Version conflicts & citations"),
         ["• Conflict handling & citations (planned)"])
set_runs(find_shape(s8, lambda t: t.strip() == "• Calibrated abstention benchmark"),
         ["• Office/room guidance + roadmap (secondary)"])
set_runs(find_shape(s8, lambda t: t.strip() == "• Live admission-portal writes"),
         ["• Live portal writes & personal data"])
set_runs(find_shape(s8, lambda t: t.strip() == "• WhatsApp bot automation"),
         ["• WhatsApp bot & social-media rumours"])
set_runs(find_shape(s8, lambda t: t.strip() == "• Unverified social media rumors"),
         ["• Live parking slots, blood bank, navigation"])
set_runs(find_shape(s8, lambda t: t.strip() == "• Personal applicant data storage"),
         ["• Production mobile app / SaaS deployment"])
feas = find_shape(s8, lambda t: t.startswith("Feasibility:"))
set_runs(feas, ["Feasibility:", " Public official docs • Python (PyMuPDF, BM25, embeddings) • Standard laptop; no hardware."])

# ---------- Slide 9: ablation sentence ----------
s9 = S[8]
set_runs(find_shape(s9, lambda t: t.strip() == "100%"), ["Recall"])
set_runs(find_shape(s9, lambda t: t.strip() == "Conflict Detection"), ["on seeded conflicts"])
abl = find_shape(s9, lambda t: t.startswith("Ablation Study:"))
set_runs(abl, ["Ablation Study:",
               " Naive PDF RAG baseline vs. Table-Aware Parser vs. Hybrid Roman Urdu Retriever + Conflict & Abstention Layer. Dual annotators verify ground truth; optional campus-info subset scored separately."])

# ---------- Slide 11: 3-member roles ----------
s11 = S[10]
heading = find_shape(s11, lambda t: t.startswith("Team Roles"))
set_runs(heading, ["Team Roles (3 Active)"])
role_boxes = [
    sh for sh in s11.shapes
    if sh.has_text_frame and sh.text_frame.text.strip().startswith(("Moazzan:", "Zaheer:", "Abdullah:", "Abdullah Iftikhar:"))
]
role_boxes.sort(key=lambda sh: sh.top)
# first existing -> Zaheer (data); second -> Moazzan (retrieval); clone for Abdullah (generation/UI)
set_runs(role_boxes[0], ["Mohamad Zaheer:", " Data & documents"])
set_runs(role_boxes[1], ["Muhammad Mozan:", " Retrieval & evaluation"])
clone_after(role_boxes[1], ["Abdullah:", " Generation, UI & demo"], role_boxes[1].top + (role_boxes[1].top - role_boxes[0].top))
# Keep the third line inside the card.
third = [sh for sh in s11.shapes if sh.has_text_frame and sh.text_frame.text.strip().startswith("Abdullah:")][0]
third.top = role_boxes[1].top + (role_boxes[1].top - role_boxes[0].top)

# ---------- Slide 12: backup line ----------
s12 = S[11]
set_runs(find_shape(s12, lambda t: t.startswith("Backup slides:")),
         ["Backup material: verified related work, live NUTECH fee conflicts, test-set rubric & preliminary evaluation."])

# ---------- Backup slides: verified related work ----------
BG = RGBColor(0xFA, 0xFA, 0xF9)
INK = RGBColor(0x1C, 0x19, 0x17)
INDIGO = RGBColor(0x31, 0x2E, 0x81)
BODY = RGBColor(0x44, 0x40, 0x3C)
MUTED = RGBColor(0x57, 0x53, 0x4E)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
BORDER = RGBColor(0xE7, 0xE5, 0xE4)


def add_tb(slide, x, y, w, h, lines, color=BODY, font="Inter", space_after=3):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    for i, item in enumerate(lines):
        if isinstance(item, tuple):
            text, size, bold = item
        else:
            text, size, bold = item, 11, False
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.space_after = Pt(space_after)
        r = p.add_run()
        r.text = text
        r.font.name = font
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.color.rgb = color
    return tb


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


def add_table(sl, headers, rows, col_widths, top=1.72, header_h=0.42, row_h=0.72,
              body_size=9.8, header_size=10.8):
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


# Visible preliminary-evidence caveat on slide 9.
add_tb(s9, 0.67, 5.72, 12.0, 0.30,
       [("Current pilot: 20 hand-written questions · BM25 + glossary only · retrieval-only (no LLM) · tuned on the same set — preliminary, not final accuracy.", 10.8, False)],
       color=MUTED, space_after=0)


# --- Slide 13: admissions RAG closest prior work ---
sl13 = new_backup_slide(
    "BACKUP • VERIFIED RELATED WORK",
    "Admissions RAG: Closest Prior Work",
    "Metadata/abstract check, 31 Dec 2026 — full texts of paywalled papers were not read.",
)
add_table(
    sl13,
    ["Work", "Venue / ID", "What it does", "Difference from our project"],
    [
        ["Simiuc & Alexandrescu (2026)", "ICSTCC 2026, IEEE",
         "Hybrid RAG + adaptive LLM selection for admissions",
         "No Roman Urdu, table fee sums, version-conflict disclosure or abstention metrics"],
        ["Trienes et al. (2025) — Marcel", "EMNLP 2025 Demo, ACL",
         "Open-source RAG for prospective-student inquiries",
         "English/German; no Roman Urdu, table or version-conflict/refusal benchmark"],
        ["Nguyen & Quan (2025) — URAG", "arXiv:2501.16276",
         "Hybrid document + FAQ RAG for admissions (HCMUT)",
         "Vietnamese only; no table, version-conflict or abstention evaluation"],
        ["Tran, Nguyen & Ngo (2026) — Can Tho", "FDSE/ACOMPA 2026, Springer",
         "Parent–child chunking + hybrid search for fees/codes/quotas",
         "Closest table-chunking work; Vietnamese only; no Roman Urdu/conflict/refusal benchmark"],
        ["Sultan et al. (2026) — CUIConnect", "ICACS 2026, IEEE",
         "Bilingual English/Urdu university support chatbot",
         "No evidence in record of table, version-conflict or abstention evaluation"],
        ["Maqbool et al. (2025) — UET", "Wiley ACIS",
         "Seq2seq administrative Roman Urdu chatbot",
         "No retrieval grounding, citations, tables, versions or abstention"],
    ],
    [2.6, 1.9, 3.4, 4.1],
    top=1.72, header_h=0.42, row_h=0.72, body_size=9.6, header_size=10.8,
)
add_tb(sl13, 0.67, 6.72, 12.0, 0.25,
       [("Search date 31 Dec 2026 · metadata/abstract-level check; full table with links: AdmissionsQA/Related_Work_Verified.md", 9.5, False)],
       color=MUTED, space_after=0)

# --- Slide 14: adjacent work & open gap ---
sl14 = new_backup_slide(
    "BACKUP • ADJACENT WORK & GAP",
    "What Existing Work Covers — and What Remains Open",
    "Search date 31 Dec 2026 · metadata/abstract check; re-read papers before quoting specific numbers.",
)
for x, w in ((0.67, 5.9), (6.75, 5.9)):
    panel = sl14.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(1.72), Inches(w), Inches(4.88))
    panel.fill.solid()
    panel.fill.fore_color.rgb = WHITE
    panel.line.color.rgb = BORDER
    panel.line.width = Pt(0.75)

add_tb(sl14, 0.95, 1.88, 5.3, 0.30, [("Adjacent work (verified)", 14, True)], color=INDIGO, space_after=0)
add_tb(sl14, 0.95, 2.28, 5.30, 4.15, [
    ("Temporal / version conflict", 12.5, True),
    ("• TimelyRAG (Nam et al., 2026) — legal/policy evolving docs", 10.8, False),
    ("• T-GRAG (Li et al., 2025) — temporal GraphRAG", 10.8, False),
    ("• Vera-Life (Yang et al., 2026) — versioned-evidence lifecycle", 10.8, False),
    ("", 5, False),
    ("Roman Urdu / Urdu", 12.5, True),
    ("• Butt et al. (2025) — first Roman Urdu IR dataset", 10.8, False),
    ("• CUIConnect (Sultan et al., 2026) — bilingual English/Urdu", 10.8, False),
    ("• Maqbool et al. (2025) — UET Roman Urdu admin chatbot", 10.8, False),
    ("• Brohi et al. (2025) — general Roman Urdu RAG", 10.8, False),
    ("", 5, False),
    ("Abstention & evaluation", 12.5, True),
    ("• UAEval4RAG (Peng et al., 2025) — unanswered ratio / acceptable ratio", 10.8, False),
    ("• CiteGuard-RAG (2026); DeclineCraft (2026)", 10.8, False),
    ("• Dey (2026) review: 59 studies, only 10 tested on real user questions,", 10.8, False),
    ("  only 3 reported human-rater agreement", 10.8, False),
], space_after=2)

add_tb(sl14, 7.03, 1.88, 5.3, 0.30, [("What remains open", 14, True)], color=INDIGO, space_after=0)
add_tb(sl14, 7.03, 2.28, 5.30, 4.15, [
    ("Our review found no public work that jointly evaluates:", 11.5, True),
    ("• table-heavy Pakistani university admission documents;", 11, False),
    ("• English / Roman Urdu code-mixed queries;", 11, False),
    ("• conflicting official notices with disclosure;", 11, False),
    ("• calibrated refusal with office handoff.", 11, False),
    ("", 6, False),
    ("Closest table-chunking work: Tran et al. (2026), Can Tho — Vietnamese only.", 11, False),
    ("Temporal RAG targets regulation-heavy domains, not fee/merit notices.", 11, False),
    ("", 6, False),
    ("Claim to use: “To our knowledge, our review found no public benchmark…”", 11, True),
    ("Do not quote paywalled-paper metrics without reading the paper.", 10.2, False),
], space_after=2)
add_tb(sl14, 0.67, 6.72, 12.0, 0.25,
       [("Full table with publisher links: AdmissionsQA/Related_Work_Verified.md · benchmark claim: “to our knowledge / our review found no public benchmark”", 9.5, False)],
       color=MUTED, space_after=0)

# ---------- Speaker notes ----------
notes = [
    "Title: University Information Assistant — a grounded multilingual assistant for admissions and campus queries. Admissions is the core; campus office/room guidance is a small secondary phase. Team: Mohamad Zaheer (Data & Documents Lead), Muhammad Mozan (Retrieval & Evaluation Lead), Abdullah Iftikhar (Generation, UI & Demo Lead).",
    "Roadmap: problem, aim, gap, solution, workflow, scope, methodology, timeline, roles/risks/deliverables. Keep this to 30 seconds.",
    "Problem: admissions answers are scattered across PDFs, pages and offices; applicants ask in Roman Urdu; fee/merit tables and old-vs-new notices cause errors. Campus information (rooms, offices, roadmap) is also hard to find. Core question: grounded answers + citations + conflict flags + safe refusal.",
    "Aim: build a grounded University Information Assistant for admissions and campus queries in English and Roman Urdu. Objectives: table-aware parsing, hybrid retrieval, planned conflict checking, safe refusal with office contact, 50–100 query evaluation, and a secondary campus directory/roadmap extension.",
    "Existing work: Simiuc & Alexandrescu (2026) build hybrid RAG for admissions; Marcel (2025) is an open-source admissions RAG agent; Can Tho (Tran et al., 2026) uses parent–child chunking for structured admission documents; UET (Maqbool et al., 2025) built a Roman Urdu admin chatbot. None jointly evaluates Roman Urdu, table-heavy fee/merit docs, version-conflict disclosure and calibrated refusal. Our gap: a public benchmark + ablation on these four failure modes for Pakistani university documents. Say 'to our knowledge / our review found no public benchmark', not 'nobody has done this'.",
    "Solution features: table-aware parsing, Roman Urdu handling, planned conflict flagging with newest effective date, and safe refusal with office contact. Current prototype only has a recency prior — it does not yet output runtime conflict flags. The audit UI shows retrieved chunks, confidence and conflict warnings.",
    "Workflow: official admissions/campus documents → table parser with date metadata → hybrid BM25 + dense retrieval → conflict/abstention gate → audit UI with citations and handoff. Example: BS CS Roman Urdu query → cited answer from the eligibility table.",
    "Scope: core is NUTECH admissions QA in English and Roman Urdu with version-conflict handling, citations and safe refusal. Secondary (only if data collected): office/room guidance and the 8-semester roadmap. Out of scope: live parking slots, blood bank, navigation maps, WhatsApp automation, live portal writes and personal data.",
    "Evaluation: 50–100 verified queries, citation faithfulness target ≥95%, conflict recall evaluated on seeded conflicts (no arbitrary 100% target), safe refusal rate ≥85%, with a naive vs table-aware vs hybrid + conflict + abstention ablation and dual annotation. Current pilot: 20 hand-written questions, BM25 + glossary only, retrieval-only (no LLM), tuned on the same set — state preliminary, retrieval-only, tuned on our own small test set; do not present 18/20 as final accuracy.",
    "Timeline: M1–M2 corpus/audit; M3–M4 parser and hybrid search; M5–M6 conflict and UI; M7 ablation and human check; M8 thesis and demo.",
    "Risks: outdated documents → effective-date tags; hallucinations → confidence gate; label bias → dual annotation; privacy → anonymize logs. Roles: Mohamad Zaheer data/documents; Muhammad Mozan retrieval/evaluation; Abdullah generation/UI/demo. Deliverables: verified evaluation set, grounded web app, ablation results, thesis and live demo.",
    "Thank You. Invite questions; backups cover live fee conflicts, test-set rubric and preliminary evaluation. Do not claim live parking/blood-bank functionality.",
    "Backup slide 13 — Admissions RAG prior work: Simiuc & Alexandrescu 2026 (ICSTCC), Marcel 2025 (EMNLP demo), URAG 2025 (HCMUT), Can Tho 2026 (parent–child chunking), CUIConnect 2026 (bilingual English/Urdu), UET 2025 (Roman Urdu admin seq2seq). Can Tho is closest to the table-chunking claim — cite it explicitly and differentiate by language + conflict/refusal benchmark. Metadata/abstract check only; full texts of paywalled papers were not read.",
    "Backup slide 14 — Adjacent work: TimelyRAG 2026, T-GRAG 2025, Vera-Life 2026 cover temporal/versioned evidence; Butt 2025, CUIConnect 2026, Maqbool 2025, Brohi 2025 cover Roman Urdu/Urdu; UAEval4RAG (Peng 2025) uses unanswered ratio/acceptable ratio and six unanswerable categories; CiteGuard-RAG 2026, DeclineCraft 2026 define refusal metrics. Method context: Financial Report Chunking (Jimeno Yepes 2024) evaluated FinanceBench only (not TAT-QA) with structural-element chunks; Sufficient Context (Joren et al., ICLR 2025) says stronger models often answer instead of abstaining when context is insufficient; ERATTA (IEEE BigData 2024) is enterprise tables-to-answers. Dey 2026 systematic review: 59 studies, only 10 tested on real user questions, only 3 reported human-rater agreement. Cite the two TableRAG papers with full titles/years. Keep the gap claim qualified: 'to our knowledge / our review found no public benchmark'. Do not claim runtime conflict flags: they are manually discovered conflicts; flagging is the next milestone.",
]
for sl, note in zip(prs.slides, notes):
    sl.notes_slide.notes_text_frame.text = note

prs.save(DST)
print("Saved:", DST)
