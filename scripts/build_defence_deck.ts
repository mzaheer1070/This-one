import fs from 'node:fs';
import path from 'node:path';
import PptxGenJS from 'pptxgenjs';
import PDFDocument from 'pdfkit';

// ---------------------------------------------------------------------------
// Visual design tokens (Dark Navy + White + Restrained Teal/Blue)
// ---------------------------------------------------------------------------
const C = {
  navy: '0F1E36',
  navyMid: '1E3A5F',
  navyLight: 'EBF1F6',
  accent: '0284C7',
  accentSoft: 'E0F2FE',
  teal: '0F766E',
  tealSoft: 'CCFBF1',
  amber: 'B45309',
  amberSoft: 'FEF3C7',
  amberBorder: 'F59E0B',
  rose: 'BE123C',
  roseSoft: 'FFE4E6',
  ink: '0F172A',
  body: '334155',
  muted: '64748B',
  border: 'CBD5E1',
  surface: 'F8FAFC',
  white: 'FFFFFF',
};

const FONT = 'Calibri';
const SLIDE_W = 13.333;
const SLIDE_H = 7.5;

const PROJECT_TITLE =
  'Admissions QA — Table-Aware, Citation-Grounded Question Answering with Calibrated Abstention for English and Roman Urdu Administrative Documents';

const FOOTER_TEXT = 'NUTECH • Department of Computer Science • BSCS CS-23A • FYP Design Defence (SRS & SDS)';

const SPEAKER_NOTES: string[] = [
  // Slide 1 (0:00 - 0:25 = 25s)
  `[0:00–0:25 | 25s] Assalam-o-Alaikum respected panel members. Today we present our BSCS Final Year Project Design Defence (SRS and SDS): Admissions QA — Table-Aware, Citation-Grounded Question Answering with Calibrated Abstention for English and Roman Urdu Administrative Documents. Our team is Muhamad Zaheer (F23605043), Muhammad Mozzan (F23605016), and Abdullah Iftikhar (F23605042), supervised by Ma'am Amna Ikram. (Note: confirm exact spelling of Muhamad/Muhammad Mozzan against university registration records before presenting.)`,

  // Slide 2 (0:25 - 0:40 = 15s)
  `[0:25–0:40 | 15s] Here is our roadmap: we cover the problem and real NUTECH conflicts, our aim and measurable objectives, existing solutions and our qualified research gap, the proposed system and honest implementation status, our SRS/SDS architecture, scope, methodology with preliminary pilot results, timeline, risks, team roles, and a short live retrieval demonstration.`,

  // Slide 3 (0:40 - 1:30 = 50s)
  `[0:40–1:30 | 50s] This is not a generic chatbot pitch—it addresses four concrete reliability failures in administrative document QA. Official NUTECH information is spread across web pages and a 159-page prospectus, packed inside numeric tables, queried in English and Roman Urdu, and contains real version conflicts. On 30 December 2026 we verified five real discrepancies across live sources: the Fall 2027 admissions page lists application fee as PKR 5,000, admission fee as 35,000, and semester fee as 160,000, while the 2025 fee page and Prospectus 2026 (p.67) list 3,000, 30,000, and 148,600. Attested photocopies are three on the web page versus four in Prospectus p.63. Engineering SSC eligibility is 50% on the web page versus 60% in the prospectus. A model guessing from memory or stale text can directly mislead applicants.`,

  // Slide 4 (1:30 - 2:10 = 40s)
  `[1:30–2:10 | 40s] Our aim is to build and reproducibly evaluate a reliability-aware QA pipeline over official NUTECH admissions documents in English and Roman Urdu. On this slide we cleanly separate completed v1 objectives from planned Phase 1 and Phase 2 targets. Currently implemented: official corpus ingestion (9 docs), table-aware section and row chunking, Roman Urdu glossary expansion v1, BM25 with a Fall 2027 recency prior, coverage and answer-type abstention v1, and our reproducible evaluation scripts. Planned next: multilingual dense embeddings with RRF hybrid retrieval, automatic cross-version conflict detection and disclosure, evidence-constrained answer generation, a full web UI, and a 50–100 query held-out benchmark.`,

  // Slide 5 (2:10 - 3:10 = 60s)
  `[2:10–3:10 | 60s] Admissions RAG already exists, so we do not claim to invent RAG, BM25, chunking, or abstention. Academic work covers individual pieces: Simiuc & Alexandrescu (2026), Marcel (EMNLP 2025), URAG (2025), and especially Tran, Nguyen & Ngo (2026, Can Tho University), which is the closest prior work using parent-child chunking for Vietnamese admissions fees and quotas. On language, Butt et al. (2025), Maqbool et al. (2025), and CUIConnect (2026) examine Urdu/Roman Urdu systems. TimelyRAG (2026), T-GRAG (2025), and Vera-Life (2026) study versioned evidence, while UAEval4RAG (ACL 2025) and CiteGuard-RAG (2026) define refusal metrics. Crucially, Dey's 2026 review of 59 studies found only 10 tested on real user questions. Our qualified gap is that our review found no public, reproducible evaluation jointly combining all four reliability challenges on English/Roman Urdu Pakistani administrative documents.`,

  // Slide 6 (3:10 - 4:10 = 60s)
  `[3:10–4:10 | 60s] This slide maps every Admissions QA feature to its exact current status using green for Implemented, blue for Implemented v1, and dashed amber for Planned. Today, our retrieval prototype handles document ingestion, table-aware chunking (201 clean chunks versus 481 naive flat chunks), Roman Urdu glossary expansion v1, BM25 ranking with a 1.20x Fall 2027 recency prior, citation metadata attachment, and an IDF-weighted coverage plus answer-type refusal rule (threshold 0.35). We deliberately mark automatic conflict detection, dual-source disclosure, evidence-constrained LLM answer generation, dense hybrid RRF search, and the full end-user web app as Planned. Today's prototype is a retrieval and evaluation workbench, not a complete deployed conversational app.`,

  // Slide 7 (4:10 - 5:50 = 100s)
  `[4:10–5:50 | 100s] Here is our SDS system architecture. Solid boxes show the 11 implemented stages running today: (1) 8 official HTML pages plus the 159-page Prospectus 2026 PDF; (2) text extraction to UTF-8; (3) section-aware and single-row table chunking; (4) metadata tagging (document, section/page, date) into the index; (5) user query input; (6) lowercase, stopword removal, and Roman Urdu glossary expansion; (7) BM25 lexical scoring with a configurable 1.20x Fall 2027 recency prior; (8) top-3 candidate selection; (9) IDF-weighted coverage threshold (0.35) and regex answer-type checks for fees and dates; (10) either supported evidence pass or calibrated refusal with Admissions Office handoff; and (11) source metadata and raw chunk display. Notice the dashed amber zone at the bottom: multilingual dense embeddings + RRF, automatic conflict detection and dual-source disclosure, evidence-constrained answer generation (JSON with inline citations), and the full web UI are strictly planned next phases, cleanly decoupled from the core retrieval pipeline.`,

  // Slide 8 (5:50 - 6:25 = 35s)
  `[5:50–6:25 | 35s] To keep delivery realistic for three BSCS students, our scope focuses on public NUTECH undergraduate admissions documents in English and Roman Urdu covering fees, eligibility, merit, NUET dates, scholarships, documents, and refunds. Our target users are applicants, parents, admissions staff, and researchers. Out of scope: online fee payments, student logins, ERP/Odoo integration, live merit-list scraping, WhatsApp bots, and campus services like hostel booking or parking. Core retrieval runs locally on CPU with zero paid API dependency. Main current limitations: BM25-only (no dense vectors yet), small glossary, no LLM answer generator, and no runtime conflict flags yet.`,

  // Slide 9 (6:25 - 7:15 = 50s — includes reconciled 16/18 vs 14/18 explanation + caveats)
  `[6:25–7:15 | 50s] Our development follows an iterative 9-stage lifecycle with reproducible baselines. On our preliminary retrieval-only pilot of 20 hand-written questions (16 English answerable, 2 Roman Urdu answerable, 2 unanswerable traps), the naive 600-character flat-chunk BM25 baseline achieves 5/18 (28%) Support@1, 9/18 (50%) Support@3, 0/2 refusals, and 5/20 (25%) overall. Our table-aware prototype v1 achieves 16/18 (89%) Support@1, 18/18 (100%) Support@3, 2/2 refusals, and 18/20 (90%) overall. Note on the earlier 14/18 vs 16/18 question: we verified directly against eval_results.json—14/16 is English-only Support@1, plus 2/2 Roman Urdu equals 16/18 total answerable Support@1. There is no data conflict. Caveats: this is retrieval-only with no LLM, hand-written, small (n=20), and tuned in-sample—so results are optimistic and cannot be generalized. Planned metrics on a 50–100 held-out dual-annotated benchmark include conflict recall, citation faithfulness, exact numeric accuracy, and latency.`,

  // Slide 10 (7:15 - 7:35 = 20s)
  `[7:15–7:35 | 20s] Our proposed remaining roadmap separates completed December 2026 foundation work—corpus, manual conflict audit, 20-question pilot, BM25 prototype, and SRS/SDS draft—from proposed next phases: finalizing design and dual-annotated 50–100 query benchmark, adding multilingual dense + RRF retrieval, implementing automatic conflict detection and dual-source disclosure, building the evidence-constrained answer generator and full UI, running held-out ablation tests, and finishing the final thesis and live demo. Dates are proposed pending supervisor approval.`,

  // Slide 11 (7:35 - 8:05 = 30s)
  `[7:35–8:05 | 30s] Resources are lightweight and open-source: Python, local CPU, public NUTECH HTML/PDF documents, Git/GitHub, and our Node/Vite evaluation workbench. Key risks from our risk register—conflicting sources, PDF table errors, Roman Urdu variants, small test set/leakage, hallucination, and scope creep—are paired with concrete mitigations. Responsibilities follow our SRS: Muhamad Zaheer leads data ingestion, versioning, and table-aware chunking; Muhammad Mozzan leads retrieval, Roman Urdu expansion, and evaluation; Abdullah Iftikhar leads abstention, answer layer, UI, and demo. Deliverables are SRS, SDS, working prototype, benchmark dataset, evaluation reports, and final FYP report.`,

  // Slide 12 (8:05 - 9:45 = 100s total including 80s live demo + 20s close/transition)
  `[8:05–9:25 | 80s LIVE DEMO] Before closing, let us run a quick 80-second live demonstration of our implemented retrieval workbench: (1) English fee query: "What is the application processing fee for undergraduate admission under the Fall 2027 schedule?" — showing the clean row chunk with PKR 5,000 versus naive boilerplate chunk; (2) Roman Urdu query: "Admission fee kitni hai?" — showing glossary expansion retrieving PKR 35,000 instead of the refund page; (3) Source metadata & manual conflict audit table; (4) Unanswerable query: "What is the monthly hostel fee at NUTECH?" — showing the coverage + answer-type gate refusing safely rather than guessing. [9:25–10:00 | 35s] Thank you for your time. Our project title is Admissions QA, and we now welcome your questions and feedback.`,
];

// ---------------------------------------------------------------------------
// Helpers for PPTX layout
// ---------------------------------------------------------------------------
function addHeader(
  slide: PptxGenJS.Slide,
  kicker: string,
  title: string,
  slideNum: number,
  subtitle?: string,
) {
  slide.background = { color: C.surface };
  // Top thin accent bar
  slide.addShape('rect', { x: 0, y: 0, w: SLIDE_W, h: 0.08, fill: { color: C.navy }, line: { type: 'none' } });
  slide.addShape('rect', { x: 0, y: 0, w: 3.1, h: 0.08, fill: { color: C.accent }, line: { type: 'none' } });

  slide.addText(kicker.toUpperCase(), {
    x: 0.55,
    y: 0.28,
    w: 10.5,
    h: 0.24,
    fontFace: FONT,
    fontSize: 9.5,
    bold: true,
    color: C.accent,
    charSpacing: 1.1,
  });
  slide.addText(title, {
    x: 0.55,
    y: 0.52,
    w: 11.7,
    h: 0.44,
    fontFace: FONT,
    fontSize: 23,
    bold: true,
    color: C.navy,
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.55,
      y: 0.96,
      w: 12.1,
      h: 0.28,
      fontFace: FONT,
      fontSize: 11,
      color: C.muted,
    });
  }
  // Divider line
  slide.addShape('line', {
    x: 0.55,
    y: subtitle ? 1.28 : 1.02,
    w: 12.23,
    h: 0,
    line: { color: C.border, width: 0.75 },
  });

  // Footer
  slide.addShape('line', {
    x: 0.55,
    y: 7.06,
    w: 12.23,
    h: 0,
    line: { color: C.border, width: 0.5 },
  });
  slide.addText(FOOTER_TEXT, {
    x: 0.55,
    y: 7.12,
    w: 10.8,
    h: 0.25,
    fontFace: FONT,
    fontSize: 8.5,
    color: C.muted,
  });
  slide.addText(`${slideNum} / 12`, {
    x: 11.8,
    y: 7.12,
    w: 0.98,
    h: 0.25,
    fontFace: FONT,
    fontSize: 8.5,
    bold: true,
    color: C.navyMid,
    align: 'right',
  });
}

function addCard(
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  opts?: { fill?: string; border?: string; dash?: boolean },
) {
  slide.addShape('roundRect', {
    x,
    y,
    w,
    h,
    rectRadius: 0.06,
    fill: { color: opts?.fill ?? C.white },
    line: {
      color: opts?.border ?? C.border,
      width: opts?.dash ? 1.2 : 0.85,
      dashType: opts?.dash ? 'dash' : 'solid',
    },
  });
}

function addBadge(
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  text: string,
  kind: 'impl' | 'v1' | 'planned' | 'caveat',
) {
  const palette = {
    impl: { fill: C.tealSoft, color: C.teal, border: '5EEAD4' },
    v1: { fill: C.accentSoft, color: '0369A1', border: '7DD3FC' },
    planned: { fill: C.amberSoft, color: C.amber, border: C.amberBorder },
    caveat: { fill: C.roseSoft, color: C.rose, border: 'FDA4AF' },
  }[kind];
  slide.addShape('roundRect', {
    x,
    y,
    w,
    h: 0.24,
    rectRadius: 0.05,
    fill: { color: palette.fill },
    line: { color: palette.border, width: 0.6 },
  });
  slide.addText(text, {
    x,
    y: y + 0.01,
    w,
    h: 0.22,
    fontFace: FONT,
    fontSize: 7.5,
    bold: true,
    color: palette.color,
    align: 'center',
    valign: 'middle',
  });
}

function addBullets(
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  items: string[],
  fontSize = 10.5,
  color = C.body,
) {
  slide.addText(
    items.map((t) => ({
      text: t,
      options: { bullet: { indent: 14 }, paraSpaceAfter: 4.5 },
    })),
    { x, y, w, h, fontFace: FONT, fontSize, color, valign: 'top' },
  );
}

