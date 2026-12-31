"""Build the 12-slide FYP title-defence deck (+5 backup slides) for the
NUTECH Admissions QA project from the official template.

Source : FYP Defence Presentation FINAL.pptx   (official 12-slide template, untouched)
Output : FYP Defence Presentation - Admissions QA.pptx

Edit ACTIVE_MEMBERS below (3 active members: name, roll no) and re-run.
One original member (Waseem Khan) left the group; the team is now 3 members.
"""
from __future__ import annotations

from copy import deepcopy
from pathlib import Path
import json

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml.ns import qn
from lxml import etree

ROOT = Path(r"C:\.Z\Semester\Semester 7\FYP")
SRC = ROOT / "FYP Defence Presentation FINAL.pptx"
DST = ROOT / "AdmissionsQA" / "FYP Defence Presentation - Admissions QA.pptx"
QA = ROOT / "AdmissionsQA" / "out"

# --- Set the 3 active members here (name, roll no) ---------------------------
# Waseem Khan left the group; verify these three before the defence.
ACTIVE_MEMBERS = [
    ("Muhamad Zaheer", "F23605043"),
    ("Muhammad Mozzan", "F23605016"),
    ("Abdullah Iftikhar", "F23605042"),
]

summary = json.loads((QA / "summary_numbers.json").read_text(encoding="utf-8"))
ns = summary
n_ans = ns["answerable"]
naive_pct = 100 * ns["naive_sup1"] / n_ans
proto_pct = 100 * ns["proto_sup1"] / n_ans
naive3_pct = 100 * ns["naive_sup3"] / n_ans
proto3_pct = 100 * ns["proto_sup3"] / n_ans


def pct(a, b):
    return 100.0 * a / b if b else 0.0


# ---------------------------------------------------------------------------
# Helpers that preserve the original paragraph/run formatting
# ---------------------------------------------------------------------------
def set_tf(tf, lines, font_size=None, bold=None, color=None, space_after=None):
    if isinstance(lines, str):
        lines = [lines]
    old_ps = tf.paragraphs
    first_p = old_ps[0]._p if old_ps else None
    pPr = deepcopy(first_p.find(qn("a:pPr"))) if first_p is not None and first_p.find(qn("a:pPr")) is not None else None
    rPr = None
    for par in old_ps:
        if par.runs:
            r_el = par.runs[0]._r
            found = r_el.find(qn("a:rPr"))
            if found is not None:
                rPr = deepcopy(found)
                break
    body = tf._txBody
    for p in body.findall(qn("a:p")):
        body.remove(p)
    for line in lines:
        p = etree.SubElement(body, qn("a:p"))
        if pPr is not None:
            p.append(deepcopy(pPr))
        r = etree.SubElement(p, qn("a:r"))
        if rPr is not None:
            r.append(deepcopy(rPr))
        t = etree.SubElement(r, qn("a:t"))
        t.text = str(line)
    for par in tf.paragraphs:
        if space_after is not None:
            par.space_after = Pt(space_after)
        for run in par.runs:
            if font_size is not None:
                run.font.size = Pt(font_size)
            if bold is not None:
                run.font.bold = bold
            if color is not None:
                run.font.color.rgb = RGBColor(*color)


def shape_by_text(slide, text, occurrence=0):
    hits = []
    for sh in slide.shapes:
        if sh.has_text_frame and sh.text_frame.text.strip() == text:
            hits.append(sh)
    return hits[occurrence]


def set_shape(slide, old_text, new_lines, occurrence=0, **fmt):
    sh = shape_by_text(slide, old_text, occurrence)
    set_tf(sh.text_frame, new_lines, **fmt)
    return sh


# ---------------------------------------------------------------------------
prs = Presentation(SRC)
slides = list(prs.slides)

# ============ SLIDE 1 : Title ==============================================
s1 = slides[0]
set_shape(s1, "FINAL YEAR PROJECT", ["FINAL YEAR PROJECT"])
set_shape(s1, "SolarMind", ["Admissions QA"])
set_shape(
    s1,
    "An AI-Based Smart Energy Manager with Fault Detection and Secure Load Control for Solar-Powered Homes and Shops",
    ["Table-Aware, Citation-Grounded Question Answering with Calibrated Abstention for English and Roman Urdu Administrative Documents"],
    font_size=14,
)
team_shape = s1.shapes[4]
set_tf(
    team_shape.text_frame,
    [
        "Team Members",
        *[f"{n} ({r})" for n, r in ACTIVE_MEMBERS],
        "Supervisor: Ma'am Amna Ikram",
        "NUTECH  |  BS Computer Science  |  Section CS23A",
    ],
    font_size=11.5,
    bold=False,
)

