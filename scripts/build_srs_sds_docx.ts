import fs from 'node:fs';
import path from 'node:path';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  ImageRun,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  TabStopType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'defence_output');

const NAVY = '0F2744';
const BLUE = '1D4ED8';
const SLATE = '334155';
const MUTED = '64748B';
const BORDER = 'CBD5E1';
const ZEBRA = 'F4F7FB';
const CODE_BG = 'F1F5F9';
const SOFT_BLUE = 'EFF6FF';
const AMBER_BG = 'FFFBEB';
const AMBER_BORDER = 'D97706';

const FONT = 'Calibri';
const MONO = 'Consolas';
// US Letter width 12240 twips - 2 * 1152 (0.8 in) = 9936 twips (~6.9 in)
const MARGIN_TWIPS = 1152;
const CONTENT_WIDTH = 12240 - MARGIN_TWIPS * 2;

const thinBorder = (color = BORDER, size = 4) => ({
  style: BorderStyle.SINGLE,
  size,
  color,
});

const noBorder = () => ({ style: BorderStyle.NONE, size: 0, color: 'FFFFFF' });

function parseInlineRuns(text: string, opts?: { size?: number; color?: string; baseBold?: boolean; baseItalic?: boolean }): TextRun[] {
  const size = opts?.size ?? 20; // 10pt default
  const color = opts?.color ?? '1E293B';
  const baseBold = opts?.baseBold ?? false;
  const baseItalic = opts?.baseItalic ?? false;

  const runs: TextRun[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let m: RegExpExecArray | null;

  while ((m = tokenRegex.exec(text)) !== null) {
    if (m.index > lastIndex) {
      runs.push(
        new TextRun({
          text: text.slice(lastIndex, m.index),
          font: FONT,
          size,
          color,
          bold: baseBold,
          italics: baseItalic,
        }),
      );
    }
    const tok = m[0];
    if (tok.startsWith('**') && tok.endsWith('**')) {
      runs.push(
        new TextRun({
          text: tok.slice(2, -2),
          font: FONT,
          size,
          color: baseBold ? color : '0F172A',
          bold: true,
          italics: baseItalic,
        }),
      );
    } else if (tok.startsWith('*') && tok.endsWith('*')) {
      runs.push(
        new TextRun({
          text: tok.slice(1, -1),
          font: FONT,
          size,
          color,
          bold: baseBold,
          italics: true,
        }),
      );
    } else if (tok.startsWith('`') && tok.endsWith('`')) {
      runs.push(
        new TextRun({
          text: tok.slice(1, -1),
          font: MONO,
          size: Math.max(16, size - 2),
          color: NAVY,
          bold: baseBold,
          shading: { type: ShadingType.CLEAR, fill: 'EEF2F6', color: 'auto' },
        }),
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    runs.push(
      new TextRun({
        text: text.slice(lastIndex),
        font: FONT,
        size,
        color,
        bold: baseBold,
        italics: baseItalic,
      }),
    );
  }
  return runs.length > 0 ? runs : [new TextRun({ text: '', font: FONT, size, color })];
}

function estimateColWeights(rows: string[][]): number[] {
  const numCols = Math.max(...rows.map((r) => r.length));
  const weights = new Array<number>(numCols).fill(1);
  for (let c = 0; c < numCols; c++) {
    let maxLen = 4;
    for (const row of rows) {
      const cell = (row[c] ?? '').replace(/[*`]/g, '');
      maxLen = Math.max(maxLen, Math.min(cell.length, 65));
    }
    weights[c] = maxLen;
  }
  // Give narrow ID columns compact minimum widths and keep wide columns readable
  const adjusted = weights.map((w, idx) => {
    const hdr = (rows[0]?.[idx] ?? '').replace(/[*`]/g, '').trim().toLowerCase();
    if (hdr === 'id') return Math.max(7, Math.min(w, 10));
    return Math.max(12, w);
  });
  const sum = adjusted.reduce((a, b) => a + b, 0);
  const widths = adjusted.map((w) => Math.floor((w / sum) * CONTENT_WIDTH));
  // Fix rounding drift on the widest column
  const diff = CONTENT_WIDTH - widths.reduce((a, b) => a + b, 0);
  const maxIdx = widths.indexOf(Math.max(...widths));
  widths[maxIdx] += diff;
  return widths;
}

function buildMarkdownTable(rows: string[][]): Table {
  const colWidths = estimateColWeights(rows);
  const numCols = colWidths.length;

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: rows.map((row, rIdx) => {
      const isHeader = rIdx === 0;
      const fill = isHeader ? NAVY : rIdx % 2 === 0 ? ZEBRA : 'FFFFFF';
      return new TableRow({
        tableHeader: isHeader,
        cantSplit: true,
        children: Array.from({ length: numCols }, (_, cIdx) => {
          const text = (row[cIdx] ?? '').trim();
          return new TableCell({
            width: { size: colWidths[cIdx], type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, fill, color: 'auto' },
            verticalAlign: VerticalAlign.TOP,
            margins: { top: 90, bottom: 90, left: 120, right: 120 },
            borders: {
              top: thinBorder(isHeader ? NAVY : BORDER, 4),
              bottom: thinBorder(isHeader ? BLUE : BORDER, isHeader ? 8 : 4),
              left: thinBorder(isHeader ? NAVY : 'E2E8F0', 4),
              right: thinBorder(isHeader ? NAVY : 'E2E8F0', 4),
            },
            children: [
              new Paragraph({
                spacing: { before: 20, after: 20, line: 240 },
                children: parseInlineRuns(text, {
                  size: isHeader ? 18 : 17.5,
                  color: isHeader ? 'FFFFFF' : '1E293B',
                  baseBold: isHeader,
                }),
              }),
            ],
          });
        }),
      });
    }),
  });
}

function buildCodeBlock(lines: string[]): Table {
  // Choose slightly smaller font for wide ASCII architecture diagrams
  const maxLineLen = Math.max(1, ...lines.map((l) => l.length));
  const fontSize = maxLineLen > 78 ? 13.5 : 15; // half-points (6.75pt or 7.5pt)

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [CONTENT_WIDTH],
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: CONTENT_WIDTH, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, fill: CODE_BG, color: 'auto' },
            margins: { top: 120, bottom: 120, left: 160, right: 160 },
            borders: {
              top: thinBorder(BORDER, 4),
              bottom: thinBorder(BORDER, 4),
              left: thinBorder(BLUE, 18),
              right: thinBorder(BORDER, 4),
            },
            children: lines.map(
              (line) =>
                new Paragraph({
                  spacing: { before: 0, after: 10, line: 200 },
                  children: [
                    new TextRun({
                      text: line.length > 0 ? line : ' ',
                      font: MONO,
                      size: fontSize,
                      color: '0F172A',
                    }),
                  ],
                }),
            ),
          }),
        ],
      }),
    ],
  });
}