// ---------------------------------------------------------------------------
// Build Editable 12-Slide PPTX
// ---------------------------------------------------------------------------
async function buildPptx(outPath: string) {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'Muhamad Zaheer, Muhammad Mozzan, Abdullah Iftikhar';
  pptx.company = 'National University of Technology (NUTECH), Islamabad';
  pptx.title = PROJECT_TITLE;
  pptx.subject = 'BSCS FYP Design Presentation — SRS & SDS Defence';

  // ---------------- SLIDE 1: TITLE SLIDE ----------------
  {
    const s = pptx.addSlide();
    s.background = { color: C.navy };
    // Subtle geometric accent strip on right & bottom
    s.addShape('rect', { x: 0, y: 0, w: 0.22, h: SLIDE_H, fill: { color: C.accent }, line: { type: 'none' } });
    s.addShape('rect', { x: 9.7, y: 0, w: 3.633, h: SLIDE_H, fill: { color: '152847' }, line: { type: 'none' } });
    s.addShape('rect', { x: 9.7, y: 0, w: 0.04, h: SLIDE_H, fill: { color: C.accent }, line: { type: 'none' } });

    s.addText('NATIONAL UNIVERSITY OF TECHNOLOGY (NUTECH), ISLAMABAD', {
      x: 0.85,
      y: 0.72,
      w: 8.5,
      h: 0.3,
      fontFace: FONT,
      fontSize: 10.5,
      bold: true,
      color: '7DD3FC',
      charSpacing: 1.0,
    });
    s.addText('Department of Computer Science  •  FYP Design Presentation – CS-23', {
      x: 0.85,
      y: 1.02,
      w: 8.5,
      h: 0.28,
      fontFace: FONT,
      fontSize: 11.5,
      color: 'CBD5E1',
    });

    s.addText('Admissions QA', {
      x: 0.85,
      y: 1.72,
      w: 8.3,
      h: 0.65,
      fontFace: FONT,
      fontSize: 40,
      bold: true,
      color: C.white,
    });
    s.addText(
      'Table-Aware, Citation-Grounded Question Answering with Calibrated Abstention for English and Roman Urdu Administrative Documents',
      {
        x: 0.85,
        y: 2.48,
        w: 8.2,
        h: 1.25,
        fontFace: FONT,
        fontSize: 19,
        color: 'E2E8F0',
        lineSpacingMultiple: 1.22,
      },
    );

    s.addShape('line', { x: 0.85, y: 4.05, w: 7.8, h: 0, line: { color: C.accent, width: 1.5 } });

    // Metadata grid
    s.addText('DEFENCE TYPE', {
      x: 0.85, y: 4.35, w: 3.5, h: 0.22, fontFace: FONT, fontSize: 8.5, bold: true, color: '7DD3FC',
    });
    s.addText('SRS & SDS Design Defence\n1 January 2027 • BSCS CS-23A', {
      x: 0.85, y: 4.58, w: 3.9, h: 0.65, fontFace: FONT, fontSize: 12, color: C.white, lineSpacingMultiple: 1.3,
    });

    s.addText('OFFICIAL SUPERVISOR', {
      x: 4.95, y: 4.35, w: 4.0, h: 0.22, fontFace: FONT, fontSize: 8.5, bold: true, color: '7DD3FC',
    });
    s.addText("Ma'am Amna Ikram\nDepartment of Computer Science", {
      x: 4.95, y: 4.58, w: 4.2, h: 0.65, fontFace: FONT, fontSize: 12, color: C.white, lineSpacingMultiple: 1.3,
    });

    s.addText('RELIABILITY EVALUATION FOCUS (NOT A GENERIC CHATBOT)', {
      x: 0.85,
      y: 6.28,
      w: 8.3,
      h: 0.28,
      fontFace: FONT,
      fontSize: 9.5,
      bold: true,
      color: '94A3B8',
      charSpacing: 0.8,
    });

    // Right panel: Team members + 4 challenges pill summary
    s.addText('TEAM MEMBERS', {
      x: 10.1, y: 1.05, w: 2.9, h: 0.25, fontFace: FONT, fontSize: 9.5, bold: true, color: '7DD3FC', charSpacing: 1.0,
    });
    const members = [
      ['Muhamad Zaheer', 'F23605043'],
      ['Muhammad Mozzan', 'F23605016'],
      ['Abdullah Iftikhar', 'F23605042'],
    ];
    members.forEach(([name, reg], i) => {
      const y = 1.48 + i * 0.92;
      s.addShape('roundRect', {
        x: 10.1, y, w: 2.8, h: 0.74, rectRadius: 0.06,
        fill: { color: '1E3356' }, line: { color: '335380', width: 0.75 },
      });
      s.addText(name, { x: 10.26, y: y + 0.12, w: 2.5, h: 0.26, fontFace: FONT, fontSize: 12, bold: true, color: C.white });
      s.addText(reg, { x: 10.26, y: y + 0.40, w: 2.5, h: 0.22, fontFace: FONT, fontSize: 10, color: '93C5FD' });
    });

    s.addText('FOUR RESEARCH CHALLENGES', {
      x: 10.1, y: 4.65, w: 2.9, h: 0.25, fontFace: FONT, fontSize: 9, bold: true, color: '7DD3FC', charSpacing: 0.8,
    });
    s.addText(
      '1. Table-aware retrieval\n2. English & Roman Urdu\n3. Document version conflicts\n4. Evidence-based abstention',
      {
        x: 10.1, y: 4.98, w: 2.9, h: 1.35, fontFace: FONT, fontSize: 10.5, color: 'E2E8F0', lineSpacingMultiple: 1.45,
      },
    );
    s.addText('Live pilot corpus: 9 NUTECH docs', {
      x: 10.1, y: 6.45, w: 2.9, h: 0.25, fontFace: FONT, fontSize: 8.8, color: '94A3B8',
    });
    s.addNotes(SPEAKER_NOTES[0]);
  }

  // ---------------- SLIDE 2: PRESENTATION ROADMAP ----------------
  {
    const s = pptx.addSlide();
    addHeader(
      s,
      'Overview',
      'Presentation Roadmap',
      2,
      'Structured for a 10-minute defence including an 80-second live retrieval demonstration',
    );

    const steps = [
      ['01', 'Problem & Motivation', 'Why admissions QA breaks naive RAG; verified NUTECH conflicts', '0:40 – 1:30', 3],
      ['02', 'Aim & Objectives', 'Measurable targets split into Implemented vs. Planned', '1:30 – 2:10', 4],
      ['03', 'Related Work & Gap', 'Verified literature review & qualified research gap', '2:10 – 3:10', 5],
      ['04', 'Proposed Solution', 'Core capabilities with strict implementation-status legend', '3:10 – 4:10', 6],
      ['05', 'SRS & SDS Design', 'Functional requirements & 11-stage retrieval architecture', '4:10 – 5:50', 7],
      ['06', 'Scope & Methodology', 'Boundaries, feasibility, 20-Q pilot & planned benchmark', '5:50 – 7:15', '8–9'],
      ['07', 'Plan, Team & Demo', 'Timeline, risks, SRS roles, deliverables & live demo', '7:15 – 10:00', '10–12'],
    ] as const;

    steps.forEach(([num, heading, desc, time, slideRef], idx) => {
      const col = idx < 4 ? 0 : 1;
      const row = idx < 4 ? idx : idx - 4;
      const x = col === 0 ? 0.55 : 6.78;
      const y = 1.62 + row * 1.24;
      addCard(s, x, y, 6.0, 1.04);
      s.addShape('roundRect', {
        x: x + 0.16, y: y + 0.2, w: 0.62, h: 0.62, rectRadius: 0.08,
        fill: { color: col === 0 ? C.navy : C.navyMid }, line: { type: 'none' },
      });
      s.addText(num, {
        x: x + 0.16, y: y + 0.22, w: 0.62, h: 0.58,
        fontFace: FONT, fontSize: 16, bold: true, color: C.white, align: 'center', valign: 'middle',
      });
      s.addText(heading, {
        x: x + 0.94, y: y + 0.16, w: 3.6, h: 0.28, fontFace: FONT, fontSize: 13, bold: true, color: C.navy,
      });
      s.addText(desc, {
        x: x + 0.94, y: y + 0.46, w: 3.7, h: 0.46, fontFace: FONT, fontSize: 10, color: C.body,
      });
      s.addText(`Slide ${slideRef}\n${time}`, {
        x: x + 4.7, y: y + 0.25, w: 1.15, h: 0.52,
        fontFace: FONT, fontSize: 8.8, bold: true, color: C.accent, align: 'right', valign: 'middle',
      });
    });

    // Bottom anchor note
    addCard(s, 6.78, 5.34, 6.0, 1.04, { fill: C.navyLight, border: C.accent });
    s.addText('Core Framing Rule', {
      x: 7.02, y: 5.5, w: 5.5, h: 0.24, fontFace: FONT, fontSize: 10.5, bold: true, color: C.navy,
    });
    s.addText(
      'Framed strictly as an Information Retrieval & Reliability research project — not a generic PDF chatbot. Implemented and planned modules are separated throughout.',
      { x: 7.02, y: 5.76, w: 5.52, h: 0.52, fontFace: FONT, fontSize: 9.8, color: C.body },
    );
    s.addNotes(SPEAKER_NOTES[1]);
  }

  // ---------------- SLIDE 3: PROBLEM STATEMENT AND MOTIVATION ----------------
  {
    const s = pptx.addSlide();
    addHeader(
      s,
      'Problem & Motivation',
      'Problem Statement and Motivation',
      3,
      'Administrative QA fails in four measurable ways — verified directly on NUTECH live sources (30 Dec 2026)',
    );

    // Left: 4 problem cards
    const problems = [
      ['1. Scattered, Table-Heavy Documents', 'Key fees, merit weights, dates, and refund tiers live in multi-row tables across 8 web pages and a 159-page Prospectus PDF. Flat chunking splits numbers from headers.'],
      ['2. English & Roman Urdu Variance', 'Applicants ask code-mixed queries like "Admission fee kitni hai?" or "BS CS ke liye kitne marks chahiye?" Informal spellings degrade English-only retrieval.'],
      ['3. Conflicting Official Versions', 'Pages published at different dates disagree on fees, photocopies, and eligibility. Silent retrieval of stale data directly misleads applicants.'],
      ['4. Unsupported Guesses (Hallucination)', 'When evidence is missing (e.g., hostel fee, Rawalpindi bus route), naive RAG still outputs unrelated passages instead of refusing safely.'],
    ];
    problems.forEach(([hd, body], i) => {
      const y = 1.54 + i * 1.15;
      addCard(s, 0.55, y, 5.7, 1.0, { fill: C.white });
      s.addShape('rect', { x: 0.55, y, w: 0.1, h: 1.0, fill: { color: i % 2 === 0 ? C.navy : C.accent }, line: { type: 'none' } });
      s.addText(hd, { x: 0.8, y: y + 0.12, w: 5.3, h: 0.25, fontFace: FONT, fontSize: 11.5, bold: true, color: C.navy });
      s.addText(body, { x: 0.8, y: y + 0.39, w: 5.3, h: 0.54, fontFace: FONT, fontSize: 9.4, color: C.body });
    });

    // Right: Verified Live NUTECH Conflicts table
    addCard(s, 6.55, 1.54, 6.23, 4.6);
    s.addText('Verified Conflicts in Live NUTECH Sources (30 Dec 2026)', {
      x: 6.78, y: 1.7, w: 5.8, h: 0.28, fontFace: FONT, fontSize: 12, bold: true, color: C.navy,
    });
    s.addText('Extracted directly from data/extracted/ — snapshot dated 30 Dec 2026', {
      x: 6.78, y: 1.98, w: 5.8, h: 0.22, fontFace: FONT, fontSize: 9, color: C.muted,
    });

    const tableRows: PptxGenJS.TableRow[] = [
      [
        { text: 'Item', options: { bold: true, color: C.white, fill: { color: C.navy } } },
        { text: 'Fall 2027 Web Page', options: { bold: true, color: C.white, fill: { color: C.navy } } },
        { text: '2025 Fee / Prospectus 2026', options: { bold: true, color: C.white, fill: { color: C.navy } } },
      ],
      ['Application fee', 'PKR 5,000', 'PKR 3,000 (p.67 / 2025)'],
      ['Admission fee', 'PKR 35,000', 'PKR 30,000 (p.67 / 2025)'],
      ['Semester fee (UG)', 'PKR 160,000', 'PKR 148,600 (p.67 / 2025)'],
      ['Security deposit', 'PKR 20,000', 'PKR 10,000 (2025) / 25,000 (p.67)'],
      ['Attested copies', 'Three copies', 'Four copies each (p.63)'],
      ['Engg. eligibility', 'SSC 50% + HSSC 60%', 'SSC 60% + HSSC 60% (p.62, 64)'],
    ];
    s.addTable(tableRows, {
      x: 6.78,
      y: 2.3,
      w: 5.77,
      rowH: [0.4, 0.44, 0.44, 0.44, 0.48, 0.44, 0.48],
      colW: [1.65, 1.82, 2.3],
      fontFace: FONT,
      fontSize: 9.2,
      color: C.ink,
      border: { pt: 0.6, color: C.border },
      fill: C.surface,
      valign: 'middle',
      margin: [4, 6, 4, 6],
    });

    s.addText(
      'Source check: admissions_undergraduate.txt (lines 228–309), fee_structure.txt (lines 108–123), prospectus_2026.txt (lines 2285–2377, 2508–2513). Note: misc. charges (PKR 7,500) and BET Civil semester fee (PKR 92,500) agree across sources.',
      { x: 6.78, y: 5.48, w: 5.77, h: 0.54, fontFace: FONT, fontSize: 8.2, color: C.muted },
    );

    // Bottom Core Research Question bar
    s.addShape('roundRect', {
      x: 0.55, y: 6.32, w: 12.23, h: 0.56, rectRadius: 0.06,
      fill: { color: C.navy }, line: { type: 'none' },
    });
    s.addText(
      'Core Research Question:  How can document QA over official university records retrieve accurate tabular evidence across English & Roman Urdu while refusing safely when evidence is missing or conflicting?',
      { x: 0.78, y: 6.39, w: 11.75, h: 0.42, fontFace: FONT, fontSize: 10.6, bold: true, color: C.white, valign: 'middle' },
    );
    s.addNotes(SPEAKER_NOTES[2]);
  }

  // ---------------- SLIDE 4: PROJECT AIM AND SPECIFIC OBJECTIVES ----------------
  {
    const s = pptx.addSlide();
    addHeader(
      s,
      'Project Goals',
      'Project Aim and Specific Objectives',
      4,
      'Measurable objectives explicitly separating completed v1 foundation from planned FYP targets',
    );

    // Aim Banner
    s.addShape('roundRect', {
      x: 0.55, y: 1.48, w: 12.23, h: 0.76, rectRadius: 0.06,
      fill: { color: C.navyLight }, line: { color: C.accent, width: 1.2 },
    });
    s.addText('AIM', {
      x: 0.78, y: 1.62, w: 0.7, h: 0.44, fontFace: FONT, fontSize: 12, bold: true, color: C.accent, valign: 'middle',
    });
    s.addText(
      'Build and reproducibly evaluate a reliability-aware, citation-grounded QA pipeline over official NUTECH undergraduate admissions documents in English and Roman Urdu — preserving tables, flagging conflicting versions, and abstaining when evidence is insufficient.',
      { x: 1.45, y: 1.56, w: 11.1, h: 0.6, fontFace: FONT, fontSize: 11, color: C.navy, valign: 'middle' },
    );

    // Left column: Completed / Implemented v1 Objectives
    addCard(s, 0.55, 2.48, 5.95, 4.2, { border: C.teal });
    s.addShape('rect', { x: 0.55, y: 2.48, w: 5.95, h: 0.44, fill: { color: C.teal }, line: { type: 'none' } });
    s.addText('COMPLETED OBJECTIVES  (Implemented / v1)', {
      x: 0.76, y: 2.57, w: 5.5, h: 0.26, fontFace: FONT, fontSize: 10.5, bold: true, color: C.white,
    });

    const doneObjs = [
      ['O1. Official Corpus Collection', '9 NUTECH documents ingested (8 HTML pages + 159-page Prospectus 2026 PDF, dated snapshot 30 Dec 2026).'],
      ['O2. Table-Aware Chunking', '201 heading + single-row table chunks preserving fee, date, eligibility, merit, and refund headers vs. 481 flat chunks.'],
      ['O3. Roman Urdu Expansion (v1)', 'Domain glossary normalizes common Roman Urdu terms (e.g., kitni/kitne/chahiye) before lexical ranking.'],
      ['O4. BM25 + Recency Prior + Abstention (v1)', 'Top-3 ranking with 1.20× Fall 2027 weight plus IDF coverage (0.35) & answer-type refusal checks.'],
    ];
    doneObjs.forEach(([title, body], i) => {
      const y = 3.1 + i * 0.87;
      s.addText(title, { x: 0.8, y, w: 5.45, h: 0.24, fontFace: FONT, fontSize: 11, bold: true, color: C.navy });
      s.addText(body, { x: 0.8, y: y + 0.24, w: 5.45, h: 0.48, fontFace: FONT, fontSize: 9.5, color: C.body });
    });

    // Right column: Planned Objectives
    addCard(s, 6.83, 2.48, 5.95, 4.2, { border: C.amberBorder, dash: true });
    s.addShape('rect', { x: 6.83, y: 2.48, w: 5.95, h: 0.44, fill: { color: C.amber }, line: { type: 'none' } });
    s.addText('FUTURE TARGETS  (Planned Phase 1–2)', {
      x: 7.04, y: 2.57, w: 5.5, h: 0.26, fontFace: FONT, fontSize: 10.5, bold: true, color: C.white,
    });

    const planObjs = [
      ['O5. Hybrid Multilingual Retrieval', 'Add multilingual dense embeddings (sentence-transformers) fused with BM25 via Reciprocal Rank Fusion (RRF).'],
      ['O6. Conflict Detection & Disclosure', 'Automatically detect disagreeing values across indexed versions and present both values with effective dates.'],
      ['O7. Evidence-Constrained Answer Layer', 'Generate concise answers strictly from retrieved chunks (JSON + inline citations) plus calibrated office handoff UI.'],
      ['O8. Reproducible Held-Out Benchmark', 'Expand 20-Q pilot to 50–100 verified, dual-annotated queries with held-out test split and component ablation.'],
    ];
    planObjs.forEach(([title, body], i) => {
      const y = 3.1 + i * 0.87;
      s.addText(title, { x: 7.08, y, w: 5.45, h: 0.24, fontFace: FONT, fontSize: 11, bold: true, color: C.navy });
      s.addText(body, { x: 7.08, y: y + 0.24, w: 5.45, h: 0.48, fontFace: FONT, fontSize: 9.5, color: C.body });
    });
    s.addNotes(SPEAKER_NOTES[3]);
  }

  // ---------------- SLIDE 5: EXISTING SOLUTIONS AND RESEARCH GAP ----------------
  {
    const s = pptx.addSlide();
    addHeader(
      s,
      'Literature Review (Verified 31 Dec 2026)',
      'Existing Solutions and Research Gap',
      5,
      'Metadata/abstract verification only; paywalled full texts were not read — no unverified metrics quoted',
    );

    const litRows: PptxGenJS.TableRow[] = [
      [
        { text: 'Category / Work', options: { bold: true, color: C.white, fill: { color: C.navy } } },
        { text: 'Venue & Year', options: { bold: true, color: C.white, fill: { color: C.navy } } },
        { text: 'Focus', options: { bold: true, color: C.white, fill: { color: C.navy } } },
        { text: 'Remaining Gap vs. Admissions QA', options: { bold: true, color: C.white, fill: { color: C.navy } } },
      ],
      ['Simiuc & Alexandrescu', 'ICSTCC 2026 (IEEE)', 'Hybrid RAG + adaptive LLM for admissions', 'No Roman Urdu, table sums, conflicts, or abstention'],
      ['Marcel (Trienes et al.)', 'EMNLP 2025 Demo', 'Open-source RAG agent (Marburg Univ.)', 'English/German; no tables, conflicts, or refusal metric'],
      ['URAG (Nguyen & Quan)', 'SOICT / Springer 2025', 'Hybrid doc + FAQ RAG (HCMUT)', 'Vietnamese only; no conflict/abstention benchmark'],
      ['Can Tho (Tran et al.) ★', 'FDSE / Springer 2026', 'Parent-child chunking for fees & quotas', 'Closest table work; Vietnamese only, no conflicts/RU'],
      ['CUIConnect / Maqbool et al.', 'IEEE 2026 / Wiley 2025', 'Bilingual Eng/Urdu; Roman Urdu seq2seq', 'No grounded table RAG, citations, or version conflicts'],
      ['Butt et al. (IR Dataset)', 'LowResNLP (ACL) 2025', 'First Roman Urdu IR dataset & baseline', 'General IR; not administrative tables or conflicts'],
      ['TimelyRAG / T-GRAG / Vera-Life', 'ACL 2026 / CIKM 2025', 'Temporal & versioned-evidence RAG', 'Legal/general QA; not bilingual admissions tables'],
      ['UAEval4RAG / CiteGuard-RAG', 'ACL 2025 / arXiv 2026', 'Unanswerability & refusal metrics', 'Metric vocabulary only; no admissions table corpus'],
    ];

    s.addTable(litRows, {
      x: 0.55,
      y: 1.48,
      w: 12.23,
      rowH: [0.38, 0.37, 0.37, 0.37, 0.39, 0.37, 0.37, 0.37, 0.37],
      colW: [2.75, 2.08, 3.45, 3.95],
      fontFace: FONT,
      fontSize: 9.1,
      color: C.ink,
      border: { pt: 0.55, color: C.border },
      fill: C.white,
      valign: 'middle',
      margin: [3, 6, 3, 6],
    });

    // Qualified gap card
    addCard(s, 0.55, 5.02, 8.2, 1.82, { fill: C.navyLight, border: C.accent });
    s.addText('QUALIFIED RESEARCH GAP  (To our knowledge)', {
      x: 0.78, y: 5.16, w: 7.7, h: 0.24, fontFace: FONT, fontSize: 10, bold: true, color: C.accent,
    });
    s.addText(
      'Although RAG, table-aware retrieval, multilingual retrieval, temporal/version-aware retrieval, and abstention have each been studied separately, our literature review found no public, reproducible evaluation of a grounded university-admissions QA system that jointly addresses (i) table-heavy administrative documents, (ii) English/Roman Urdu queries, (iii) conflicting official document versions, and (iv) calibrated refusal with human-office handoff.',
      { x: 0.78, y: 5.44, w: 7.74, h: 1.26, fontFace: FONT, fontSize: 9.8, color: C.navy, lineSpacingMultiple: 1.24 },
    );

    // Right side: Review evidence + Not claimed
    addCard(s, 8.98, 5.02, 3.8, 1.82, { fill: C.white });
    s.addText('Context & Guardrail', {
      x: 9.18, y: 5.16, w: 3.4, h: 0.24, fontFace: FONT, fontSize: 10, bold: true, color: C.navy,
    });
    addBullets(s, 9.18, 5.44, 3.4, 1.3, [
      'Dey (2026) review: 59 studies; only 10 used real user questions; 3 reported rater agreement.',
      '★ Can Tho (2026) is closest on table chunking — cited explicitly.',
      'Not claimed: inventing RAG, BM25, chunking, or first admissions chatbot.',
    ], 8.9, C.body);
    s.addNotes(SPEAKER_NOTES[4]);
  }

  // ---------------- SLIDE 6: PROPOSED SOLUTION AND KEY FEATURES ----------------
  {
    const s = pptx.addSlide();
    addHeader(
      s,
      'Solution Overview',
      'Proposed Solution and Key Features',
      6,
      'Admissions QA is currently a retrieval & evaluation workbench — planned generation layers are clearly marked',
    );

    // Legend bar
    addBadge(s, 0.55, 1.44, 1.45, 'IMPLEMENTED', 'impl');
    addBadge(s, 2.12, 1.44, 1.65, 'IMPLEMENTED v1', 'v1');
    addBadge(s, 3.89, 1.44, 1.35, 'PLANNED', 'planned');
    s.addText('Strict honesty rule: BM25-only is never labeled hybrid retrieval; conflict flags & LLM answers are planned.', {
      x: 5.42, y: 1.44, w: 7.35, h: 0.24, fontFace: FONT, fontSize: 9.2, color: C.muted, valign: 'middle',
    });

    const features: Array<[string, string, 'impl' | 'v1' | 'planned', string]> = [
      ['Document Ingestion', '9 official NUTECH docs (8 HTML pages + 159-page Prospectus PDF) extracted to UTF-8 with dated snapshot (30 Dec 2026).', 'impl', 'IMPLEMENTED'],
      ['Table-Aware Chunking', 'Heading/section chunks + 1 self-contained chunk per fee, date, eligibility, merit & refund row (201 vs. 481 flat chunks).', 'impl', 'IMPLEMENTED'],
      ['Roman Urdu Expansion', 'Lowercasing, stopword filtering & domain glossary mapping common Roman Urdu terms (kitni, kitne, chahiye).', 'v1', 'IMPLEMENTED v1'],
      ['BM25 + Recency Prior', 'Lexical BM25 ranking returning top-3 chunks with configurable 1.20× recency weight for Fall 2027 admissions page.', 'impl', 'IMPLEMENTED'],
      ['Citation Metadata', 'Every retrieved chunk carries document ID, section/PDF page, and source label for full traceability.', 'impl', 'IMPLEMENTED'],
      ['Coverage & Refusal Gate', 'IDF-weighted query coverage (0.35) + regex answer-type check (fee needs amount; date needs date) → safe refusal.', 'v1', 'IMPLEMENTED v1'],
      ['Conflict Detection & Disclosure', 'Automatic cross-version detection displaying conflicting values side-by-side with effective dates & office warning.', 'planned', 'PLANNED'],
      ['Dense Hybrid + Grounded LLM', 'Multilingual dense embeddings + RRF fusion, evidence-only JSON answer generation & full end-user web UI.', 'planned', 'PLANNED'],
    ];

    features.forEach(([title, desc, kind, badgeText], i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = 0.55 + col * 3.12;
      const y = 1.9 + row * 2.15;
      addCard(s, x, y, 2.88, 1.92, {
        fill: kind === 'planned' ? 'FFFBEB' : C.white,
        border: kind === 'planned' ? C.amberBorder : C.border,
        dash: kind === 'planned',
      });
      addBadge(s, x + 0.16, y + 0.16, 1.38, badgeText, kind);
      s.addText(title, {
        x: x + 0.16, y: y + 0.52, w: 2.56, h: 0.3, fontFace: FONT, fontSize: 11.8, bold: true, color: C.navy,
      });
      s.addText(desc, {
        x: x + 0.16, y: y + 0.84, w: 2.56, h: 0.96, fontFace: FONT, fontSize: 9.2, color: C.body, lineSpacingMultiple: 1.18,
      });
    });

    // Bottom status summary strip
    s.addShape('roundRect', {
      x: 0.55, y: 6.26, w: 12.23, h: 0.58, rectRadius: 0.06,
      fill: { color: C.navyLight }, line: { color: C.border, width: 0.75 },
    });
    s.addText(
      'Also Implemented:  reproducible retrieval evaluation scripts (run_eval.py, make_report.py), CSV/JSON reports & charts, plus interactive browser-based Retrieval Evaluation Workbench.',
      { x: 0.76, y: 6.35, w: 11.8, h: 0.4, fontFace: FONT, fontSize: 10, bold: true, color: C.navy, valign: 'middle' },
    );
    s.addNotes(SPEAKER_NOTES[5]);
  }

  // ---------------- SLIDE 7: SYSTEM WORKFLOW / HIGH-LEVEL DESIGN ----------------
  {
    const s = pptx.addSlide();
    addHeader(
      s,
      'SDS System Architecture',
      'System Workflow / High-Level Design',
      7,
      'Exact 11-stage implemented retrieval pipeline (solid) cleanly separated from planned Phase 1–2 extensions (dashed)',
    );

    const drawStage = (
      x: number, y: number, w: number, h: number, num: string, title: string, sub: string,
      fill = C.white, border = C.navyMid, dash = false, titleColor = C.navy,
    ) => {
      s.addShape('roundRect', {
        x, y, w, h, rectRadius: 0.06,
        fill: { color: fill },
        line: { color: border, width: dash ? 1.3 : 1.0, dashType: dash ? 'dash' : 'solid' },
      });
      s.addShape('roundRect', {
        x: x + 0.09, y: y + 0.09, w: 0.34, h: 0.24, rectRadius: 0.04,
        fill: { color: dash ? C.amber : C.navy }, line: { type: 'none' },
      });
      s.addText(num, {
        x: x + 0.09, y: y + 0.09, w: 0.34, h: 0.24,
        fontFace: FONT, fontSize: 7.8, bold: true, color: C.white, align: 'center', valign: 'middle',
      });
      s.addText(title, {
        x: x + 0.48, y: y + 0.09, w: w - 0.56, h: 0.26,
        fontFace: FONT, fontSize: 9.2, bold: true, color: titleColor, valign: 'middle',
      });
      s.addText(sub, {
        x: x + 0.12, y: y + 0.39, w: w - 0.24, h: h - 0.46,
        fontFace: FONT, fontSize: 8.1, color: C.body, valign: 'top',
      });
    };

    const arrowR = (x: number, y: number, w = 0.28) => {
      s.addShape('rightArrow', { x, y, w, h: 0.16, fill: { color: C.accent }, line: { type: 'none' } });
    };

    // Row 1: Offline Indexing Pipeline (Stages 1–4)
    s.addText('OFFLINE INDEXING PIPELINE  (IMPLEMENTED)', {
      x: 0.55, y: 1.42, w: 6.5, h: 0.2, fontFace: FONT, fontSize: 8.5, bold: true, color: C.teal,
    });
    drawStage(0.55, 1.66, 2.82, 0.98, '1', 'NUTECH Sources', '8 HTML pages + 159-p Prospectus 2026 PDF (30 Dec 2026)');
    arrowR(3.43, 2.07);
    drawStage(3.77, 1.66, 2.75, 0.98, '2', 'Extraction & Prep', 'HTML/PDF → clean UTF-8 text; whitespace normalization');
    arrowR(6.58, 2.07);
    drawStage(6.92, 1.66, 2.85, 0.98, '3', 'Table-Aware Chunking', 'Heading sections + 1 chunk per fee/date/elig./refund row (201)');
    arrowR(9.83, 2.07);
    drawStage(10.17, 1.66, 2.61, 0.98, '4', 'Metadata & Index', 'Doc title, section/page, date tag → BM25 inverted index');

    // Connector down from Stage 4 to Stage 7
    s.addShape('downArrow', { x: 11.4, y: 2.7, w: 0.18, h: 0.34, fill: { color: C.teal }, line: { type: 'none' } });

    // Row 2: Online Query & Retrieval (Stages 5–8)
    s.addText('ONLINE QUERY & RETRIEVAL PIPELINE  (IMPLEMENTED v1)', {
      x: 0.55, y: 2.84, w: 7.5, h: 0.2, fontFace: FONT, fontSize: 8.5, bold: true, color: C.accent,
    });
    drawStage(0.55, 3.08, 2.82, 0.98, '5', 'User Query Input', 'English, Roman Urdu or code-mixed query string');
    arrowR(3.43, 3.49);
    drawStage(3.77, 3.08, 2.75, 0.98, '6', 'Normalize & Expand', 'Lowercase, stopwords, Roman Urdu glossary v1');
    arrowR(6.58, 3.49);
    drawStage(6.92, 3.08, 2.85, 0.98, '7', 'BM25 + Recency Rank', 'Lexical BM25 × 1.20 Fall 2027 recency prior');
    arrowR(9.83, 3.49);
    drawStage(10.17, 3.08, 2.61, 0.98, '8', 'Top-3 Selection', 'Returns top-k (k=3) candidate chunks + scores');

    // Connector down from Stage 8 to Stage 9
    s.addShape('downArrow', { x: 11.4, y: 4.12, w: 0.18, h: 0.3, fill: { color: C.accent }, line: { type: 'none' } });

    // Row 3: Evidence Gate & Output (Stages 9–11) — right to left or clear left-to-right
    drawStage(0.55, 4.46, 3.9, 0.96, '11', 'Evidence & Citation Display', 'Raw chunks, scores, doc/page/date metadata (Workbench)', C.tealSoft, C.teal);
    s.addShape('leftArrow', { x: 4.52, y: 4.86, w: 0.28, h: 0.16, fill: { color: C.teal }, line: { type: 'none' } });
    drawStage(4.86, 4.46, 3.7, 0.96, '10', 'Pass OR Calibrated Refusal', 'Supported evidence pass, or refuse + Admissions Office notice', C.tealSoft, C.teal);
    s.addShape('leftArrow', { x: 8.62, y: 4.86, w: 0.28, h: 0.16, fill: { color: C.accent }, line: { type: 'none' } });
    drawStage(8.96, 4.46, 3.82, 0.96, '9', 'Coverage & Type Gate (v1)', 'IDF coverage ≥ 0.35 + regex check (fee=amount, date=date)', C.accentSoft, C.accent);

    // Row 4: Planned Phase 1–2 Extensions (dashed box container)
    s.addShape('roundRect', {
      x: 0.55, y: 5.62, w: 12.23, h: 1.24, rectRadius: 0.06,
      fill: { color: 'FFFBEB' },
      line: { color: C.amberBorder, width: 1.3, dashType: 'dash' },
    });
    s.addText('PLANNED PHASE 1–2 EXTENSIONS  (NOT YET IMPLEMENTED — DASHED OUTLINE)', {
      x: 0.75, y: 5.7, w: 10.0, h: 0.22, fontFace: FONT, fontSize: 8.5, bold: true, color: C.amber,
    });
    const planned = [
      ['P1', 'Dense + RRF Hybrid', 'Multilingual sentence-transformers fused with BM25'],
      ['P2', 'Conflict Detection', 'Auto-detect & disclose dual values + effective dates'],
      ['P3', 'Grounded LLM Layer', 'Evidence-only JSON answer + inline citation checks'],
      ['P4', 'Full Web Application', 'End-user UI with feedback & office handoff flow'],
    ];
    planned.forEach(([tag, title, sub], i) => {
      drawStage(0.74 + i * 3.01, 5.96, 2.82, 0.78, tag, title, sub, C.white, C.amberBorder, true, C.amber);
    });
    s.addNotes(SPEAKER_NOTES[6]);
  }

  // ---------------- SLIDE 8: SCOPE, BOUNDARIES AND FEASIBILITY ----------------
  {
    const s = pptx.addSlide();
    addHeader(
      s,
      'Scope & Boundaries',
      'Scope, Boundaries and Feasibility',
      8,
      'Focused FYP boundary keeps delivery achievable for 3 BSCS students with zero hardware or paid-API dependency',
    );

    // Target Users strip
    addCard(s, 0.55, 1.48, 12.23, 0.86, { fill: C.navyLight, border: C.accent });
    s.addText('TARGET USERS', {
      x: 0.78, y: 1.6, w: 2.0, h: 0.22, fontFace: FONT, fontSize: 9, bold: true, color: C.accent,
    });
    const users = [
      ['Prospective Applicants', 'Fast, cited answers in English or Roman Urdu'],
      ['Parents', 'Trustworthy fees, dates & refund rules'],
      ['Admissions Staff', 'Audit conflicts & missing FAQ topics'],
      ['Researchers / Evaluators', 'Reproducible retrieval baselines & ablation'],
    ];
    users.forEach(([role, desc], i) => {
      const ux = 0.78 + i * 2.98;
      s.addText(role, { x: ux, y: 1.84, w: 2.8, h: 0.22, fontFace: FONT, fontSize: 10.5, bold: true, color: C.navy });
      s.addText(desc, { x: ux, y: 2.04, w: 2.8, h: 0.22, fontFace: FONT, fontSize: 8.6, color: C.body });
    });

    // In-Scope
    addCard(s, 0.55, 2.58, 5.95, 2.58, { border: C.teal });
    s.addText('IN SCOPE (NUTECH UG Admissions)', {
      x: 0.8, y: 2.74, w: 5.4, h: 0.26, fontFace: FONT, fontSize: 11, bold: true, color: C.teal,
    });
    addBullets(s, 0.8, 3.06, 5.45, 2.0, [
      'Official public NUTECH undergraduate admissions docs (snapshot 30 Dec 2026).',
      'English and Roman Urdu / code-mixed questions.',
      'Topics: fees, eligibility, merit formula, NUET schedule, scholarships, required documents & fee refunds.',
      'Table-aware chunking, retrieval, citations, planned conflict disclosure & safe refusal.',
      'Reproducible evaluation benchmark (n=20 pilot → 50–100 held-out).',
    ], 9.8);

    // Out-of-Scope
    addCard(s, 6.83, 2.58, 5.95, 2.58, { border: C.rose });
    s.addText('OUT OF SCOPE (Excluded to Protect Delivery)', {
      x: 7.08, y: 2.74, w: 5.4, h: 0.26, fontFace: FONT, fontSize: 11, bold: true, color: C.rose,
    });
    addBullets(s, 7.08, 3.06, 5.45, 2.0, [
      'Online admission submissions, fee payments, or student account logins.',
      'University ERP / Odoo integration or live merit-list scraping.',
      'WhatsApp Business bot deployment or SMS gateways.',
      'Hostel/transport booking, live parking, blood bank, or campus navigation.',
      'Training or fine-tuning a foundation LLM from scratch.',
    ], 9.8);

    // Bottom: Feasibility & Prototype Limitations
    addCard(s, 0.55, 5.38, 5.95, 1.44);
    s.addText('Local CPU Feasibility', {
      x: 0.8, y: 5.52, w: 5.4, h: 0.24, fontFace: FONT, fontSize: 10.8, bold: true, color: C.navy,
    });
    addBullets(s, 0.8, 5.8, 5.45, 0.94, [
      'Zero hardware cost — runs locally on standard laptop CPU (<1s latency).',
      'Public official documents only — no student CNICs or private records.',
      'Open-source stack (Python, BM25, Vite/React workbench).',
    ], 9.2);

    addCard(s, 6.83, 5.38, 5.95, 1.44, { fill: 'FFFBEB', border: C.amberBorder });
    s.addText('Current Prototype Limitations (Honest)', {
      x: 7.08, y: 5.52, w: 5.4, h: 0.24, fontFace: FONT, fontSize: 10.8, bold: true, color: C.amber,
    });
    addBullets(s, 7.08, 5.8, 5.45, 0.94, [
      'Lexical BM25 only (dense multilingual embeddings not yet added).',
      'No LLM answer generation or automated conflict-flag output yet.',
      'Small glossary; pilot covers only 2 Roman Urdu & 2 unanswerable queries.',
    ], 9.2);
    s.addNotes(SPEAKER_NOTES[7]);
  }

  // ---------------- SLIDE 9: DEVELOPMENT METHODOLOGY AND VALIDATION ----------------
  {
    const s = pptx.addSlide();
    addHeader(
      s,
      'Methodology & Validation',
      'Development Methodology and Validation',
      9,
      'Reconciled preliminary retrieval-only pilot results (no LLM) + planned held-out benchmark metrics',
    );

    // Top 9-step lifecycle strip
    const lifecycle = [
      '1. Reqs', '2. Corpus', '3. Extract', '4. Chunk', '5. Retrieve', '6. Abstain', '7. Prototype', '8. Eval', '9. Gen & UI*',
    ];
    lifecycle.forEach((lbl, i) => {
      const x = 0.55 + i * 1.365;
      const isPlanned = i === 8;
      s.addShape('roundRect', {
        x, y: 1.48, w: 1.24, h: 0.44, rectRadius: 0.05,
        fill: { color: isPlanned ? C.amberSoft : C.navy },
        line: { color: isPlanned ? C.amberBorder : C.navy, width: 0.8, dashType: isPlanned ? 'dash' : 'solid' },
      });
      s.addText(lbl, {
        x, y: 1.49, w: 1.24, h: 0.42,
        fontFace: FONT, fontSize: 8.6, bold: true, color: isPlanned ? C.amber : C.white, align: 'center', valign: 'middle',
      });
    });
    s.addText('* Step 9 (End-to-end answer generation, conflict disclosure & full UI) is Planned.', {
      x: 0.55, y: 1.98, w: 12.2, h: 0.2, fontFace: FONT, fontSize: 8.2, color: C.muted, align: 'right',
    });

    // Left: Reconciled Pilot Results Table
    addCard(s, 0.55, 2.26, 6.75, 3.6);
    s.addText('Preliminary Pilot Results  (Retrieval-Only, n = 20)', {
      x: 0.78, y: 2.4, w: 6.2, h: 0.28, fontFace: FONT, fontSize: 12, bold: true, color: C.navy,
    });
    s.addText('18 answerable (16 English + 2 Roman Urdu)  •  2 unanswerable traps  •  No LLM', {
      x: 0.78, y: 2.66, w: 6.2, h: 0.22, fontFace: FONT, fontSize: 9, color: C.muted,
    });

    const evalRows: PptxGenJS.TableRow[] = [
      [
        { text: 'Retrieval-Only Metric', options: { bold: true, color: C.white, fill: { color: C.navy } } },
        { text: 'Naive Baseline', options: { bold: true, color: C.white, fill: { color: C.navy }, align: 'right' } },
        { text: 'Prototype v1', options: { bold: true, color: C.white, fill: { color: C.navy }, align: 'right' } },
      ],
      ['Evidence in top-1 (n=18)', { text: '5/18 (27.8%)', options: { align: 'right' } }, { text: '16/18 (88.9%)*', options: { align: 'right', bold: true, color: C.teal } }],
      ['Evidence in top-3 (n=18)', { text: '9/18 (50.0%)', options: { align: 'right' } }, { text: '18/18 (100.0%)', options: { align: 'right', bold: true, color: C.teal } }],
      ['Correct refusals (n=2)', { text: '0/2 (0.0%)', options: { align: 'right' } }, { text: '2/2 (100.0%)', options: { align: 'right', bold: true, color: C.teal } }],
      [
        { text: 'Overall retrieval-only (n=20)', options: { bold: true, fill: { color: C.navyLight } } },
        { text: '5/20 (25.0%)', options: { bold: true, align: 'right', fill: { color: C.navyLight } } },
        { text: '18/20 (90.0%)', options: { bold: true, align: 'right', color: C.navy, fill: { color: C.navyLight } } },
      ],
    ];
    s.addTable(evalRows, {
      x: 0.78, y: 2.98, w: 6.29,
      rowH: [0.38, 0.42, 0.42, 0.42, 0.46],
      colW: [2.9, 1.65, 1.74],
      fontFace: FONT, fontSize: 9.6, color: C.ink,
      border: { pt: 0.55, color: C.border }, fill: C.white, valign: 'middle', margin: [4, 6, 4, 6],
    });
    s.addText(
      '* Reconciled from eval_results.json (verified exact match): 14/16 non-Roman-Urdu English + 2/2 Roman Urdu = 16/18 total answerable Support@1. Missed at rank-1: E2 and DOC1 (both found in top-3).',
      { x: 0.78, y: 5.2, w: 6.3, h: 0.52, fontFace: FONT, fontSize: 8.2, color: C.body },
    );

    // Right: Measured vs Planned Evaluation Dimensions
    addCard(s, 7.55, 2.26, 5.23, 3.6);
    s.addText('Evaluation Dimensions (Target: n = 50–100)', {
      x: 7.78, y: 2.4, w: 4.8, h: 0.28, fontFace: FONT, fontSize: 11.5, bold: true, color: C.navy,
    });
    const dims: Array<[string, 'impl' | 'planned', string]> = [
      ['Support@1 & Support@3', 'impl', 'MEASURED'],
      ['English vs. Roman Urdu split', 'impl', 'MEASURED'],
      ['Correct refusal (unanswerable)', 'impl', 'MEASURED'],
      ['False refusal rate (answerable)', 'planned', 'PLANNED'],
      ['Conflict detection recall', 'planned', 'PLANNED'],
      ['Citation faithfulness (≥95%)', 'planned', 'PLANNED'],
      ['Exact numeric/table correctness', 'planned', 'PLANNED'],
      ['End-to-end query latency', 'planned', 'PLANNED'],
    ];
    dims.forEach(([lbl, kind, tag], i) => {
      const y = 2.82 + i * 0.36;
      s.addText(lbl, { x: 7.78, y, w: 3.4, h: 0.24, fontFace: FONT, fontSize: 9.4, color: C.ink, valign: 'middle' });
      addBadge(s, 11.2, y, 1.32, tag, kind);
    });

    // Caveat warning bar
    s.addShape('roundRect', {
      x: 0.55, y: 6.08, w: 12.23, h: 0.76, rectRadius: 0.06,
      fill: { color: C.roseSoft }, line: { color: 'FDA4AF', width: 1.0 },
    });
    s.addText('CRITICAL CAVEAT', {
      x: 0.78, y: 6.24, w: 1.65, h: 0.42, fontFace: FONT, fontSize: 9.2, bold: true, color: C.rose, valign: 'middle',
    });
    s.addText(
      '18/20 is NOT generated-answer accuracy. There is no LLM yet, the pilot is small & hand-written (n=20), and prototype rules/glossary/threshold were tuned in-sample. Results are optimistic and preliminary — must be validated on a held-out, dual-annotated real-question benchmark (50–100 queries).',
      { x: 2.38, y: 6.16, w: 10.2, h: 0.6, fontFace: FONT, fontSize: 9.3, color: '881337', valign: 'middle' },
    );
    s.addNotes(SPEAKER_NOTES[8]);
  }

  // ---------------- SLIDE 10: PROJECT TIMELINE AND MILESTONES ----------------
  {
    const s = pptx.addSlide();
    addHeader(
      s,
      'Project Schedule',
      'Project Timeline and Milestones',
      10,
      'Proposed remaining roadmap after the completed December 2026 pilot — dates subject to supervisor approval',
    );

    const phases: Array<[string, string, string, string, boolean]> = [
      ['DONE', 'Design & Pilot', 'Dec 2026', '9 docs, conflict audit, 20-Q pilot, BM25 v1, SRS/SDS', true],
      ['P1', 'Design Finalize', 'Proposed • Wk 1–2', 'Lock SRS/SDS, scope & office permission with supervisor', false],
      ['P2', 'Benchmark v1', 'Proposed • Mo 1–2', '50–100 verified queries, dual annotation, held-out split', false],
      ['P3', 'Hybrid Retrieval', 'Proposed • Mo 2–3', 'Multilingual dense embeddings + RRF fusion', false],
      ['P4', 'Conflict Layer', 'Proposed • Mo 3–4', 'Automatic version conflict detection & dual disclosure', false],
      ['P5', 'Answer Gen', 'Proposed • Mo 4–5', 'Evidence-constrained LLM/JSON + citation verification', false],
      ['P6', 'Full Web UI', 'Proposed • Mo 5–6', 'End-user interface, status badges & office handoff', false],
      ['P7', 'Ablation & Docs', 'Proposed • Mo 6–8', 'Held-out tests, error analysis, thesis & final demo', false],
    ];

    phases.forEach(([tag, title, when, detail, isDone], i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = 0.55 + col * 3.12;
      const y = 1.6 + row * 2.15;
      addCard(s, x, y, 2.88, 1.88, {
        fill: isDone ? C.tealSoft : C.white,
        border: isDone ? C.teal : C.border,
        dash: !isDone,
      });
      s.addShape('roundRect', {
        x: x + 0.16, y: y + 0.16, w: 0.72, h: 0.28, rectRadius: 0.05,
        fill: { color: isDone ? C.teal : C.navy }, line: { type: 'none' },
      });
      s.addText(tag, {
        x: x + 0.16, y: y + 0.17, w: 0.72, h: 0.26,
        fontFace: FONT, fontSize: 8.5, bold: true, color: C.white, align: 'center', valign: 'middle',
      });
      s.addText(when, {
        x: x + 0.96, y: y + 0.17, w: 1.78, h: 0.26,
        fontFace: FONT, fontSize: 8.5, bold: true, color: isDone ? C.teal : C.amber, align: 'right', valign: 'middle',
      });
      s.addText(title, {
        x: x + 0.16, y: y + 0.58, w: 2.56, h: 0.3, fontFace: FONT, fontSize: 13, bold: true, color: C.navy,
      });
      s.addText(detail, {
        x: x + 0.16, y: y + 0.94, w: 2.56, h: 0.78, fontFace: FONT, fontSize: 9.5, color: C.body, lineSpacingMultiple: 1.2,
      });
    });

    // Bottom horizontal note
    addCard(s, 0.55, 6.08, 12.23, 0.74, { fill: C.navyLight, border: C.accent });
    s.addText('Key Milestone Gate:  No tuning on the held-out test split.', {
      x: 0.8, y: 6.2, w: 11.7, h: 0.24, fontFace: FONT, fontSize: 10.5, bold: true, color: C.navy,
    });
    s.addText(
      'All dates after 1 Jan 2027 are proposed estimates aligned to the 8-month FYP cycle and will be adjusted based on supervisor feedback and academic calendar.',
      { x: 0.8, y: 6.45, w: 11.7, h: 0.24, fontFace: FONT, fontSize: 9.3, color: C.body },
    );
    s.addNotes(SPEAKER_NOTES[9]);
  }

  // ---------------- SLIDE 11: RESOURCES, RISKS, TEAM ROLES AND DELIVERABLES ----------------
  {
    const s = pptx.addSlide();
    addHeader(
      s,
      'Execution Plan',
      'Resources, Risks, Team Roles and Deliverables',
      11,
      'Responsibilities per SRS v1.0 (31 Dec 2026) • Risk mitigations drawn from Risks_and_Mitigations.md',
    );

    // Top Left: Resources
    addCard(s, 0.55, 1.48, 3.85, 2.38);
    s.addText('Resources & Stack', { x: 0.78, y: 1.62, w: 3.4, h: 0.26, fontFace: FONT, fontSize: 11.5, bold: true, color: C.navy });
    addBullets(s, 0.78, 1.94, 3.4, 1.78, [
      'Python 3.11+, local CPU (no GPU needed).',
      'Public NUTECH HTML & Prospectus PDF.',
      'Git / GitHub & static workbench (Vite/React).',
      'Evaluation scripts (JSON/CSV/charts).',
      'Planned: pdfplumber, sentence-transformers, FAISS/Chroma, constrained LLM API.',
    ], 9.0);

    // Top Right: Key Risks & Mitigations table
    addCard(s, 4.62, 1.48, 8.16, 2.38);
    s.addText('Key Risks & Mitigations', { x: 4.84, y: 1.62, w: 7.7, h: 0.26, fontFace: FONT, fontSize: 11.5, bold: true, color: C.navy });
    const riskRows: PptxGenJS.TableRow[] = [
      [
        { text: 'Risk', options: { bold: true, color: C.white, fill: { color: C.navy } } },
        { text: 'Mitigation', options: { bold: true, color: C.white, fill: { color: C.navy } } },
        { text: 'Risk', options: { bold: true, color: C.white, fill: { color: C.navy } } },
        { text: 'Mitigation', options: { bold: true, color: C.white, fill: { color: C.navy } } },
      ],
      ['Conflicting official values', 'Version dates + dual disclosure', 'Small / in-sample eval', 'Held-out 50–100 dual-annotated'],
      ['PDF table extraction errors', 'Row-level chunking + spot checks', 'LLM hallucination', 'Strict evidence prompt + refusal'],
      ['Roman Urdu spelling variants', 'Glossary + dense embeddings', 'Scope / schedule creep', 'Freeze MVP; defer extras'],
    ];
    s.addTable(riskRows, {
      x: 4.84, y: 1.96, w: 7.72,
      rowH: [0.34, 0.44, 0.44, 0.44],
      colW: [1.85, 2.01, 1.85, 2.01],
      fontFace: FONT, fontSize: 8.6, color: C.ink,
      border: { pt: 0.5, color: C.border }, fill: C.surface, valign: 'middle', margin: [3, 5, 3, 5],
    });

    // Bottom Left: Team Roles (SRS)
    addCard(s, 0.55, 4.08, 7.65, 2.66);
    s.addText('Team Responsibilities  (Proposed per SRS v1.0)', {
      x: 0.78, y: 4.24, w: 7.2, h: 0.26, fontFace: FONT, fontSize: 11.5, bold: true, color: C.navy,
    });
    const teamCards = [
      ['Muhamad Zaheer', 'F23605043', 'Data ingestion, official documents, corpus versioning & table-aware chunking.'],
      ['Muhammad Mozzan', 'F23605016', 'Retrieval ranking, Roman Urdu expansion & reproducible evaluation.'],
      ['Abdullah Iftikhar', 'F23605042', 'Abstention gate, grounded answer layer, web UI & demo.'],
    ];
    teamCards.forEach(([name, reg, role], i) => {
      const tx = 0.78 + i * 2.45;
      addCard(s, tx, 4.62, 2.28, 1.54, { fill: C.navyLight, border: C.accent });
      s.addText(name, { x: tx + 0.12, y: 4.74, w: 2.04, h: 0.24, fontFace: FONT, fontSize: 10.2, bold: true, color: C.navy });
      s.addText(reg, { x: tx + 0.12, y: 4.98, w: 2.04, h: 0.2, fontFace: FONT, fontSize: 8.8, bold: true, color: C.accent });
      s.addText(role, { x: tx + 0.12, y: 5.24, w: 2.04, h: 0.8, fontFace: FONT, fontSize: 8.7, color: C.body });
    });
    s.addText('Official Supervisor: Ma’am Amna Ikram  •  3 active team members (no unverified individual completion claims).', {
      x: 0.78, y: 6.32, w: 7.2, h: 0.26, fontFace: FONT, fontSize: 8.6, color: C.muted,
    });

    // Bottom Right: Deliverables
    addCard(s, 8.42, 4.08, 4.36, 2.66);
    s.addText('Core Deliverables', { x: 8.64, y: 4.24, w: 3.9, h: 0.26, fontFace: FONT, fontSize: 11.5, bold: true, color: C.navy });
    const dels = [
      '1. Finalized SRS Document',
      '2. Finalized SDS Document',
      '3. Working Prototype & Workbench',
      '4. Verified Benchmark Dataset (50–100)',
      '5. Reproducible Evaluation Reports',
      '6. Final FYP Report & Live Demo',
    ];
    dels.forEach((d, i) => {
      s.addText(d, {
        x: 8.64, y: 4.62 + i * 0.33, w: 3.9, h: 0.26, fontFace: FONT, fontSize: 9.6, color: C.ink,
      });
    });
    s.addNotes(SPEAKER_NOTES[10]);
  }

  // ---------------- SLIDE 12: THANK YOU AND QUESTIONS ----------------
  {
    const s = pptx.addSlide();
    s.background = { color: C.navy };
    s.addShape('rect', { x: 0, y: 0, w: 0.22, h: SLIDE_H, fill: { color: C.accent }, line: { type: 'none' } });
    s.addShape('line', { x: 0.9, y: 5.55, w: 11.5, h: 0, line: { color: '334155', width: 1.0 } });

    s.addText('LIVE DEMO & DISCUSSION', {
      x: 0.9, y: 1.75, w: 11.5, h: 0.3, fontFace: FONT, fontSize: 10.5, bold: true, color: '7DD3FC', charSpacing: 1.4,
    });
    s.addText('Thank You — Questions?', {
      x: 0.9, y: 2.22, w: 11.5, h: 0.9, fontFace: FONT, fontSize: 42, bold: true, color: C.white,
    });
    s.addText(PROJECT_TITLE, {
      x: 0.9, y: 3.3, w: 10.6, h: 0.85, fontFace: FONT, fontSize: 16.5, color: 'E2E8F0', lineSpacingMultiple: 1.25,
    });

    // Demo strip
    s.addShape('roundRect', {
      x: 0.9, y: 4.45, w: 10.2, h: 0.72, rectRadius: 0.06,
      fill: { color: '1E3356' }, line: { color: C.accent, width: 1.0 },
    });
    s.addText(
      'Prototype Demo (80s):   English fee query   •   "Admission fee kitni hai?"   •   Source metadata & conflict audit   •   Hostel fee refusal',
      { x: 1.15, y: 4.56, w: 9.7, h: 0.5, fontFace: FONT, fontSize: 11.5, color: C.white, valign: 'middle' },
    );

    s.addText(
      "Muhamad Zaheer (F23605043)   •   Muhammad Mozzan (F23605016)   •   Abdullah Iftikhar (F23605042)\nOfficial Supervisor: Ma'am Amna Ikram   •   NUTECH — Dept. of Computer Science (BSCS CS-23A)",
      { x: 0.9, y: 5.78, w: 11.5, h: 0.75, fontFace: FONT, fontSize: 11, color: 'CBD5E1', lineSpacingMultiple: 1.45 },
    );
    s.addText('12 / 12', {
      x: 11.5, y: 6.72, w: 1.0, h: 0.25, fontFace: FONT, fontSize: 9, color: '94A3B8', align: 'right',
    });
    s.addNotes(SPEAKER_NOTES[11]);
  }

  await pptx.writeFile({ fileName: outPath });
  console.log('Saved PPTX:', outPath);
}