# ============ SLIDE 2 : Roadmap ============================================
s2 = slides[1]
set_shape(s2, "Slides 3–11 cover the proposal; questions follow on slide 12.",
          ["Slides 3–11 present the refined proposal; preliminary evaluation backup follows slide 12."], font_size=9)

# ============ SLIDE 3 : Problem ============================================
s3 = slides[2]
set_shape(s3, "Wasted solar energy", ["Same questions, every season"])
set_shape(s3, "Heavy appliances run at the wrong time, so solar power goes unused while the grid is still paid for.",
          ["Helpline and Facebook pages are flooded with repeated questions on eligibility, fees, dates and merit."], font_size=11.5)
set_shape(s3, "Silent system faults", ["Generic bots invent facts"])
set_shape(s3, "Dirty panels, shading, ageing batteries and loose wires go unnoticed and steadily cut output.",
          ["A model answering from memory can quote last year's fee or a wrong deadline, costing a student their admission."], font_size=11.5)
set_shape(s3, "Costly, unsafe systems", ["Official sources disagree"])
set_shape(s3, "Smart energy systems are expensive, and remote control without security invites tampering.",
          ["Live NUTECH pages list two different UG fee tables (Fall 2027 vs 2025) and Prospectus 2026 gives a third security deposit."], font_size=11.5)
set_shape(
    s3,
    "Rising electricity costs and unreliable supply push homes and shops toward solar power.\nMost small installations have no intelligence: users cannot see losses or manage loads.\nA low-cost, secure, AI-driven manager can raise savings and protect the investment.",
    [
        "Students ask in English and Roman Urdu ('admission fee kitni hai?'); a wrong fee or date is costly, so grounded answers matter more than coverage.",
        "Live NUTECH sources (30 Dec 2026) disagree: Fall 2027 page (admission 35,000; semester 160,000) vs 2025 fee page (30,000; 148,600) vs Prospectus 2026.",
        "Preliminary: a naive flat-chunk retrieval baseline answered only 5/20 hand-written test questions (retrieval-only, no LLM).",
    ],
    font_size=10,
)

# ============ SLIDE 4 : Aim & objectives ====================================
s4 = slides[3]
set_shape(s4, "Aim:  To design and build a low-cost AI energy manager that increases solar self-use, detects faults early and controls loads securely.",
          ["Aim: Design and build a table-aware, citation-grounded question answering system for NUTECH admission documents that refuses to answer when the evidence is missing."], font_size=12)
objs = [
    ("Build an ESP32 unit measuring solar, battery, grid and load power", "Build a dated corpus: admission pages, fee/refund pages and Prospectus 2026"),
    ("Train ML models to forecast solar generation and load demand", "Table-aware chunking: keep each fee, date and eligibility row intact"),
    ("Detect faults: dirty panels, shading, battery ageing, loose wiring", "English + Roman Urdu retrieval with a domain glossary and query expansion"),
    ("Schedule and switch non-essential loads automatically using relays", "Citation-grounded answers with document, page/section and date shown"),
    ("Develop a mobile app for monitoring, savings, alerts and remote control", "Calibrated abstention and hand-off when documents do not support an answer"),
    ("Secure all communication with encryption and signed commands", "Flag conflicting values across document versions; evaluate on real questions"),
]
for old, new in objs:
    set_shape(s4, old, [new], font_size=11)

# ============ SLIDE 5 : Existing solutions & gap ============================
s5 = slides[4]
set_shape(s5, "Existing Solutions and Research Gap", ["Existing Solutions and the Gap"])
table = [sh for sh in s5.shapes if sh.has_table][0].table
table_data = [
    ["Existing solution", "What it offers", "Limitation"],
    ["University website / Prospectus (manual search)", "Official dated documents; fee, merit and eligibility tables",
     "Fees disagree across pages and versions; no table search; Roman Urdu unsupported"],
    ["General LLM chatbots", "Fluent answers in English and Roman Urdu",
     "Answer from memory; invent fees/dates; no citation, no refusal, no document version"],
    ["Standard RAG pipelines", "Retrieve-then-generate from PDFs",
     "Fixed-size chunks split fee tables; no date/version handling; no abstention; no Roman Urdu benchmark"],
]
for ri, row in enumerate(table_data):
    for ci, txt in enumerate(row):
        set_tf(table.cell(ri, ci).text_frame, [txt], font_size=8.5 if ri else 9.5, bold=(ri == 0))