function buildFigureParagraphs(imgPath: string, widthPx: number, heightPx: number, caption: string): Paragraph[] {
  const data = fs.readFileSync(imgPath);
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 160, after: 60 },
      keepNext: true,
      children: [
        new ImageRun({
          type: 'png',
          data,
          transformation: { width: widthPx, height: heightPx },
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 20, after: 160 },
      children: [
        new TextRun({
          text: caption,
          font: FONT,
          size: 17,
          italics: true,
          color: MUTED,
        }),
      ],
    }),
  ];
}

function buildCalloutBox(title: string, body: string, fill = SOFT_BLUE, accent = BLUE): Table {
  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [CONTENT_WIDTH],
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: CONTENT_WIDTH, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, fill, color: 'auto' },
            margins: { top: 110, bottom: 110, left: 170, right: 160 },
            borders: {
              top: thinBorder(BORDER, 4),
              bottom: thinBorder(BORDER, 4),
              left: thinBorder(accent, 24),
              right: thinBorder(BORDER, 4),
            },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 30 },
                children: [new TextRun({ text: title, font: FONT, size: 18, bold: true, color: NAVY })],
              }),
              new Paragraph({
                spacing: { before: 0, after: 0, line: 245 },
                children: parseInlineRuns(body, { size: 18, color: SLATE }),
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function buildKvTable(entries: [string, string][], keyWidth = 2700): Table {
  const valWidth = CONTENT_WIDTH - keyWidth;
  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [keyWidth, valWidth],
    rows: entries.map(([k, v], i) => {
      const fill = i % 2 === 0 ? ZEBRA : 'FFFFFF';
      return new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: keyWidth, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, fill, color: 'auto' },
            margins: { top: 85, bottom: 85, left: 130, right: 120 },
            borders: {
              top: thinBorder(BORDER, 4),
              bottom: thinBorder(BORDER, 4),
              left: thinBorder(BLUE, 10),
              right: thinBorder('E2E8F0', 4),
            },
            children: [
              new Paragraph({
                spacing: { before: 10, after: 10 },
                children: [new TextRun({ text: k, font: FONT, size: 18, bold: true, color: NAVY })],
              }),
            ],
          }),
          new TableCell({
            width: { size: valWidth, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, fill, color: 'auto' },
            margins: { top: 85, bottom: 85, left: 130, right: 120 },
            borders: {
              top: thinBorder(BORDER, 4),
              bottom: thinBorder(BORDER, 4),
              left: thinBorder('E2E8F0', 4),
              right: thinBorder(BORDER, 4),
            },
            children: [
              new Paragraph({
                spacing: { before: 10, after: 10, line: 235 },
                children: parseInlineRuns(v, { size: 18, color: '1E293B' }),
              }),
            ],
          }),
        ],
      });
    }),
  });
}