// ---------------------------------------------------------------------------
// Build Matching 12-Page Vector PDF (16:9 widescreen, 960 x 540 pt)
// ---------------------------------------------------------------------------
function buildPdf(outPath: string) {
  return new Promise<void>((resolve, reject) => {
    const doc = new PDFDocument({
      size: [960, 540],
      margin: 0,
      info: {
        Title: PROJECT_TITLE,
        Author: 'Muhamad Zaheer, Muhammad Mozzan, Abdullah Iftikhar',
        Subject: 'NUTECH BSCS FYP Design Presentation — SRS & SDS Defence',
      },
    });
    const stream = fs.createWriteStream(outPath);
    doc.pipe(stream);

    const PT = (inch: number) => inch * 72; // 13.333 in * 72 = 960 pt, 7.5 in * 72 = 540 pt
    const hex = (h: string) => `#${h}`;

    const pdfHeader = (kicker: string, title: string, num: number, sub?: string) => {
      doc.rect(0, 0, 960, 540).fill(hex(C.surface));
      doc.rect(0, 0, 960, PT(0.08)).fill(hex(C.navy));
      doc.rect(0, 0, PT(3.1), PT(0.08)).fill(hex(C.accent));
      doc.fillColor(hex(C.accent)).font('Helvetica-Bold').fontSize(8.5).text(kicker.toUpperCase(), PT(0.55), PT(0.28), { width: PT(10.5) });
      doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(20).text(title, PT(0.55), PT(0.52), { width: PT(11.7) });
      if (sub) {
        doc.fillColor(hex(C.muted)).font('Helvetica').fontSize(9.8).text(sub, PT(0.55), PT(0.95), { width: PT(12.1) });
      }
      doc.moveTo(PT(0.55), PT(sub ? 1.28 : 1.02)).lineTo(PT(12.78), PT(sub ? 1.28 : 1.02)).strokeColor(hex(C.border)).lineWidth(0.75).stroke();
      doc.moveTo(PT(0.55), PT(7.06)).lineTo(PT(12.78), PT(7.06)).strokeColor(hex(C.border)).lineWidth(0.5).stroke();
      doc.fillColor(hex(C.muted)).font('Helvetica').fontSize(7.5).text(FOOTER_TEXT, PT(0.55), PT(7.14), { width: PT(10.5) });
      doc.fillColor(hex(C.navyMid)).font('Helvetica-Bold').fontSize(7.5).text(`${num} / 12`, PT(11.8), PT(7.14), { width: PT(0.98), align: 'right' });
    };

    const pdfBox = (x: number, y: number, w: number, h: number, fill = C.white, border = C.border, dash = false) => {
      doc.save();
      doc.roundedRect(PT(x), PT(y), PT(w), PT(h), 4);
      doc.fillAndStroke(hex(fill), hex(border));
      if (dash) {
        doc.restore();
        doc.save();
        doc.roundedRect(PT(x), PT(y), PT(w), PT(h), 4).fill(hex(fill));
        doc.roundedRect(PT(x), PT(y), PT(w), PT(h), 4).dash(4, { space: 3 }).strokeColor(hex(border)).lineWidth(1.1).stroke();
      }
      doc.restore();
    };

    const pdfBadge = (x: number, y: number, w: number, txt: string, kind: 'impl' | 'v1' | 'planned') => {
      const m = {
        impl: [C.tealSoft, C.teal, '5EEAD4'],
        v1: [C.accentSoft, '0369A1', '7DD3FC'],
        planned: [C.amberSoft, C.amber, C.amberBorder],
      }[kind];
      doc.save();
      doc.roundedRect(PT(x), PT(y), PT(w), PT(0.24), 3).fillAndStroke(hex(m[0]), hex(m[2]));
      doc.fillColor(hex(m[1])).font('Helvetica-Bold').fontSize(6.6).text(txt, PT(x), PT(y + 0.065), { width: PT(w), align: 'center' });
      doc.restore();
    };

    // Page 1 — Title
    doc.rect(0, 0, 960, 540).fill(hex(C.navy));
    doc.rect(0, 0, PT(0.22), 540).fill(hex(C.accent));
    doc.rect(PT(9.7), 0, PT(3.633), 540).fill('#152847');
    doc.rect(PT(9.7), 0, PT(0.04), 540).fill(hex(C.accent));
    doc.fillColor('#7DD3FC').font('Helvetica-Bold').fontSize(9.5).text('NATIONAL UNIVERSITY OF TECHNOLOGY (NUTECH), ISLAMABAD', PT(0.85), PT(0.74), { width: PT(8.4) });
    doc.fillColor('#CBD5E1').font('Helvetica').fontSize(10.5).text('Department of Computer Science  •  FYP Design Presentation – CS-23', PT(0.85), PT(1.04), { width: PT(8.4) });
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(36).text('Admissions QA', PT(0.85), PT(1.78), { width: PT(8.2) });
    doc.fillColor('#E2E8F0').font('Helvetica').fontSize(16.5).text(
      'Table-Aware, Citation-Grounded Question Answering with Calibrated Abstention for English and Roman Urdu Administrative Documents',
      PT(0.85), PT(2.5), { width: PT(8.1), lineGap: 4 },
    );
    doc.moveTo(PT(0.85), PT(4.05)).lineTo(PT(8.65), PT(4.05)).strokeColor(hex(C.accent)).lineWidth(1.5).stroke();
    doc.fillColor('#7DD3FC').font('Helvetica-Bold').fontSize(7.8).text('DEFENCE TYPE', PT(0.85), PT(4.36));
    doc.fillColor('#FFFFFF').font('Helvetica').fontSize(10.5).text('SRS & SDS Design Defence\n1 January 2027 • BSCS CS-23A', PT(0.85), PT(4.6), { lineGap: 3 });
    doc.fillColor('#7DD3FC').font('Helvetica-Bold').fontSize(7.8).text('OFFICIAL SUPERVISOR', PT(4.95), PT(4.36));
    doc.fillColor('#FFFFFF').font('Helvetica').fontSize(10.5).text("Ma'am Amna Ikram\nDepartment of Computer Science", PT(4.95), PT(4.6), { lineGap: 3 });
    doc.fillColor('#94A3B8').font('Helvetica-Bold').fontSize(8.2).text('RELIABILITY EVALUATION FOCUS (NOT A GENERIC CHATBOT)', PT(0.85), PT(6.3));

    doc.fillColor('#7DD3FC').font('Helvetica-Bold').fontSize(8.5).text('TEAM MEMBERS', PT(10.1), PT(1.05));
    [
      ['Muhamad Zaheer', 'F23605043'],
      ['Muhammad Mozzan', 'F23605016'],
      ['Abdullah Iftikhar', 'F23605042'],
    ].forEach(([name, reg], i) => {
      const y = 1.48 + i * 0.92;
      doc.roundedRect(PT(10.1), PT(y), PT(2.8), PT(0.74), 4).fillAndStroke('#1E3356', '#335380');
      doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(10.8).text(name, PT(10.26), PT(y + 0.16));
      doc.fillColor('#93C5FD').font('Helvetica').fontSize(9.2).text(reg, PT(10.26), PT(y + 0.43));
    });
    doc.fillColor('#7DD3FC').font('Helvetica-Bold').fontSize(8).text('FOUR RESEARCH CHALLENGES', PT(10.1), PT(4.65));
    doc.fillColor('#E2E8F0').font('Helvetica').fontSize(9.4).text(
      '1. Table-aware retrieval\n2. English & Roman Urdu\n3. Document version conflicts\n4. Evidence-based abstention',
      PT(10.1), PT(4.98), { lineGap: 6 },
    );

    // Page 2 — Roadmap
    doc.addPage();
    pdfHeader('Overview', 'Presentation Roadmap', 2, 'Structured for a 10-minute defence including an 80-second live retrieval demonstration');
    const rm = [
      ['01', 'Problem & Motivation', 'Why admissions QA breaks naive RAG; verified NUTECH conflicts', 'Slide 3  •  0:40–1:30'],
      ['02', 'Aim & Objectives', 'Measurable targets split into Implemented vs. Planned', 'Slide 4  •  1:30–2:10'],
      ['03', 'Related Work & Gap', 'Verified literature review & qualified research gap', 'Slide 5  •  2:10–3:10'],
      ['04', 'Proposed Solution', 'Core capabilities with strict implementation-status legend', 'Slide 6  •  3:10–4:10'],
      ['05', 'SRS & SDS Design', 'Functional requirements & 11-stage retrieval architecture', 'Slide 7  •  4:10–5:50'],
      ['06', 'Scope & Methodology', 'Boundaries, feasibility, 20-Q pilot & planned benchmark', 'Slides 8–9  •  5:50–7:15'],
      ['07', 'Plan, Team & Demo', 'Timeline, risks, SRS roles, deliverables & live demo', 'Slides 10–12  •  7:15–10:00'],
    ];
    rm.forEach(([num, hd, desc, meta], idx) => {
      const col = idx < 4 ? 0 : 1;
      const row = idx < 4 ? idx : idx - 4;
      const x = col === 0 ? 0.55 : 6.78;
      const y = 1.62 + row * 1.24;
      pdfBox(x, y, 6.0, 1.04);
      doc.roundedRect(PT(x + 0.16), PT(y + 0.2), PT(0.62), PT(0.62), 5).fill(hex(col === 0 ? C.navy : C.navyMid));
      doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(14).text(num, PT(x + 0.16), PT(y + 0.36), { width: PT(0.62), align: 'center' });
      doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(11.5).text(hd, PT(x + 0.94), PT(y + 0.2));
      doc.fillColor(hex(C.body)).font('Helvetica').fontSize(8.8).text(desc, PT(x + 0.94), PT(y + 0.48), { width: PT(3.55) });
      doc.fillColor(hex(C.accent)).font('Helvetica-Bold').fontSize(7.4).text(meta, PT(x + 4.45), PT(y + 0.34), { width: PT(1.4), align: 'right' });
    });
    pdfBox(6.78, 5.34, 6.0, 1.04, C.navyLight, C.accent);
    doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(9.5).text('Core Framing Rule', PT(7.02), PT(5.5));
    doc.fillColor(hex(C.body)).font('Helvetica').fontSize(8.6).text(
      'Framed strictly as an Information Retrieval & Reliability research project — not a generic PDF chatbot. Implemented and planned modules are separated throughout.',
      PT(7.02), PT(5.78), { width: PT(5.5) },
    );

    // Page 3 — Problem Statement
    doc.addPage();
    pdfHeader('Problem & Motivation', 'Problem Statement and Motivation', 3, 'Administrative QA fails in four measurable ways — verified directly on NUTECH live sources (30 Dec 2026)');
    [
      ['1. Scattered, Table-Heavy Documents', 'Fees, merit weights, dates & refunds live in multi-row tables across 8 web pages and a 159-p Prospectus PDF. Flat chunking splits numbers from headers.'],
      ['2. English & Roman Urdu Variance', 'Applicants ask code-mixed queries like "Admission fee kitni hai?" Informal spellings degrade English-only retrieval.'],
      ['3. Conflicting Official Versions', 'Pages published at different dates disagree on fees, photocopies & eligibility. Silent stale retrieval misleads applicants.'],
      ['4. Unsupported Guesses (Hallucination)', 'When evidence is missing (hostel fee, bus route), naive RAG outputs unrelated passages instead of refusing safely.'],
    ].forEach(([hd, body], i) => {
      const y = 1.54 + i * 1.15;
      pdfBox(0.55, y, 5.7, 1.0);
      doc.rect(PT(0.55), PT(y), PT(0.1), PT(1.0)).fill(hex(i % 2 === 0 ? C.navy : C.accent));
      doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(10.2).text(hd, PT(0.8), PT(y + 0.14), { width: PT(5.3) });
      doc.fillColor(hex(C.body)).font('Helvetica').fontSize(8.6).text(body, PT(0.8), PT(y + 0.42), { width: PT(5.25) });
    });
    pdfBox(6.55, 1.54, 6.23, 4.6);
    doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(10.6).text('Verified Conflicts in Live NUTECH Sources (30 Dec 2026)', PT(6.78), PT(1.7));
    const cTable = [
      ['Item', 'Fall 2027 Web Page', '2025 Fee / Prospectus 2026'],
      ['Application fee', 'PKR 5,000', 'PKR 3,000 (p.67 / 2025)'],
      ['Admission fee', 'PKR 35,000', 'PKR 30,000 (p.67 / 2025)'],
      ['Semester fee (UG)', 'PKR 160,000', 'PKR 148,600 (p.67 / 2025)'],
      ['Security deposit', 'PKR 20,000', 'PKR 10,000 (2025) / 25,000 (p.67)'],
      ['Attested copies', 'Three copies', 'Four copies each (p.63)'],
      ['Engg. eligibility', 'SSC 50% + HSSC 60%', 'SSC 60% + HSSC 60% (p.62, 64)'],
    ];
    cTable.forEach((row, r) => {
      const y = 2.24 + r * 0.45;
      const widths = [1.65, 1.82, 2.3];
      let cx = 6.78;
      row.forEach((cell, c) => {
        doc.rect(PT(cx), PT(y), PT(widths[c]), PT(0.45)).fillAndStroke(hex(r === 0 ? C.navy : r % 2 ? C.white : C.surface), hex(C.border));
        doc.fillColor(hex(r === 0 ? C.white : C.ink)).font(r === 0 || c === 0 ? 'Helvetica-Bold' : 'Helvetica').fontSize(8.2).text(cell, PT(cx + 0.08), PT(y + 0.14), { width: PT(widths[c] - 0.14) });
        cx += widths[c];
      });
    });
    doc.fillColor(hex(C.muted)).font('Helvetica').fontSize(7.4).text(
      'Source check: admissions_undergraduate.txt (228–309), fee_structure.txt (108–123), prospectus_2026.txt (2285–2377, 2508–2513). Misc. (PKR 7,500) and BET Civil (PKR 92,500) agree across sources.',
      PT(6.78), PT(5.5), { width: PT(5.77) },
    );
    doc.roundedRect(PT(0.55), PT(6.32), PT(12.23), PT(0.56), 4).fill(hex(C.navy));
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9.4).text(
      'Core Research Question: How can document QA over official university records retrieve accurate tabular evidence across English & Roman Urdu while refusing safely when evidence is missing or conflicting?',
      PT(0.78), PT(6.46), { width: PT(11.75) },
    );

    // Page 4 — Aim & Objectives
    doc.addPage();
    pdfHeader('Project Goals', 'Project Aim and Specific Objectives', 4, 'Measurable objectives explicitly separating completed v1 foundation from planned FYP targets');
    pdfBox(0.55, 1.48, 12.23, 0.76, C.navyLight, C.accent);
    doc.fillColor(hex(C.accent)).font('Helvetica-Bold').fontSize(10.5).text('AIM', PT(0.78), PT(1.74));
    doc.fillColor(hex(C.navy)).font('Helvetica').fontSize(9.8).text(
      'Build and reproducibly evaluate a reliability-aware, citation-grounded QA pipeline over official NUTECH undergraduate admissions documents in English and Roman Urdu — preserving tables, flagging conflicting versions, and abstaining when evidence is insufficient.',
      PT(1.45), PT(1.66), { width: PT(11.0) },
    );
    pdfBox(0.55, 2.48, 5.95, 4.2, C.white, C.teal);
    doc.rect(PT(0.55), PT(2.48), PT(5.95), PT(0.42)).fill(hex(C.teal));
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9.4).text('COMPLETED OBJECTIVES  (Implemented / v1)', PT(0.76), PT(2.61));
    [
      ['O1. Official Corpus Collection', '9 NUTECH docs (8 HTML + 159-p Prospectus 2026 PDF, snapshot 30 Dec 2026).'],
      ['O2. Table-Aware Chunking', '201 heading + single-row table chunks vs. 481 flat chunks.'],
      ['O3. Roman Urdu Expansion (v1)', 'Domain glossary normalizes common Roman Urdu terms (kitni/kitne/chahiye).'],
      ['O4. BM25 + Recency + Abstention (v1)', 'Top-3 ranking, 1.20x Fall 2027 weight, coverage (0.35) & type check.'],
    ].forEach(([t, b], i) => {
      doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(9.8).text(t, PT(0.8), PT(3.12 + i * 0.86));
      doc.fillColor(hex(C.body)).font('Helvetica').fontSize(8.8).text(b, PT(0.8), PT(3.38 + i * 0.86), { width: PT(5.4) });
    });
    pdfBox(6.83, 2.48, 5.95, 4.2, C.white, C.amberBorder, true);
    doc.rect(PT(6.83), PT(2.48), PT(5.95), PT(0.42)).fill(hex(C.amber));
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9.4).text('FUTURE TARGETS  (Planned Phase 1–2)', PT(7.04), PT(2.61));
    [
      ['O5. Hybrid Multilingual Retrieval', 'Multilingual dense embeddings fused with BM25 via RRF.'],
      ['O6. Conflict Detection & Disclosure', 'Auto-detect disagreements across versions & show both dates.'],
      ['O7. Evidence-Constrained Answer Layer', 'Strict JSON answers + inline citations & office handoff UI.'],
      ['O8. Reproducible Held-Out Benchmark', '50–100 verified dual-annotated queries + ablation study.'],
    ].forEach(([t, b], i) => {
      doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(9.8).text(t, PT(7.08), PT(3.12 + i * 0.86));
      doc.fillColor(hex(C.body)).font('Helvetica').fontSize(8.8).text(b, PT(7.08), PT(3.38 + i * 0.86), { width: PT(5.4) });
    });

    // Page 5 — Related Work & Gap
    doc.addPage();
    pdfHeader('Literature Review (Verified 31 Dec 2026)', 'Existing Solutions and Research Gap', 5, 'Metadata/abstract check only; paywalled full texts were not read — no unverified metrics quoted');
    const lit = [
      ['Category / Work', 'Venue & Year', 'Focus', 'Remaining Gap vs. Admissions QA'],
      ['Simiuc & Alexandrescu', 'ICSTCC 2026 (IEEE)', 'Hybrid RAG + adaptive LLM', 'No Roman Urdu, table sums, conflicts, abstention'],
      ['Marcel (Trienes et al.)', 'EMNLP 2025 Demo', 'Open-source RAG agent (Marburg)', 'Eng/Ger; no tables, conflicts, or refusal metric'],
      ['URAG (Nguyen & Quan)', 'SOICT / Springer 2025', 'Hybrid doc + FAQ RAG (HCMUT)', 'Vietnamese only; no conflict/abstention eval'],
      ['Can Tho (Tran et al.) *', 'FDSE / Springer 2026', 'Parent-child chunking (fees/quotas)', 'Closest table work; Vietnamese, no conflicts/RU'],
      ['CUIConnect / Maqbool et al.', 'IEEE 2026 / Wiley 2025', 'Eng/Urdu; Roman Urdu seq2seq', 'No grounded table RAG or version conflicts'],
      ['Butt et al. (IR Dataset)', 'LowResNLP (ACL) 2025', 'First Roman Urdu IR dataset', 'General IR; not admin tables or conflicts'],
      ['TimelyRAG / T-GRAG / Vera-Life', 'ACL 2026 / CIKM 2025', 'Temporal & versioned RAG', 'Legal/general QA; not bilingual adm. tables'],
      ['UAEval4RAG / CiteGuard-RAG', 'ACL 2025 / arXiv 2026', 'Unanswerability & refusal metrics', 'Metric vocabulary only; no adm. table corpus'],
    ];
    lit.forEach((row, r) => {
      const y = 1.48 + r * 0.37;
      const ws = [2.75, 2.08, 3.45, 3.95];
      let cx = 0.55;
      row.forEach((cell, c) => {
        doc.rect(PT(cx), PT(y), PT(ws[c]), PT(0.37)).fillAndStroke(hex(r === 0 ? C.navy : r % 2 ? C.white : C.surface), hex(C.border));
        doc.fillColor(hex(r === 0 ? C.white : C.ink)).font(r === 0 || c === 0 ? 'Helvetica-Bold' : 'Helvetica').fontSize(8.0).text(cell, PT(cx + 0.08), PT(y + 0.12), { width: PT(ws[c] - 0.14) });
        cx += ws[c];
      });
    });
    pdfBox(0.55, 5.02, 8.2, 1.82, C.navyLight, C.accent);
    doc.fillColor(hex(C.accent)).font('Helvetica-Bold').fontSize(8.8).text('QUALIFIED RESEARCH GAP  (To our knowledge)', PT(0.78), PT(5.18));
    doc.fillColor(hex(C.navy)).font('Helvetica').fontSize(8.9).text(
      'Although RAG, table-aware retrieval, multilingual retrieval, temporal/version-aware retrieval, and abstention have each been studied separately, our literature review found no public, reproducible evaluation of a grounded university-admissions QA system that jointly addresses (i) table-heavy administrative documents, (ii) English/Roman Urdu queries, (iii) conflicting official document versions, and (iv) calibrated refusal with human-office handoff.',
      PT(0.78), PT(5.48), { width: PT(7.72), lineGap: 2.5 },
    );
    pdfBox(8.98, 5.02, 3.8, 1.82);
    doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(9.2).text('Context & Guardrail', PT(9.18), PT(5.18));
    doc.fillColor(hex(C.body)).font('Helvetica').fontSize(8.2).text(
      '• Dey (2026) review: 59 studies; only 10 used real user questions; 3 reported rater agreement.\n• * Can Tho (2026) is closest on table chunking — cited explicitly.\n• Not claimed: inventing RAG, BM25, chunking, or first admissions chatbot.',
      PT(9.18), PT(5.48), { width: PT(3.4), lineGap: 3 },
    );

    // Page 6 — Proposed Solution
    doc.addPage();
    pdfHeader('Solution Overview', 'Proposed Solution and Key Features', 6, 'Admissions QA is currently a retrieval & evaluation workbench — planned generation layers are clearly marked');
    pdfBadge(0.55, 1.44, 1.45, 'IMPLEMENTED', 'impl');
    pdfBadge(2.12, 1.44, 1.65, 'IMPLEMENTED v1', 'v1');
    pdfBadge(3.89, 1.44, 1.35, 'PLANNED', 'planned');
    doc.fillColor(hex(C.muted)).font('Helvetica').fontSize(8.2).text('Strict honesty rule: BM25-only is never labeled hybrid retrieval; conflict flags & LLM answers are planned.', PT(5.42), PT(1.5), { width: PT(7.3) });
    const feats: Array<[string, string, 'impl' | 'v1' | 'planned', string]> = [
      ['Document Ingestion', '9 official NUTECH docs (8 HTML + 159-p Prospectus) extracted to UTF-8 (snapshot 30 Dec 2026).', 'impl', 'IMPLEMENTED'],
      ['Table-Aware Chunking', 'Section + single-row table chunks preserving headers (201 vs. 481 flat chunks).', 'impl', 'IMPLEMENTED'],
      ['Roman Urdu Expansion', 'Stopword filtering & domain glossary mapping common Roman Urdu terms.', 'v1', 'IMPLEMENTED v1'],
      ['BM25 + Recency Prior', 'Lexical BM25 top-3 ranking with 1.20x Fall 2027 recency weight.', 'impl', 'IMPLEMENTED'],
      ['Citation Metadata', 'Document ID, section/page & date label attached to every chunk.', 'impl', 'IMPLEMENTED'],
      ['Coverage & Refusal Gate', 'IDF coverage (0.35) + regex answer-type check → safe refusal.', 'v1', 'IMPLEMENTED v1'],
      ['Conflict Detection', 'Auto-detect conflicting values & display side-by-side with dates.', 'planned', 'PLANNED'],
      ['Hybrid + Grounded LLM', 'Multilingual dense + RRF fusion, JSON answer layer & full web UI.', 'planned', 'PLANNED'],
    ];
    feats.forEach(([t, d, k, b], i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = 0.55 + col * 3.12;
      const y = 1.9 + row * 2.15;
      pdfBox(x, y, 2.88, 1.92, k === 'planned' ? 'FFFBEB' : C.white, k === 'planned' ? C.amberBorder : C.border, k === 'planned');
      pdfBadge(x + 0.16, y + 0.16, 1.38, b, k);
      doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(10.4).text(t, PT(x + 0.16), PT(y + 0.55), { width: PT(2.56) });
      doc.fillColor(hex(C.body)).font('Helvetica').fontSize(8.4).text(d, PT(x + 0.16), PT(y + 0.88), { width: PT(2.56), lineGap: 2 });
    });
    pdfBox(0.55, 6.26, 12.23, 0.58, C.navyLight, C.border);
    doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(8.9).text(
      'Also Implemented: reproducible evaluation scripts (run_eval.py, make_report.py), CSV/JSON reports & charts, plus interactive Retrieval Evaluation Workbench.',
      PT(0.76), PT(6.46), { width: PT(11.8) },
    );

    // Page 7 — SDS Workflow
    doc.addPage();
    pdfHeader('SDS System Architecture', 'System Workflow / High-Level Design', 7, 'Exact 11-stage implemented retrieval pipeline (solid) cleanly separated from planned Phase 1–2 extensions (dashed)');
    const pStage = (x: number, y: number, w: number, h: number, num: string, t: string, sub: string, fill = C.white, border = C.navyMid, dash = false) => {
      pdfBox(x, y, w, h, fill, border, dash);
      doc.roundedRect(PT(x + 0.09), PT(y + 0.09), PT(0.32), PT(0.22), 2).fill(hex(dash ? C.amber : C.navy));
      doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(6.8).text(num, PT(x + 0.09), PT(y + 0.145), { width: PT(0.32), align: 'center' });
      doc.fillColor(hex(dash ? C.amber : C.navy)).font('Helvetica-Bold').fontSize(8.4).text(t, PT(x + 0.47), PT(y + 0.12), { width: PT(w - 0.54) });
      doc.fillColor(hex(C.body)).font('Helvetica').fontSize(7.4).text(sub, PT(x + 0.12), PT(y + 0.4), { width: PT(w - 0.24) });
    };
    doc.fillColor(hex(C.teal)).font('Helvetica-Bold').fontSize(7.6).text('OFFLINE INDEXING PIPELINE  (IMPLEMENTED)', PT(0.55), PT(1.44));
    pStage(0.55, 1.66, 2.82, 0.98, '1', 'NUTECH Sources', '8 HTML pages + 159-p Prospectus 2026 PDF');
    pStage(3.77, 1.66, 2.75, 0.98, '2', 'Extraction & Prep', 'HTML/PDF → clean UTF-8 text; normalized');
    pStage(6.92, 1.66, 2.85, 0.98, '3', 'Table-Aware Chunking', 'Sections + 1 chunk per table row (201 total)');
    pStage(10.17, 1.66, 2.61, 0.98, '4', 'Metadata & Index', 'Doc/page/date tags → BM25 index');
    doc.fillColor(hex(C.accent)).font('Helvetica-Bold').fontSize(7.6).text('ONLINE QUERY & RETRIEVAL PIPELINE  (IMPLEMENTED v1)', PT(0.55), PT(2.86));
    pStage(0.55, 3.08, 2.82, 0.98, '5', 'User Query Input', 'English, Roman Urdu or code-mixed query');
    pStage(3.77, 3.08, 2.75, 0.98, '6', 'Normalize & Expand', 'Lowercase, stopwords, RU glossary v1');
    pStage(6.92, 3.08, 2.85, 0.98, '7', 'BM25 + Recency Rank', 'Lexical BM25 x 1.20 Fall 2027 weight');
    pStage(10.17, 3.08, 2.61, 0.98, '8', 'Top-3 Selection', 'Returns top-k (k=3) chunks + scores');
    pStage(0.55, 4.46, 3.9, 0.96, '11', 'Evidence & Citation Display', 'Raw chunks, scores, metadata (Workbench)', C.tealSoft, C.teal);
    pStage(4.86, 4.46, 3.7, 0.96, '10', 'Pass OR Calibrated Refusal', 'Supported pass or refuse + office handoff', C.tealSoft, C.teal);
    pStage(8.96, 4.46, 3.82, 0.96, '9', 'Coverage & Type Gate (v1)', 'IDF cov >= 0.35 + regex amount/date check', C.accentSoft, C.accent);
    // Connectors
    [3.42, 6.57, 9.82].forEach((ax) => {
      doc.fillColor(hex(C.accent)).font('Helvetica-Bold').fontSize(12).text('→', PT(ax), PT(2.02), { width: PT(0.32), align: 'center' });
      doc.fillColor(hex(C.accent)).font('Helvetica-Bold').fontSize(12).text('→', PT(ax), PT(3.44), { width: PT(0.32), align: 'center' });
    });
    doc.fillColor(hex(C.teal)).font('Helvetica-Bold').fontSize(12).text('↓', PT(11.35), PT(2.7));
    doc.fillColor(hex(C.accent)).font('Helvetica-Bold').fontSize(12).text('↓', PT(11.35), PT(4.12));
    doc.fillColor(hex(C.accent)).font('Helvetica-Bold').fontSize(12).text('←', PT(8.62), PT(4.82), { width: PT(0.3), align: 'center' });
    doc.fillColor(hex(C.teal)).font('Helvetica-Bold').fontSize(12).text('←', PT(4.52), PT(4.82), { width: PT(0.3), align: 'center' });
    pdfBox(0.55, 5.62, 12.23, 1.24, 'FFFBEB', C.amberBorder, true);
    doc.fillColor(hex(C.amber)).font('Helvetica-Bold').fontSize(7.6).text('PLANNED PHASE 1–2 EXTENSIONS  (NOT YET IMPLEMENTED — DASHED OUTLINE)', PT(0.75), PT(5.72));
    [
      ['P1', 'Dense + RRF Hybrid', 'Multilingual embeddings fused with BM25'],
      ['P2', 'Conflict Detection', 'Auto-detect & disclose dual values + dates'],
      ['P3', 'Grounded LLM Layer', 'Evidence-only JSON + inline citations'],
      ['P4', 'Full Web Application', 'End-user UI with office handoff flow'],
    ].forEach(([tag, t, sub], i) => {
      pStage(0.74 + i * 3.01, 5.98, 2.82, 0.76, tag, t, sub, C.white, C.amberBorder, true);
    });

    // Page 8 — Scope & Feasibility
    doc.addPage();
    pdfHeader('Scope & Boundaries', 'Scope, Boundaries and Feasibility', 8, 'Focused FYP boundary keeps delivery achievable for 3 BSCS students with zero hardware or paid-API dependency');
    pdfBox(0.55, 1.48, 12.23, 0.86, C.navyLight, C.accent);
    doc.fillColor(hex(C.accent)).font('Helvetica-Bold').fontSize(8).text('TARGET USERS', PT(0.78), PT(1.6));
    [
      ['Prospective Applicants', 'Fast cited Eng/Roman Urdu answers'],
      ['Parents', 'Trustworthy fees, dates & refunds'],
      ['Admissions Staff', 'Audit conflicts & missing FAQs'],
      ['Researchers', 'Reproducible retrieval baselines'],
    ].forEach(([r, d], i) => {
      doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(9.4).text(r, PT(0.78 + i * 2.98), PT(1.85));
      doc.fillColor(hex(C.body)).font('Helvetica').fontSize(7.9).text(d, PT(0.78 + i * 2.98), PT(2.07));
    });
    pdfBox(0.55, 2.58, 5.95, 2.58, C.white, C.teal);
    doc.fillColor(hex(C.teal)).font('Helvetica-Bold').fontSize(9.8).text('IN SCOPE (NUTECH UG Admissions)', PT(0.8), PT(2.74));
    doc.fillColor(hex(C.body)).font('Helvetica').fontSize(8.8).text(
      '• Official public NUTECH UG admissions docs (30 Dec 2026).\n• English and Roman Urdu / code-mixed questions.\n• Fees, eligibility, merit, NUET dates, scholarships, docs & refunds.\n• Table-aware chunking, citations, conflict disclosure & refusal.\n• Reproducible benchmark (n=20 pilot → 50–100 held-out).',
      PT(0.8), PT(3.1), { width: PT(5.4), lineGap: 4.5 },
    );
    pdfBox(6.83, 2.58, 5.95, 2.58, C.white, C.rose);
    doc.fillColor(hex(C.rose)).font('Helvetica-Bold').fontSize(9.8).text('OUT OF SCOPE (Excluded)', PT(7.08), PT(2.74));
    doc.fillColor(hex(C.body)).font('Helvetica').fontSize(8.8).text(
      '• Online submissions, payments, or student account logins.\n• ERP / Odoo integration or live merit-list scraping.\n• WhatsApp Business bot deployment or SMS gateways.\n• Hostel/transport booking, live parking, blood bank, navigation.\n• Training or fine-tuning a foundation LLM from scratch.',
      PT(7.08), PT(3.1), { width: PT(5.4), lineGap: 4.5 },
    );
    pdfBox(0.55, 5.38, 5.95, 1.44);
    doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(9.6).text('Local CPU Feasibility', PT(0.8), PT(5.54));
    doc.fillColor(hex(C.body)).font('Helvetica').fontSize(8.3).text('• Zero hardware cost — runs on standard laptop CPU (<1s).\n• Public docs only — no student CNICs or private records.\n• Open-source Python, BM25 & Vite/React workbench.', PT(0.8), PT(5.84), { lineGap: 3 });
    pdfBox(6.83, 5.38, 5.95, 1.44, 'FFFBEB', C.amberBorder);
    doc.fillColor(hex(C.amber)).font('Helvetica-Bold').fontSize(9.6).text('Current Prototype Limitations (Honest)', PT(7.08), PT(5.54));
    doc.fillColor(hex(C.body)).font('Helvetica').fontSize(8.3).text('• Lexical BM25 only (no dense vectors yet).\n• No LLM answer generation or runtime conflict flags yet.\n• Small glossary; pilot has 2 Roman Urdu & 2 unanswerable items.', PT(7.08), PT(5.84), { lineGap: 3 });

    // Page 9 — Methodology & Pilot Results
    doc.addPage();
    pdfHeader('Methodology & Validation', 'Development Methodology and Validation', 9, 'Reconciled preliminary retrieval-only pilot results (no LLM) + planned held-out benchmark metrics');
    ['1. Reqs', '2. Corpus', '3. Extract', '4. Chunk', '5. Retrieve', '6. Abstain', '7. Proto', '8. Eval', '9. Gen & UI*'].forEach((lbl, i) => {
      const x = 0.55 + i * 1.365;
      const pl = i === 8;
      doc.roundedRect(PT(x), PT(1.48), PT(1.24), PT(0.42), 3).fillAndStroke(hex(pl ? C.amberSoft : C.navy), hex(pl ? C.amberBorder : C.navy));
      doc.fillColor(hex(pl ? C.amber : C.white)).font('Helvetica-Bold').fontSize(7.8).text(lbl, PT(x), PT(1.62), { width: PT(1.24), align: 'center' });
    });
    pdfBox(0.55, 2.26, 6.75, 3.6);
    doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(10.6).text('Preliminary Pilot Results  (Retrieval-Only, n = 20)', PT(0.78), PT(2.42));
    doc.fillColor(hex(C.muted)).font('Helvetica').fontSize(8.2).text('18 answerable (16 English + 2 Roman Urdu)  •  2 unanswerable traps  •  No LLM', PT(0.78), PT(2.68));
    const evRows = [
      ['Retrieval-Only Metric', 'Naive Baseline', 'Prototype v1'],
      ['Evidence in top-1 (n=18)', '5/18 (27.8%)', '16/18 (88.9%)*'],
      ['Evidence in top-3 (n=18)', '9/18 (50.0%)', '18/18 (100.0%)'],
      ['Correct refusals (n=2)', '0/2 (0.0%)', '2/2 (100.0%)'],
      ['Overall retrieval-only (n=20)', '5/20 (25.0%)', '18/20 (90.0%)'],
    ];
    evRows.forEach((row, r) => {
      const y = 2.98 + r * 0.43;
      const ws = [2.9, 1.65, 1.74];
      let cx = 0.78;
      row.forEach((cell, c) => {
        const fill = r === 0 ? C.navy : r === 4 ? C.navyLight : C.white;
        doc.rect(PT(cx), PT(y), PT(ws[c]), PT(0.43)).fillAndStroke(hex(fill), hex(C.border));
        doc.fillColor(hex(r === 0 ? C.white : c === 2 && r > 0 ? C.teal : C.ink)).font(r === 0 || r === 4 || c === 2 ? 'Helvetica-Bold' : 'Helvetica').fontSize(8.6).text(cell, PT(cx + 0.08), PT(y + 0.14), { width: PT(ws[c] - 0.16), align: c === 0 ? 'left' : 'right' });
        cx += ws[c];
      });
    });
    doc.fillColor(hex(C.body)).font('Helvetica').fontSize(7.6).text(
      '* Reconciled directly from eval_results.json: 14/16 non-Roman-Urdu English + 2/2 Roman Urdu = 16/18 total answerable Support@1. Missed at rank-1: E2 and DOC1 (both retrieved in top-3).',
      PT(0.78), PT(5.22), { width: PT(6.3) },
    );
    pdfBox(7.55, 2.26, 5.23, 3.6);
    doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(10.2).text('Evaluation Dimensions (Target: n = 50–100)', PT(7.78), PT(2.42));
    ([
      ['Support@1 & Support@3', 'impl', 'MEASURED'],
      ['English vs. Roman Urdu split', 'impl', 'MEASURED'],
      ['Correct refusal (unanswerable)', 'impl', 'MEASURED'],
      ['False refusal rate (answerable)', 'planned', 'PLANNED'],
      ['Conflict detection recall', 'planned', 'PLANNED'],
      ['Citation faithfulness (>=95%)', 'planned', 'PLANNED'],
      ['Exact numeric/table correctness', 'planned', 'PLANNED'],
      ['End-to-end query latency', 'planned', 'PLANNED'],
    ] as Array<[string, 'impl' | 'planned', string]>).forEach(([l, k, t], i) => {
      const y = 2.82 + i * 0.36;
      doc.fillColor(hex(C.ink)).font('Helvetica').fontSize(8.5).text(l, PT(7.78), PT(y + 0.05));
      pdfBadge(11.2, y, 1.32, t, k);
    });
    pdfBox(0.55, 6.08, 12.23, 0.76, C.roseSoft, 'FDA4AF');
    doc.fillColor(hex(C.rose)).font('Helvetica-Bold').fontSize(8.5).text('CRITICAL CAVEAT', PT(0.78), PT(6.36));
    doc.fillColor('#881337').font('Helvetica').fontSize(8.4).text(
      '18/20 is NOT generated-answer accuracy. There is no LLM yet, the pilot is small & hand-written (n=20), and prototype rules/glossary/threshold were tuned in-sample. Results are optimistic and preliminary — must be validated on a held-out, dual-annotated real-question benchmark (50–100 queries).',
      PT(2.38), PT(6.24), { width: PT(10.1) },
    );

    // Page 10 — Timeline
    doc.addPage();
    pdfHeader('Project Schedule', 'Project Timeline and Milestones', 10, 'Proposed remaining roadmap after the completed December 2026 pilot — dates subject to supervisor approval');
    ([
      ['DONE', 'Design & Pilot', 'Dec 2026', '9 docs, conflict audit, 20-Q pilot, BM25 v1, SRS/SDS', true],
      ['P1', 'Design Finalize', 'Proposed • Wk 1–2', 'Lock SRS/SDS, scope & office permission', false],
      ['P2', 'Benchmark v1', 'Proposed • Mo 1–2', '50–100 verified queries, dual annotation, split', false],
      ['P3', 'Hybrid Retrieval', 'Proposed • Mo 2–3', 'Multilingual dense embeddings + RRF fusion', false],
      ['P4', 'Conflict Layer', 'Proposed • Mo 3–4', 'Auto version conflict detection & disclosure', false],
      ['P5', 'Answer Gen', 'Proposed • Mo 4–5', 'Evidence-only LLM/JSON + citation checks', false],
      ['P6', 'Full Web UI', 'Proposed • Mo 5–6', 'End-user UI, badges & office handoff', false],
      ['P7', 'Ablation & Docs', 'Proposed • Mo 6–8', 'Held-out tests, error analysis, thesis & demo', false],
    ] as Array<[string, string, string, string, boolean]>).forEach(([tag, t, when, d, done], i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = 0.55 + col * 3.12;
      const y = 1.6 + row * 2.15;
      pdfBox(x, y, 2.88, 1.88, done ? C.tealSoft : C.white, done ? C.teal : C.border, !done);
      doc.roundedRect(PT(x + 0.16), PT(y + 0.16), PT(0.72), PT(0.28), 3).fill(hex(done ? C.teal : C.navy));
      doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(7.6).text(tag, PT(x + 0.16), PT(y + 0.23), { width: PT(0.72), align: 'center' });
      doc.fillColor(hex(done ? C.teal : C.amber)).font('Helvetica-Bold').fontSize(7.6).text(when, PT(x + 0.96), PT(y + 0.23), { width: PT(1.76), align: 'right' });
      doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(11.5).text(t, PT(x + 0.16), PT(y + 0.6));
      doc.fillColor(hex(C.body)).font('Helvetica').fontSize(8.6).text(d, PT(x + 0.16), PT(y + 0.96), { width: PT(2.56) });
    });
    pdfBox(0.55, 6.08, 12.23, 0.74, C.navyLight, C.accent);
    doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(9.4).text('Key Milestone Gate:  No tuning on the held-out test split.', PT(0.8), PT(6.22));
    doc.fillColor(hex(C.body)).font('Helvetica').fontSize(8.4).text('All dates after 1 Jan 2027 are proposed estimates aligned to the 8-month FYP cycle and will be adjusted after supervisor review.', PT(0.8), PT(6.48));

    // Page 11 — Resources, Risks, Team & Deliverables
    doc.addPage();
    pdfHeader('Execution Plan', 'Resources, Risks, Team Roles and Deliverables', 11, 'Responsibilities per SRS v1.0 (31 Dec 2026) • Risk mitigations drawn from Risks_and_Mitigations.md');
    pdfBox(0.55, 1.48, 3.85, 2.38);
    doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(10.2).text('Resources & Stack', PT(0.78), PT(1.64));
    doc.fillColor(hex(C.body)).font('Helvetica').fontSize(8.1).text(
      '• Python 3.11+, local CPU (no GPU needed).\n• Public NUTECH HTML & Prospectus PDF.\n• Git / GitHub & static workbench.\n• Evaluation scripts (JSON/CSV/charts).\n• Planned: pdfplumber, dense embeddings, FAISS/Chroma, constrained LLM API.',
      PT(0.78), PT(1.96), { width: PT(3.4), lineGap: 3 },
    );
    pdfBox(4.62, 1.48, 8.16, 2.38);
    doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(10.2).text('Key Risks & Mitigations', PT(4.84), PT(1.64));
    [
      ['Risk', 'Mitigation', 'Risk', 'Mitigation'],
      ['Conflicting official values', 'Version dates + dual disclosure', 'Small / in-sample eval', 'Held-out 50–100 dual-annotated'],
      ['PDF table extraction errors', 'Row-level chunking + spot checks', 'LLM hallucination', 'Strict evidence prompt + refusal'],
      ['Roman Urdu spelling variants', 'Glossary + dense embeddings', 'Scope / schedule creep', 'Freeze MVP; defer extras'],
    ].forEach((row, r) => {
      const y = 1.98 + r * 0.43;
      const ws = [1.85, 2.01, 1.85, 2.01];
      let cx = 4.84;
      row.forEach((cell, c) => {
        doc.rect(PT(cx), PT(y), PT(ws[c]), PT(0.43)).fillAndStroke(hex(r === 0 ? C.navy : C.surface), hex(C.border));
        doc.fillColor(hex(r === 0 ? C.white : C.ink)).font(r === 0 || c % 2 === 0 ? 'Helvetica-Bold' : 'Helvetica').fontSize(7.6).text(cell, PT(cx + 0.06), PT(y + 0.14), { width: PT(ws[c] - 0.1) });
        cx += ws[c];
      });
    });
    pdfBox(0.55, 4.08, 7.65, 2.66);
    doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(10.2).text('Team Responsibilities  (Proposed per SRS v1.0)', PT(0.78), PT(4.24));
    [
      ['Muhamad Zaheer', 'F23605043', 'Data ingestion, official documents, corpus versioning & table-aware chunking.'],
      ['Muhammad Mozzan', 'F23605016', 'Retrieval ranking, Roman Urdu expansion & reproducible evaluation.'],
      ['Abdullah Iftikhar', 'F23605042', 'Abstention gate, grounded answer layer, web UI & demo.'],
    ].forEach(([n, reg, role], i) => {
      const tx = 0.78 + i * 2.45;
      pdfBox(tx, 4.62, 2.28, 1.54, C.navyLight, C.accent);
      doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(9.2).text(n, PT(tx + 0.12), PT(4.76));
      doc.fillColor(hex(C.accent)).font('Helvetica-Bold').fontSize(8.0).text(reg, PT(tx + 0.12), PT(5.0));
      doc.fillColor(hex(C.body)).font('Helvetica').fontSize(7.8).text(role, PT(tx + 0.12), PT(5.26), { width: PT(2.04) });
    });
    doc.fillColor(hex(C.muted)).font('Helvetica').fontSize(7.8).text("Official Supervisor: Ma'am Amna Ikram  •  3 active team members (no unverified individual completion claims).", PT(0.78), PT(6.34));
    pdfBox(8.42, 4.08, 4.36, 2.66);
    doc.fillColor(hex(C.navy)).font('Helvetica-Bold').fontSize(10.2).text('Core Deliverables', PT(8.64), PT(4.24));
    doc.fillColor(hex(C.ink)).font('Helvetica').fontSize(8.8).text(
      '1. Finalized SRS Document\n2. Finalized SDS Document\n3. Working Prototype & Workbench\n4. Verified Benchmark Dataset (50–100)\n5. Reproducible Evaluation Reports\n6. Final FYP Report & Live Demo',
      PT(8.64), PT(4.64), { lineGap: 7 },
    );

    // Page 12 — Thank You
    doc.addPage();
    doc.rect(0, 0, 960, 540).fill(hex(C.navy));
    doc.rect(0, 0, PT(0.22), 540).fill(hex(C.accent));
    doc.fillColor('#7DD3FC').font('Helvetica-Bold').fontSize(9.5).text('LIVE DEMO & DISCUSSION', PT(0.9), PT(1.78));
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(38).text('Thank You — Questions?', PT(0.9), PT(2.26));
    doc.fillColor('#E2E8F0').font('Helvetica').fontSize(14.5).text(PROJECT_TITLE, PT(0.9), PT(3.32), { width: PT(10.6), lineGap: 4 });
    doc.roundedRect(PT(0.9), PT(4.45), PT(10.2), PT(0.72), 4).fillAndStroke('#1E3356', hex(C.accent));
    doc.fillColor('#FFFFFF').font('Helvetica').fontSize(10.2).text(
      'Prototype Demo (80s):   English fee query   •   "Admission fee kitni hai?"   •   Source metadata & conflict audit   •   Hostel fee refusal',
      PT(1.15), PT(4.74), { width: PT(9.7) },
    );
    doc.moveTo(PT(0.9), PT(5.55)).lineTo(PT(12.4), PT(5.55)).strokeColor('#334155').lineWidth(1).stroke();
    doc.fillColor('#CBD5E1').font('Helvetica').fontSize(9.8).text(
      "Muhamad Zaheer (F23605043)   •   Muhammad Mozzan (F23605016)   •   Abdullah Iftikhar (F23605042)\nOfficial Supervisor: Ma'am Amna Ikram   •   NUTECH — Dept. of Computer Science (BSCS CS-23A)",
      PT(0.9), PT(5.82), { lineGap: 5 },
    );
    doc.fillColor('#94A3B8').font('Helvetica').fontSize(8.2).text('12 / 12', PT(11.5), PT(6.74), { width: PT(1.0), align: 'right' });

    doc.end();
    stream.on('finish', () => {
      console.log('Saved PDF:', outPath);
      resolve();
    });
    stream.on('error', reject);
  });
}

async function main() {
  const outDir = path.join(process.cwd(), 'defence_output');
  fs.mkdirSync(outDir, { recursive: true });
  await buildPptx(path.join(outDir, 'AdmissionsQA_FYP_Design_Defence.pptx'));
  await buildPdf(path.join(outDir, 'AdmissionsQA_FYP_Design_Defence.pdf'));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