set_shape(s5, "Research Gap", ["What Is Missing Today"])
set_shape(s5, "No affordable system combines forecast-driven load scheduling, multi-fault detection and secure remote control in one solution for small homes and shops. SolarMind closes this gap.",
          ["Our review found no public benchmark that jointly evaluates table-aware retrieval, version-conflict disclosure, Roman Urdu support and calibrated abstention for university admission documents. Preliminary retrieval-only evidence: a naive flat-chunk baseline scored 5/20 (hand-written, tuned test set)."], font_size=10)

# ============ SLIDE 6 : Proposed solution ==================================
s6 = slides[5]
set_shape(s6, "A low-cost AI energy manager for homes and shops that use solar power.",
          ["Not another PDF chatbot: a reliability-focused document QA pipeline for admission tables in English and Roman Urdu."], font_size=11.5)
cards6 = [
    ("Measure", "Solar, battery, grid and load power in real time\nCurrent and voltage sensors\nESP32 data logging",
     "Ingest & structure", "Official NUTECH pages + Prospectus 2026\nClean text; preserve table rows\nAttach document, page and date"),
    ("Predict", "Forecast generation and demand with ML\nWeather and usage history\nPeak-sun scheduling",
     "Retrieve across languages", "Section + table-row chunks, BM25\nEnglish / Roman Urdu glossary expansion\nRecency prior for Fall 2027 page"),
    ("Control", "Switch non-essential loads using relays\nBattery-aware priorities\nManual and auto modes",
     "Ground, cite, flag conflicts", "Answer only from retrieved evidence\nCite document, page/section and date\nShow both values when sources disagree"),
    ("Protect", "Detect faults and secure remote access\nEarly fault alerts\nEncrypted, signed commands",
     "Abstain & hand off", "Refuse when coverage or answer type is unsupported\nHand-off with admissions contact / office\nNo answer from model memory"),
]
for old_t, old_b, new_t, new_b in cards6:
    set_shape(s6, old_t, [new_t], font_size=10.5)
    set_shape(s6, old_b, new_b.split("\n"), font_size=9)
set_shape(s6, "Key result: higher solar self-use, lower bills, safer and better-maintained systems.",
          ["What makes our system different: it reads admission tables properly, shows the source and date, understands Roman Urdu, and refuses when the documents do not contain the answer."], font_size=10.5)

# ============ SLIDE 7 : Workflow ============================================
s7 = slides[6]
set_shape(s7, "Sensors", ["Official documents"], font_size=9.5)
set_shape(s7, "Current & voltage readings", ["Admissions page · fee page · Prospectus"], font_size=8.5)
set_shape(s7, "ESP32 Unit", ["Ingestion"])
set_shape(s7, "Reads data, drives relays", ["Clean, split sections & table rows, attach dates"], font_size=8.5)
set_shape(s7, "Cloud + ML", ["Retrieval + grounding"])
set_shape(s7, "Forecasts, fault detection", ["English / Roman Urdu query expansion · BM25 + recency"], font_size=8.5)
set_shape(s7, "Mobile App", ["Answer or refusal"])
set_shape(s7, "Monitoring and control", ["Citation + date + conflict flag or hand-off"], font_size=8.5)
steps7 = [
    ("Sensors sample solar, battery, grid and load power.", "Collect official NUTECH pages and Prospectus 2026; extract tables row by row."),
    ("Cloud ML forecasts output and demand and checks for faults.", "Build section + table-row chunks with source and date metadata; index with BM25."),
    ("Scheduler picks loads to run or cut based on forecast and battery.", "Expand English / Roman Urdu terms; rank chunks; prefer the newest dated source."),
    ("ESP32 switches relays; app shows alerts and savings.", "Return cited evidence, or refuse and hand off when support is low."),
]
for old, new in steps7:
    set_shape(s7, old, [new], font_size=8.5)
for old, new in [("Measure", "Collect"), ("Analyse", "Index"), ("Decide", "Retrieve"), ("Act", "Answer or refuse")]:
    set_shape(s7, old, [new], font_size=9.5)