function parseTableLine(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

function isTableSeparator(line: string): boolean {
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(line.trim());
}

interface BuildOpts {
  docShort: 'SRS' | 'SDS';
  docFullTitle: string;
  inputMd: string;
  outputDocx: string;
  summaryNote: string;
  sectionsSummary: [string, string][];
  injectFigureAfterHeading?: { headingContains: string; imgPath: string; widthPx: number; heightPx: number; caption: string }[];
}

function buildCoverChildren(opts: BuildOpts): (Paragraph | Table)[] {
  const teamTable = new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [2400, 1700, CONTENT_WIDTH - 4100],
    rows: [
      ['Team Member', 'Reg. No.', 'Primary Responsibilities'],
      ['Muhammad Zaheer', 'F23605043', 'Data Ingestion, Corpus Versioning & Structure-Aware Chunking'],
      ['Muhammad Moazzan', 'F23605016', 'Retrieval, Roman Urdu Expansion & Evaluation'],
      ['Abdullah Iftikhar', 'F23605042', 'Evidence Gate, Answer Layer, UI & Demo'],
    ].map((r, rIdx) => {
      const isHdr = rIdx === 0;
      const fill = isHdr ? NAVY : rIdx % 2 === 0 ? ZEBRA : 'FFFFFF';
      const widths = [2400, 1700, CONTENT_WIDTH - 4100];
      return new TableRow({
        tableHeader: isHdr,
        cantSplit: true,
        children: r.map((text, cIdx) =>
          new TableCell({
            width: { size: widths[cIdx], type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, fill, color: 'auto' },
            margins: { top: 85, bottom: 85, left: 120, right: 120 },
            borders: {
              top: thinBorder(isHdr ? NAVY : BORDER, 4),
              bottom: thinBorder(isHdr ? BLUE : BORDER, isHdr ? 8 : 4),
              left: thinBorder(isHdr ? NAVY : 'E2E8F0', 4),
              right: thinBorder(isHdr ? NAVY : 'E2E8F0', 4),
            },
            children: [
              new Paragraph({
                spacing: { before: 10, after: 10 },
                children: [
                  new TextRun({
                    text,
                    font: cIdx === 1 && !isHdr ? MONO : FONT,
                    size: isHdr ? 18 : 18,
                    bold: isHdr || cIdx === 0,
                    color: isHdr ? 'FFFFFF' : '1E293B',
                  }),
                ],
              }),
            ],
          }),
        ),
      });
    }),
  });

  const revTable = new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [1300, 1700, CONTENT_WIDTH - 3000],
    rows: [
      ['Version', 'Date', 'Description'],
      ['1.0', '31 Dec 2026', 'Initial Title & SRS/SDS Design Defence Draft'],
      ['1.1', '1 Jan 2027', 'Post-audit finalized draft aligning corpus counts (161 section/page + 40 hand-curated row = 201), confirmed team spellings, and implemented vs. planned scope'],
    ].map((r, rIdx) => {
      const isHdr = rIdx === 0;
      const fill = isHdr ? NAVY : rIdx % 2 === 0 ? ZEBRA : 'FFFFFF';
      const widths = [1300, 1700, CONTENT_WIDTH - 3000];
      return new TableRow({
        tableHeader: isHdr,
        cantSplit: true,
        children: r.map((text, cIdx) =>
          new TableCell({
            width: { size: widths[cIdx], type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, fill, color: 'auto' },
            margins: { top: 75, bottom: 75, left: 110, right: 110 },
            borders: {
              top: thinBorder(isHdr ? NAVY : BORDER, 4),
              bottom: thinBorder(isHdr ? BLUE : BORDER, isHdr ? 8 : 4),
              left: thinBorder(isHdr ? NAVY : 'E2E8F0', 4),
              right: thinBorder(isHdr ? NAVY : 'E2E8F0', 4),
            },
            children: [
              new Paragraph({
                spacing: { before: 10, after: 10, line: 225 },
                children: [
                  new TextRun({
                    text,
                    font: FONT,
                    size: 17,
                    bold: isHdr || cIdx === 0,
                    color: isHdr ? 'FFFFFF' : '1E293B',
                  }),
                ],
              }),
            ],
          }),
        ),
      });
    }),
  });

  return [
    // Top Navy Banner
    new Table({
      width: { size: CONTENT_WIDTH, type: WidthType.DXA },
      columnWidths: [CONTENT_WIDTH],
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: CONTENT_WIDTH, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: NAVY, color: 'auto' },
              margins: { top: 280, bottom: 260, left: 320, right: 320 },
              borders: {
                top: noBorder(),
                left: noBorder(),
                right: noBorder(),
                bottom: { style: BorderStyle.SINGLE, size: 36, color: BLUE },
              },
              children: [
                new Paragraph({
                  spacing: { before: 0, after: 80 },
                  children: [
                    new TextRun({
                      text: 'NATIONAL UNIVERSITY OF TECHNOLOGY (NUTECH), ISLAMABAD',
                      font: FONT,
                      size: 18,
                      bold: true,
                      color: '93C5FD',
                    }),
                  ],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 200 },
                  children: [
                    new TextRun({
                      text: 'Department of Computer Science  •  BSCS, 7th Semester (Section CS-23A)',
                      font: FONT,
                      size: 19,
                      color: 'E2E8F0',
                    }),
                  ],
                }),
                new Paragraph({
                  spacing: { before: 40, after: 100 },
                  children: [
                    new TextRun({
                      text: opts.docFullTitle,
                      font: FONT,
                      size: 44,
                      bold: true,
                      color: 'FFFFFF',
                    }),
                  ],
                }),
                new Paragraph({
                  spacing: { before: 40, after: 0, line: 270 },
                  children: [
                    new TextRun({
                      text: 'Reliability-Aware Multilingual University Admissions Question Answering System',
                      font: FONT,
                      size: 25,
                      italics: true,
                      color: 'F8FAFC',
                    }),
                  ],
                }),
                new Paragraph({
                  spacing: { before: 40, after: 0 },
                  children: [
                    new TextRun({
                      text: 'Short Name: Admissions QA  •  FYP Design Defence (1 January 2027)',
                      font: FONT,
                      size: 19,
                      color: 'CBD5E1',
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
    new Paragraph({ spacing: { before: 260, after: 100 }, children: [new TextRun({ text: 'DOCUMENT INFORMATION', font: FONT, size: 17, bold: true, color: BLUE })] }),
    buildKvTable([
      ['Document Type', `${opts.docFullTitle} (${opts.docShort})`],
      ['Version & Date', 'Version 1.1  —  1 January 2027 (post-audit update; supersedes v1.0 draft)'],
      ['Official Supervisor', "Ma'am Amna Ikram — Department of Computer Science, NUTECH"],
      ['Class / Section', 'BSCS, 7th Semester, Section CS-23A'],
      ['Corpus Snapshot', '9 official NUTECH documents (8 HTML pages + 159-page Prospectus 2026 PDF), 30 Dec 2026'],
      ['Prototype Status', 'Retrieval-only v1 & evaluation workbench (no LLM generation or runtime conflict flags yet)'],
    ]),
    new Paragraph({ spacing: { before: 260, after: 100 }, children: [new TextRun({ text: 'PROJECT TEAM', font: FONT, size: 17, bold: true, color: BLUE })] }),
    teamTable,
    new Paragraph({ spacing: { before: 260, after: 100 }, children: [new TextRun({ text: 'REVISION HISTORY', font: FONT, size: 17, bold: true, color: BLUE })] }),
    revTable,
    new Paragraph({ spacing: { before: 240, after: 0 }, children: [] }),
    buildCalloutBox('Status & Honesty Note', opts.summaryNote, AMBER_BG, AMBER_BORDER),
    new Paragraph({ children: [new PageBreak()] }),

    // Contents overview page? Compact table at top of page 2 followed by body!
    new Paragraph({
      spacing: { before: 0, after: 120 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: BLUE, space: 4 } },
      children: [new TextRun({ text: 'Document Contents', font: FONT, size: 28, bold: true, color: NAVY })],
    }),
    buildMarkdownTable([['Section', 'Summary'], ...opts.sectionsSummary]),
    new Paragraph({ spacing: { before: 200, after: 100 }, children: [] }),
  ];
}

function buildSignOffBlock(): (Paragraph | Table)[] {
  const widths = [2800, 1800, 3236, 2100];
  const rows = [
    ['Name / Role', 'ID / Title', 'Signature', 'Date'],
    ["Ma'am Amna Ikram", 'Official Supervisor', '', ''],
    ['Muhammad Zaheer', 'F23605043', '', ''],
    ['Muhammad Moazzan', 'F23605016', '', ''],
    ['Abdullah Iftikhar', 'F23605042', '', ''],
  ];
  return [
    new Paragraph({
      spacing: { before: 320, after: 100 },
      keepNext: true,
      border: { bottom: { style: BorderStyle.SINGLE, size: 10, color: BLUE, space: 3 } },
      children: [new TextRun({ text: 'Review & Approval Sign-Off', font: FONT, size: 24, bold: true, color: NAVY })],
    }),
    new Paragraph({
      spacing: { before: 40, after: 120 },
      children: [
        new TextRun({
          text: 'Submitted for FYP Design Defence (SRS & SDS Review) — Friday, 1 January 2027, Department of Computer Science, NUTECH, Islamabad.',
          font: FONT,
          size: 18,
          color: SLATE,
        }),
      ],
    }),
    new Table({
      width: { size: CONTENT_WIDTH, type: WidthType.DXA },
      columnWidths: widths,
      rows: rows.map((r, rIdx) => {
        const isHdr = rIdx === 0;
        const fill = isHdr ? NAVY : rIdx === 1 ? SOFT_BLUE : rIdx % 2 === 0 ? ZEBRA : 'FFFFFF';
        return new TableRow({
          cantSplit: true,
          tableHeader: isHdr,
          children: r.map((text, cIdx) =>
            new TableCell({
              width: { size: widths[cIdx], type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill, color: 'auto' },
              margins: { top: isHdr ? 90 : 170, bottom: isHdr ? 90 : 120, left: 120, right: 120 },
              borders: {
                top: thinBorder(isHdr ? NAVY : BORDER, 4),
                bottom: thinBorder(isHdr ? BLUE : BORDER, isHdr ? 8 : 4),
                left: thinBorder(isHdr ? NAVY : 'E2E8F0', 4),
                right: thinBorder(isHdr ? NAVY : 'E2E8F0', 4),
              },
              children: [
                new Paragraph({
                  spacing: { before: 10, after: 10 },
                  children: [
                    new TextRun({
                      text,
                      font: FONT,
                      size: isHdr ? 18 : 18,
                      bold: isHdr || cIdx === 0,
                      color: isHdr ? 'FFFFFF' : '1E293B',
                    }),
                  ],
                }),
              ],
            }),
          ),
        });
      }),
    }),
  ];
}

function parseMarkdownBody(md: string, opts: BuildOpts): (Paragraph | Table)[] {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const blocks: (Paragraph | Table)[] = [];

  // Skip top H1 + metadata block before first '---' because it is rendered cleanly on the Cover Page
  let startIdx = 0;
  const firstRule = lines.findIndex((l) => l.trim() === '---');
  if (firstRule !== -1 && firstRule < 20) {
    startIdx = firstRule + 1;
  }

  let i = startIdx;
  const injectedSet = new Set<string>();

  const checkFigureInject = (headingText: string) => {
    for (const fig of opts.injectFigureAfterHeading ?? []) {
      if (!injectedSet.has(fig.headingContains) && headingText.includes(fig.headingContains)) {
        injectedSet.add(fig.headingContains);
        return fig;
      }
    }
    return null;
  };

  let pendingFigure: ReturnType<typeof checkFigureInject> = null;
  let currentSectionEnded = false;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed === '---') {
      if (pendingFigure) {
        blocks.push(...buildFigureParagraphs(pendingFigure.imgPath, pendingFigure.widthPx, pendingFigure.heightPx, pendingFigure.caption));
        pendingFigure = null;
      }
      blocks.push(
        new Paragraph({
          spacing: { before: 120, after: 120 },
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' } },
          children: [],
        }),
      );
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      blocks.push(new Paragraph({ spacing: { before: 80, after: 0 }, children: [] }));
      blocks.push(buildCodeBlock(codeLines));
      blocks.push(new Paragraph({ spacing: { before: 0, after: 100 }, children: [] }));
      if (pendingFigure) {
        blocks.push(...buildFigureParagraphs(pendingFigure.imgPath, pendingFigure.widthPx, pendingFigure.heightPx, pendingFigure.caption));
        pendingFigure = null;
      }
      continue;
    }

    // Headings
    if (trimmed.startsWith('## ')) {
      if (pendingFigure) {
        blocks.push(...buildFigureParagraphs(pendingFigure.imgPath, pendingFigure.widthPx, pendingFigure.heightPx, pendingFigure.caption));
        pendingFigure = null;
      }
      const text = trimmed.slice(3).trim();
      blocks.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 240, after: 100 },
          keepNext: true,
          border: { bottom: { style: BorderStyle.SINGLE, size: 10, color: BLUE, space: 3 } },
          children: [new TextRun({ text, font: FONT, size: 28, bold: true, color: NAVY })],
        }),
      );
      pendingFigure = checkFigureInject(text);
      currentSectionEnded = false;
      i++;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      const text = trimmed.slice(4).trim();
      blocks.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 160, after: 60 },
          keepNext: true,
          children: [new TextRun({ text, font: FONT, size: 22, bold: true, color: BLUE })],
        }),
      );
      if (!pendingFigure) {
        pendingFigure = checkFigureInject(text);
      }
      i++;
      continue;
    }

    // Markdown Table
    if (trimmed.startsWith('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const tableRows: string[][] = [parseTableLine(lines[i])];
      i += 2; // skip header + separator
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableRows.push(parseTableLine(lines[i]));
        i++;
      }
      blocks.push(new Paragraph({ spacing: { before: 60, after: 0 }, children: [] }));
      blocks.push(buildMarkdownTable(tableRows));
      blocks.push(new Paragraph({ spacing: { before: 0, after: 100 }, children: [] }));
      if (pendingFigure && !currentSectionEnded) {
        blocks.push(...buildFigureParagraphs(pendingFigure.imgPath, pendingFigure.widthPx, pendingFigure.heightPx, pendingFigure.caption));
        pendingFigure = null;
      }
      continue;
    }

    // Bullet list item
    if (/^[-*]\s+/.test(trimmed)) {
      const text = trimmed.replace(/^[-*]\s+/, '');
      blocks.push(
        new Paragraph({
          indent: { left: 360, hanging: 180 },
          spacing: { before: 35, after: 35, line: 245 },
          children: [
            new TextRun({ text: '▪  ', font: FONT, size: 19, color: BLUE, bold: true }),
            ...parseInlineRuns(text, { size: 19.5 }),
          ],
        }),
      );
      i++;
      continue;
    }

    // Numbered list item
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (numMatch) {
      blocks.push(
        new Paragraph({
          indent: { left: 360, hanging: 220 },
          spacing: { before: 40, after: 40, line: 245 },
          children: [
            new TextRun({ text: `${numMatch[1]}. `, font: FONT, size: 19.5, color: NAVY, bold: true }),
            ...parseInlineRuns(numMatch[2], { size: 19.5 }),
          ],
        }),
      );
      i++;
      continue;
    }

    // Regular paragraph
    blocks.push(
      new Paragraph({
        spacing: { before: 50, after: 80, line: 255 },
        children: parseInlineRuns(trimmed, { size: 19.5 }),
      }),
    );
    i++;
  }

  if (pendingFigure) {
    blocks.push(...buildFigureParagraphs(pendingFigure.imgPath, pendingFigure.widthPx, pendingFigure.heightPx, pendingFigure.caption));
  }

  return blocks;
}