set_shape(s7, "All links between device, cloud and app are encrypted and signed.",
          ["Prototype v1 is retrieval-only; the planned answer layer generates only from the retrieved, dated evidence (no answer from memory)."], font_size=8.5)

# ============ SLIDE 8 : Scope ==============================================
s8 = slides[7]
set_shape(s8, "ESP32 prototype on a safe low-voltage solar setup\nML forecasting and fault detection\nRelay-based load switching\nMobile app and secure cloud link",
          ["NUTECH UG admission documents (Fall 2027 page, fee/refund pages, Prospectus 2026)",
           "English and Roman Urdu questions",
           "Table-aware retrieval, citation, conflict flagging, abstention",
           "Preliminary test set done; real applicant questions next (with permission)"], font_size=10.5)
set_shape(s8, "High-voltage or grid-tied installation\nCertified electrical safety systems\nCommercial-scale deployment",
          ["Admissions advice or eligibility guarantees; official notices take priority",
           "Personal applicant data, accounts, document scanning, voice input",
           "Other universities and non-admission topics (hostel, transport)",
           "Future extensions (not core): room/office referral, 8-semester roadmap, orientation guidance — pending data and supervisor approval"], font_size=10.5)
set_shape(s8, "Technical: low-cost ESP32, sensors and open ML tools\nEconomic: small hardware budget, free software\nOperational: team skills cover embedded, ML and mobile",
          ["Technical: dated document corpus + working BM25 retrieval prototype already built (Python)",
           "Economic: public official documents; no hardware, no paid API needed for retrieval",
           "Operational: scope splits into 3 modules for a small 2–3 member team"], font_size=10)

# ============ SLIDE 9 : Methodology & validation ===========================
s9 = slides[8]
set_shape(s9, "Iterative, prototype-driven development with testing at each stage.",
          ["Build, test, improve: start from a 20-question test set and a simple baseline, then build the answer layer."], font_size=11.5)
for old, new in zip(
    ["Requirements", "Hardware build", "ML models", "App & cloud", "Security", "Test & demo"],
    ["Corpus & tests", "Table-aware chunks", "Retrieval + Roman Urdu", "Abstention rule", "Answer layer", "Evaluation & report"],
):
    set_shape(s9, old, [new], font_size=9.5)
set_shape(s9, "Agile sprints with weekly supervisor reviews\nPython for ML; ESP32 firmware; cross-platform app\nVersion control and documented milestones\nTest on recorded data before live hardware",
          ["Agile sprints with weekly supervisor reviews",
           "Python + BM25 first; no paid API needed for the retrieval baseline",
           "Dated corpus snapshot (30 Dec 2026); version control; reproducible scripts",
           "Answers only from retrieved, dated evidence; conflict flagging next"], font_size=9.5)
set_shape(s9, "Forecast accuracy: MAE / RMSE vs actual output\nFault detection: precision, recall, F1-score\nSensor readings checked against a multimeter\nRelay response time and app usability tests\nSecurity checks on encryption and command signing",
          [f"Test set: 20 questions = 18 answerable (English 16 + Roman Urdu 2) + 2 unanswerable traps",
           f"Naive flat-chunk baseline vs table-aware prototype: fully correct {ns['naive_correct']}/20 vs {ns['proto_correct']}/20",
           f"Top-1 evidence: {ns['naive_sup1']}/{n_ans} ({naive_pct:.0f}%) vs {ns['proto_sup1']}/{n_ans} ({proto_pct:.0f}%); top-3: {ns['naive_sup3']}/{n_ans} vs {ns['proto_sup3']}/{n_ans}",
           f"Correct refusals on unanswerable: {ns['naive_refusals']}/2 vs {ns['proto_refusals']}/2",
           "Preliminary test results on our own 20 questions; real applicant questions next"], font_size=9)

# ============ SLIDE 10 : Timeline ==========================================
s10 = slides[9]
timeline = [
    ("Requirements & design", "Corpus, 20-question test set & proposal"),
    ("Hardware prototype", "Naive baseline + table-aware retrieval"),
    ("Data collection & ML models", "Roman Urdu glossary + abstention rule"),
    ("Mobile app & cloud", "Answer layer with citations & dates"),
    ("Security implementation", "Conflict flags + human hand-off"),
    ("Testing & validation", "Held-out real-question evaluation"),
    ("Report & final demo", "Final report + live demo"),
]
for old, new in timeline:
    set_shape(s10, old, [new], font_size=9)
milestone_shape = [sh for sh in s10.shapes if sh.has_text_frame and sh.text_frame.text.strip().startswith("Milestones:")][0]
set_tf(milestone_shape.text_frame,
       ["Milestones:  M1 corpus + test set ready (31 Dec 2026)  ·  M3 prototype v1 validated  ·  M5 citation-grounded answer layer  ·  M7 held-out evaluation  ·  M8 final report & demo"], font_size=8.5)

# ============ SLIDE 11 : Resources/Risks/Roles/Deliverables ================
s11 = slides[10]
set_shape(s11, "ESP32, current/voltage sensors, relays, small solar panel and battery\nPython ML stack, cloud hosting, mobile SDK\nPublic weather and solar datasets",
          ["Official NUTECH pages (admissions Fall 2027, fee structure, refund policy) + Prospectus 2026",
           "Python (BM25, matplotlib); 8 web pages + 159-page prospectus (30 Dec 2026); no hardware",
           "Admissions office contact for questions and permission (later milestone)"], font_size=10)
set_shape(s11, "Sensor noise: calibrate and filter data\nLimited real data: use public datasets plus own logs\nSchedule slip: weekly reviews, prioritised features\nSafety: low-voltage prototype only",
          ["Documents change: snapshot dates, recency prior, show conflicting values",
           "Small hand-built test set: collect real applicant questions, held-out evaluation",
           "Hallucination risk: answer only from retrieved evidence; abstain when unsupported",
           "Roman Urdu variety: glossary expansion + separate evaluation; weekly reviews"], font_size=9.5)
set_shape(s11, "Abdullah Iftikhar: [Team Leader + Hardware]\nMuhammad Shoaib Khan: [ML Engineering for forecasting]\nMuhammad Moazzan: [Fault Detection and Testing of app]\nMuhammad Zaheer: [Mobile App and Cloud]",
          [f"{ACTIVE_MEMBERS[0][0]}: Data, documents & table-aware chunking",
           f"{ACTIVE_MEMBERS[1][0]}: Retrieval, Roman Urdu & evaluation",
           f"{ACTIVE_MEMBERS[2][0]}: Generation, UI & demo"], font_size=9.5)
set_shape(s11, "Hardware prototype (ESP32, sensors, relays)\nTrained forecasting and fault models\nMobile app and secure communication\nFinal report and live demonstration",
          ["Document pipeline + dated corpus snapshot",
           "Table-aware retrieval with English / Roman Urdu support",
           "Citation-grounded answer layer with refusal + conflict flags",
           "Evaluation report and final live demonstration"], font_size=9.5)

# ============ SLIDE 12 : Thank you =========================================
s12 = slides[11]
set_shape(s12, "Questions and feedback are welcome.",
          ["Questions and feedback are welcome. Preliminary evaluation details in backup slides 13–17."], font_size=13)
set_shape(s12, "SolarMind", ["Admissions QA"])

# ============ BACKUP SLIDES 13-17 ==========================================
CONTENT_LAYOUT = prs.slide_layouts.get_by_name("CONTENT") or prs.slide_layouts[1]
NAVY = RGBColor(0x14, 0x21, 0x3D)
ORANGE = RGBColor(0xE0, 0x8A, 0x1E)
GREY = RGBColor(0x55, 0x5F, 0x6D)


def add_backup_slide(title):
    sl = prs.slides.add_slide(CONTENT_LAYOUT)
    for ph in list(sl.placeholders):
        ph._element.getparent().remove(ph._element)
    tb = sl.shapes.add_textbox(Inches(0.5), Inches(0.30), Inches(9.0), Inches(0.55))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    r = p.add_run()
    r.text = title
    r.font.name = "Georgia"
    r.font.size = Pt(23)
    r.font.bold = True
    r.font.color.rgb = NAVY
    bar = sl.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.5), Inches(0.95), Inches(0.9), Inches(0.05))
    bar.fill.solid()
    bar.fill.fore_color.rgb = ORANGE
    bar.line.fill.background()
    return sl


def add_textbox(sl, x, y, w, h, text, size=11, bold=False, color=GREY):
    tb = sl.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.02)
    tf.margin_right = Inches(0.02)
    tf.margin_top = Inches(0.0)
    tf.margin_bottom = Inches(0.0)
    lines = text if isinstance(text, list) else [text]
    for i, line in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.space_after = Pt(3)
        r = p.add_run()
        r.text = line
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.color.rgb = color
        r.font.name = "Calibri"
    return tb