async function generateDocx(opts: BuildOpts) {
  const md = fs.readFileSync(opts.inputMd, 'utf-8');
  const bodyChildren = parseMarkdownBody(md, opts);

  const doc = new Document({
    creator: 'Muhammad Zaheer, Muhammad Moazzan, Abdullah Iftikhar',
    title: `${opts.docFullTitle} — Admissions QA`,
    subject: 'NUTECH BSCS FYP Design Defence (SRS & SDS) — 1 January 2027',
    styles: {
      default: {
        document: {
          run: { font: FONT, size: 20, color: '1E293B' },
        },
      },
    },
    sections: [
      {
        properties: {
          titlePage: true,
          page: {
            size: { width: 12240, height: 15840 },
            margin: {
              top: 1080,
              bottom: 1080,
              left: MARGIN_TWIPS,
              right: MARGIN_TWIPS,
              header: 520,
              footer: 520,
            },
          },
        },
        headers: {
          first: new Header({ children: [] }),
          default: new Header({
            children: [
              new Paragraph({
                tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_WIDTH }],
                border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER, space: 4 } },
                children: [
                  new TextRun({ text: `${opts.docShort} v1.1  •  Admissions QA`, font: FONT, size: 16, bold: true, color: NAVY }),
                  new TextRun({ text: '\tNUTECH Islamabad  •  BSCS CS-23A', font: FONT, size: 16, color: MUTED }),
                ],
              }),
            ],
          }),
        },
        footers: {
          first: new Footer({ children: [] }),
          default: new Footer({
            children: [
              new Paragraph({
                tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_WIDTH }],
                border: { top: { style: BorderStyle.SINGLE, size: 4, color: BORDER, space: 4 } },
                children: [
                  new TextRun({ text: "Official Supervisor: Ma'am Amna Ikram  •  1 January 2027", font: FONT, size: 16, color: MUTED }),
                  new TextRun({ text: '\tPage ', font: FONT, size: 16, color: MUTED }),
                  new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, bold: true, color: NAVY }),
                  new TextRun({ text: ' of ', font: FONT, size: 16, color: MUTED }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 16, bold: true, color: NAVY }),
                ],
              }),
            ],
          }),
        },
        children: [...buildCoverChildren(opts), ...bodyChildren, ...buildSignOffBlock()],
      },
    ],
  });

  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(opts.outputDocx, buf);
  console.log(`Saved DOCX: ${opts.outputDocx} (${Math.round(buf.length / 1024)} KB)`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  await generateDocx({
    docShort: 'SRS',
    docFullTitle: 'Software Requirements Specification',
    inputMd: path.join(ROOT, 'SRS_AdmissionsQA.md'),
    outputDocx: path.join(OUT_DIR, 'SRS_AdmissionsQA_v1.1.docx'),
    summaryNote:
      'The current artefact is a retrieval-only prototype and evaluation workbench (BM25, small Roman Urdu glossary, 1.20× Fall 2027 recency prior, rule-based coverage/answer-type gate). LLM answer generation, inline generated citations, runtime conflict detection, and dense/RRF hybrid retrieval are clearly separated as planned Phase 1–2 requirements.',
    sectionsSummary: [
      ['1. Introduction', 'Purpose, background, and current prototype status at a glance'],
      ['2. Problem Statement', 'Four reliability challenges verified on live NUTECH sources (30 Dec 2026)'],
      ['3. Scope', 'In-scope corpus/features vs. explicitly out-of-scope items'],
      ['4. User Requirements', 'Applicant/parent, admissions staff, and researcher needs'],
      ['5. Functional Requirements', 'FR-1 through FR-10 with honest status (Implemented vs. Planned)'],
      ['6. Non-Functional Requirements', 'Accuracy, traceability, performance, usability, privacy, reproducibility'],
      ['7. Use Cases', 'UC-1 to UC-4 covering English, Roman Urdu, refusal, and baseline run'],
      ['8. Constraints', 'Hardware, small pilot caveats, snapshot dependency, team & timeline'],
      ['9. Acceptance Criteria', 'Pilot retrieval-only metrics (n=20) vs. final held-out targets (n=50–100)'],
    ],
    injectFigureAfterHeading: [
      {
        headingContains: '9. Acceptance Criteria',
        imgPath: path.join(ROOT, 'out', 'fig_overall.png'),
        widthPx: 615,
        heightPx: 228,
        caption: 'Figure 1: Preliminary retrieval-only pilot results (n = 20 hand-written queries, no LLM; tuned in-sample). Naive flat-chunk BM25 baseline (5/20) vs. structure-aware Prototype v1 (18/20).',
      },
    ],
  });

  await generateDocx({
    docShort: 'SDS',
    docFullTitle: 'Software Design Specification',
    inputMd: path.join(ROOT, 'SDS_AdmissionsQA.md'),
    outputDocx: path.join(OUT_DIR, 'SDS_AdmissionsQA_v1.1.docx'),
    summaryNote:
      'Implemented components use Python standard library (`run_eval.py`, `make_report.py`) and a browser-based Retrieval Evaluation Workbench. Planned Phase 1–2 layers (multilingual dense + RRF retrieval, runtime conflict detection, constrained LLM generation, full end-user UI) are explicitly marked as not implemented in v1.',
    sectionsSummary: [
      ['1. System Architecture', 'Implemented 5-stage retrieval pipeline + planned Phase 1–2 layers + visual diagram'],
      ['2. Module Design', 'Component mapping, inputs/outputs, and honest status table'],
      ['3. Data Flow (Query Lifecycle)', 'Step-by-step online query processing and planned Phase 1–2 extensions'],
      ['4. Database / Document Index Design', 'Actual v1 JSON chunk schema and benchmark/output artifacts'],
      ['5. Algorithms & Ranking Approach', 'Naive baseline, 161+40 chunking, BM25 + 1.20× recency, rule-based gate'],
      ['6. Interface Design', 'Current CLI + static evaluation workbench vs. planned end-user QA UI'],
      ['7. Technology Stack', 'Implemented core & tooling vs. planned Phase 1–2 libraries'],
      ['8. Error Handling & Edge Cases', 'Unanswerable queries, conflicts, malformed input, and overfitting controls'],
      ['9. Security & Privacy Design', 'Public-only corpus, prompt-injection isolation, read-only & anonymization'],
    ],
    injectFigureAfterHeading: [
      {
        headingContains: '1. System Architecture',
        imgPath: path.join(ROOT, 'admissions_qa_system_workflow.png'),
        widthPx: 624,
        heightPx: 351,
        caption: 'Figure 1: NUTECH Admissions QA — Implemented Prototype v1 workflow vs. Planned Phase 1–2 extensions (source of truth: run_eval.py, make_report.py, eval/questions.json).',
      },
      {
        headingContains: 'Benchmark & Output Artifacts',
        imgPath: path.join(ROOT, 'out', 'fig_overall.png'),
        widthPx: 615,
        heightPx: 228,
        caption: 'Figure 2: Pilot retrieval evaluation summary (out/fig_overall.png) — 5/20 naive baseline vs. 18/20 Prototype v1 (retrieval-only proxy, no LLM; tuned in-sample).',
      },
    ],
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