def add_table(sl, x, y, w, h, data, col_widths=None, font_size=9, header_size=9.5):
    rows, cols = len(data), len(data[0])
    shape = sl.shapes.add_table(rows, cols, Inches(x), Inches(y), Inches(w), Inches(h))
    tbl = shape.table
    if col_widths:
        for i, cw in enumerate(col_widths):
            tbl.columns[i].width = Inches(cw)
    for ri, row in enumerate(data):
        for ci, txt in enumerate(row):
            cell = tbl.cell(ri, ci)
            cell.text = ""
            tf = cell.text_frame
            tf.word_wrap = True
            p = tf.paragraphs[0]
            r = p.add_run()
            r.text = txt
            r.font.size = Pt(header_size if ri == 0 else font_size)
            r.font.bold = (ri == 0)
            r.font.name = "Calibri"
            r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF) if ri == 0 else NAVY
            if ri == 0:
                cell.fill.solid()
                cell.fill.fore_color.rgb = NAVY
            else:
                cell.fill.solid()
                cell.fill.fore_color.rgb = RGBColor(0xF2, 0xF5, 0xF9) if ri % 2 == 0 else RGBColor(0xFF, 0xFF, 0xFF)
    return shape


# --- Backup 13: accuracy by category ---------------------------------------
b13 = add_backup_slide("Backup: Evaluation Accuracy by Category")
pic = b13.shapes.add_picture(str(QA / "fig_category_accuracy.png"), Inches(0.5), Inches(1.05), width=Inches(8.6))
pic_h = pic.height / 914400
add_textbox(
    b13, 0.55, 1.05 + pic_h + 0.05, 9.0, 0.55,
    ["Naive top-1 hits 0–50% on fee tables, dates, merit, scholarship, refunds and Roman Urdu; table-aware prototype v1 reaches 100% in these categories.",
     "Documents is 0% top-1 for both: the 'three vs four photocopies' conflict surfaces only in top-3 (18/18 answerable questions supported in top-3)."],
    size=9.5, color=NAVY,
)

# --- Backup 14: overall result ---------------------------------------------
b14 = add_backup_slide("Backup: Preliminary Evaluation - Overall Result")
pic = b14.shapes.add_picture(str(QA / "fig_overall.png"), Inches(0.45), Inches(1.08), width=Inches(9.1))
pic_h = pic.height / 914400
add_textbox(
    b14, 0.55, 1.08 + pic_h + 0.06, 9.0, 0.6,
    [f"Retrieval-only, 20 hand-written questions (18 answerable + 2 unanswerable). Fully correct: naive baseline {ns['naive_correct']}/20 vs prototype v1 {ns['proto_correct']}/20.",
     "No LLM in either system: 'supported' = reference evidence present in the retrieved chunk(s). Prototype rules were tuned on this same test set — preliminary and optimistic; real applicant questions next."],
    size=9.5, color=NAVY,
)

# --- Backup 15: live document conflicts ------------------------------------
b15 = add_backup_slide("Backup: Live NUTECH Fee Conflicts")
add_textbox(b15, 0.55, 1.05, 9.0, 0.3, "Undergraduate fee tables as found on 30 Dec 2026 (the conflict is the motivation):", size=10.5, bold=True, color=NAVY)
add_table(
    b15, 0.55, 1.42, 9.0, 2.55,
    [
        ["Fee item (PKR)", "Admissions page (Fall 2027)", "Fee-structure page (UG Fee Structure 2025)", "Prospectus 2026 (PDF p.67)"],
        ["Application processing", "5,000", "3,000", "3,000"],
        ["Admission (one-time)", "35,000", "30,000", "30,000"],
        ["Security deposit (refundable)", "20,000", "10,000", "25,000"],
        ["Misc. charges", "7,500", "7,500", "7,500"],
        ["Semester fee, other UG", "160,000", "148,600", "148,600"],
        ["Semester fee, BET Civil", "92,500", "92,500", "92,500"],
    ],
    col_widths=[1.8, 2.2, 2.7, 2.3], font_size=9, header_size=8.5,
)
add_textbox(
    b15, 0.55, 4.12, 9.0, 1.1,
    ["Other conflicts: required attested photocopies = three (admissions page) vs four (Prospectus 2026, PDF p.63).",
     "Eligibility: admissions page lists Engineering SSC 50% + HSSC 60%; Prospectus p.62 shows 60% + 60% for engineering and p.64 says <60% SSC is ineligible for any UG programme (50% for technology).",
     "Design response: every chunk carries a document + date; answers must cite the source, prefer the newest dated page, and show both values when sources disagree."],
    size=9.5, color=NAVY,
)

# --- Backup 16: test set, metrics & limitations ----------------------------
b16 = add_backup_slide("Backup: Test Set, Metrics & Limitations")
add_textbox(b16, 0.55, 1.08, 4.35, 4.2, [
    "Test set (20 hand-written questions, 30 Dec 2026)",
    "• Fee tables: 4 questions (one multi-row sum; two version-conflict probes)",
    "• Dates: 3 questions (NUET-1, NUET-2 deadline, merit list)",
    "• Eligibility: 2 (BS CS marks; DAE holder eligibility)",
    "• Merit: 2 (weightage formula; 80/75/70 calculation)",
    "• Scholarship: 1 · Documents: 1 (conflict) · Refund: 2 · Programme: 1",
    "• Roman Urdu: 2 ('...kitne marks chahiye?', 'Admission fee kitni hai?')",
    "• Unanswerable traps: 2 (hostel fee, Rawalpindi bus service)",
], size=9.5, color=NAVY)
add_textbox(b16, 5.1, 1.08, 4.45, 4.2, [
    "Metrics",
    "• Supported@1 / @3: all reference values present in the top-1 / top-3 chunks",
    "• Citation@1: top-1 chunk comes from the expected document",
    "• Correct refusal: system abstains on the two unanswerable questions",
    "• Fully correct: supported@1, or correct refusal for unanswerable",
    "",
    "Limitations (stated on purpose)",
    "• Retrieval-only: no LLM was used in this evaluation; 'supported' is evidence presence, not a generated answer.",
    "• 20 hand-written questions; reference answers written by the team from the live pages.",
    "• Prototype stopword list, glossary, recency weight and abstention rule were tuned on this test set, so 18/20 is optimistic.",
    "• Single snapshot of the documents (30 Dec 2026); pages can change.",
], size=9, color=NAVY)

# --- Backup 17: naive failure examples -------------------------------------
b17 = add_backup_slide("Backup: Why the Naive Baseline Fails (Examples)")
add_table(
    b17, 0.45, 1.02, 9.2, 4.10,
    [
        ["ID", "Question (short)", "Naive top-1 result", "Prototype v1 top-1 result"],
        ["F1", "Application processing fee, Fall 2027?", "Boilerplate chunk; fee table split (miss)", "Fee Structure: PKR 5,000 (supported)"],
        ["F3", "Total first-semester cost, BS AI?", "Stale 2025/PG fee table (miss)", "Fall 2027 fee table rows (supported)"],
        ["D1", "When is NUET-1?", "Prospectus admissions text (miss)", "NUET-1 row: 03 Jan 2027 (supported)"],
        ["M1", "How is merit calculated?", "Boilerplate chunk (miss)", "Merit Criteria table (supported)"],
        ["S1", "Who gets the Talent Scholarship?", "Scholarships page without rule (miss)", "Scholarship rule (supported)"],
        ["R1", "Refund within 10 days?", "Wrong refund row, 30/31 days (miss)", "10th-day row: 100% refund (supported)"],
        ["DOC1", "How many attested copies?", "Merit chunk; documents missed; no conflict", "Only in top-3: three vs four"],
        ["U1", "Monthly hostel fee?", "Answers from a hostel facilities page (no abstention)", "Refused + hand-off (correct)"],
        ["RU2", "Admission fee kitni hai?", "Refund page returned; stale fee (miss)", "Fall 2027 fee: PKR 35,000 (supported)"],
    ],
    col_widths=[0.55, 2.15, 3.25, 3.25], font_size=8.5, header_size=8.5,
)

prs.save(DST)

# --- post-process: replace template branding ("SolarMind") in layout/metadata
import re
import shutil
import zipfile

tmp = DST.with_suffix(".tmp.pptx")
with zipfile.ZipFile(DST, "r") as zin, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        data = zin.read(item.filename)
        if item.filename.endswith(".xml"):
            xml = data.decode("utf-8", errors="ignore")
            if "SolarMind" in xml:
                xml = xml.replace("SolarMind", "Admissions QA")
                data = xml.encode("utf-8")
        zout.writestr(item, data)
shutil.move(tmp, DST)
print("saved:", DST, "slides:", len(prs.slides))
