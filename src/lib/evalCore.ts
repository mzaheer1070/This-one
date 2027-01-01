import { compareDocuments, factsForQuestion, type ComparedFact } from './conflicts.js';

export interface Chunk {
  chunk_id: number;
  doc: string;
  meta: string;
  section?: string;
  page?: number;
  text: string;
}

export interface EvalQuestion {
  id: string;
  category: string;
  language: string;
  question: string;
  reference_answer: string;
  gold_docs: string[];
  required: string[][];
  unanswerable: boolean;
  conflict: boolean;
}

export interface EvalRow {
  id: string;
  category: string;
  language: string;
  question: string;
  reference_answer: string;
  conflict: boolean;
  unanswerable: boolean;
  top1_doc: string;
  top1_meta: string;
  top1_score: number;
  top1_cov: number;
  top1_text: string;
  supported_at_1: boolean | null;
  supported_at_3: boolean | null;
  citation_at_1: boolean | null;
  abstained: boolean;
  correct: boolean;
  behaviour: string;
  naive_failure_mode?: string;
}

export interface EvalSummary {
  n: number;
  supported_at_1: number;
  supported_at_3: number;
  citation_at_1: number;
  answerable_total: number;
  answerable_non_ru: number;
  answerable_non_ru_supported_at_1: number;
  answerable_non_ru_supported_at_3: number;
  roman_urdu_n: number;
  roman_urdu_supported_at_1: number;
  roman_urdu_supported_at_3: number;
  unanswerable_n: number;
  unanswerable_correct_refusals: number;
  overall_correct: number;
}

export interface CategoryStats {
  n: number;
  naive1: number;
  naive3: number;
  proto1: number;
  proto3: number;
}

export interface EvalResult {
  meta: {
    corpus_docs: string[];
    naive_chunks: number;
    clean_chunks: number;
    threshold_coverage: number;
    recency_weight: number;
    note: string;
    answerable_coverage_minmax: [number, number];
    unanswerable_coverage: number[];
    integrity_verified: boolean;
  };
  naive_summary: EvalSummary;
  proto_summary: EvalSummary;
  categories: Record<string, CategoryStats>;
  naive_rows: EvalRow[];
  proto_rows: EvalRow[];
}

export interface QueryHit {
  rank: number;
  doc: string;
  meta: string;
  section?: string;
  page?: number;
  score: number;
  raw_score: number;
  weight_applied: number;
  coverage: number;
  text: string;
}

export interface LiveQuerySystemResult {
  query_tokens: string[];
  top_k: QueryHit[];
  abstained: boolean;
  abstention_reason: string | null;
  top1_coverage: number;
  answer_type_ok: boolean;
  threshold: number | null;
  recency_weight: number | null;
}

export interface LiveQueryResult {
  question: string;
  naive: LiveQuerySystemResult;
  proto: LiveQuerySystemResult;
  /** Facts this question asks about that two or more documents state, conflicts first. Empty when refused. */
  compared_facts: ComparedFact[];
}

export interface ConflictRecord {
  item: string;
  category: 'fee' | 'documents' | 'eligibility';
  admissions_fall_2027: string;
  fee_structure_2025: string;
  prospectus_2026: string;
  keywords: string[];
  note: string;
}

export const NAIVE_FAILURE_MODE: Record<string, string> = {
  F1: 'Boilerplate chunk; fee table split across a chunk boundary',
  F2: 'Section/navigation chunk; fee table not retrieved',
  F3: 'Stale 2025 / PG fee table returned; multi-row sum missing',
  D1: 'Generic prospectus admissions page; NUET-1 schedule row missed',
  D2: 'Generic prospectus page; date only in top-3',
  D3: 'Prospectus rules page; merit-list date missed',
  E1: 'Exam page returned; eligibility row only in top-3',
  M1: 'Boilerplate chunk; merit weightage table missed',
  M2: 'Formula only in top-3; no calculation step',
  S1: 'Scholarships page without criteria; scholarship rule missed',
  DOC1: 'Merit chunk returned; documents list missed; conflict invisible',
  R1: 'Wrong refund row (30/31 day row) returned',
  U1: 'No abstention: answers from a hostel facilities page that has no fee',
  U2: 'No abstention: returns an unrelated activities page',
  RU2: 'Wrong document (refund page) and stale fee; no Roman-Urdu handling',
};

export const CAT_ORDER = [
  'fee_table',
  'date',
  'eligibility',
  'merit',
  'scholarship',
  'documents',
  'refund',
  'programme',
  'roman_urdu',
];

export const CAT_LABEL: Record<string, string> = {
  fee_table: 'Fee / table',
  date: 'Dates',
  eligibility: 'Eligibility',
  merit: 'Merit',
  scholarship: 'Scholarship',
  documents: 'Documents',
  refund: 'Refund',
  programme: 'Programme',
  roman_urdu: 'Roman Urdu',
  unanswerable: 'Unanswerable',
};

export const DOCUMENT_CONFLICTS: ConflictRecord[] = [
  {
    item: 'Application processing fee',
    category: 'fee',
    admissions_fall_2027: 'PKR 5,000',
    fee_structure_2025: 'PKR 3,000 (USD 120)',
    prospectus_2026: 'PKR 3,000 (USD 120)',
    keywords: ['application', 'processing', 'registration', 'fee', 'fees', 'cost', '5,000', '3,000'],
    note: 'Fall 2027 admissions page lists PKR 5,000 vs PKR 3,000 in 2025 fee page and Prospectus 2026 (PDF p.67).',
  },
  {
    item: 'Admission fee (one-time)',
    category: 'fee',
    admissions_fall_2027: 'PKR 35,000',
    fee_structure_2025: 'PKR 30,000 (USD 1,100)',
    prospectus_2026: 'PKR 30,000 (USD 1,100)',
    keywords: ['admission', 'fee', 'fees', 'kitni', '35,000', '30,000'],
    note: 'One-time non-refundable admission fee differs by PKR 5,000 across live NUTECH sources.',
  },
  {
    item: 'Security deposit (refundable)',
    category: 'fee',
    admissions_fall_2027: 'PKR 20,000',
    fee_structure_2025: 'PKR 10,000 (USD 500)',
    prospectus_2026: 'PKR 25,000 (USD 1,250)',
    keywords: ['security', 'deposit', 'refundable', 'refund', '20,000', '10,000', '25,000'],
    note: 'Three different values appear across the three official NUTECH documents.',
  },
  {
    item: 'Misc. charges',
    category: 'fee',
    admissions_fall_2027: 'PKR 7,500',
    fee_structure_2025: 'PKR 7,500 (USD 300)',
    prospectus_2026: 'PKR 7,500 (USD 300)',
    keywords: ['misc', 'miscellaneous', 'charges', '7,500'],
    note: 'Consistent across all three sources in PKR.',
  },
  {
    item: 'Semester fee, other UG',
    category: 'fee',
    admissions_fall_2027: 'PKR 160,000',
    fee_structure_2025: 'PKR 148,600 (USD 3,250)',
    prospectus_2026: 'PKR 148,600 (USD 3,250)',
    keywords: ['semester', 'tuition', 'fee', 'fees', 'bs', 'cs', 'ai', 'cy', 'se', '160,000', '148,600'],
    note: 'Fall 2027 admissions page lists PKR 160,000 vs PKR 148,600 in older fee page and Prospectus 2026.',
  },
  {
    item: 'Attested photocopies required',
    category: 'documents',
    admissions_fall_2027: 'Three attested photocopies (Admission, Registrar, Exam Office)',
    fee_structure_2025: 'Not listed',
    prospectus_2026: 'Four attested photocopies of each document (PDF p.63)',
    keywords: ['document', 'documents', 'attested', 'photocopy', 'photocopies', 'copies'],
    note: 'Fall 2027 admissions page specifies three sets; Prospectus 2026 specifies four sets.',
  },
  {
    item: 'Engineering minimum SSC / HSSC marks',
    category: 'eligibility',
    admissions_fall_2027: 'SSC 50% + HSSC 60%',
    fee_structure_2025: 'Not listed',
    prospectus_2026: 'SSC 60% + HSSC 60% (PDF p.62 & p.64)',
    keywords: ['engineering', 'eligibility', 'eligible', 'marks', 'ssc', 'hssc', 'matric', 'fsc', '50%', '60%'],
    note: 'Web page lists 50% SSC for engineering; Prospectus 2026 lists 60% SSC minimum for UG programs (50% for technology).',
  },
];

// ---------------------------------------------------------------------------
// Tokenisation and BM25 (ported directly from run_eval.py)
// ---------------------------------------------------------------------------
const TOKEN_RE = /[a-z0-9]+(?:[,.][0-9]+)*%?/g;

export function tokenize(text: string): string[] {
  return text.toLowerCase().match(TOKEN_RE) ?? [];
}

class BM25 {
  docs: string[][];
  k1: number;
  b: number;
  n: number;
  avgdl: number;
  df: Map<string, number>;
  tf: Map<string, number>[];

  constructor(docs: string[][], k1 = 1.5, b = 0.75) {
    this.docs = docs;
    this.k1 = k1;
    this.b = b;
    this.n = docs.length;
    this.avgdl = docs.reduce((acc, d) => acc + d.length, 0) / Math.max(1, this.n);
    this.df = new Map();
    this.tf = [];

    for (const d of docs) {
      const c = new Map<string, number>();
      for (const term of d) {
        c.set(term, (c.get(term) ?? 0) + 1);
      }
      this.tf.push(c);
      for (const term of c.keys()) {
        this.df.set(term, (this.df.get(term) ?? 0) + 1);
      }
    }
  }

  idf(term: string): number {
    const df = this.df.get(term) ?? 0;
    return Math.log(1 + (this.n - df + 0.5) / (df + 0.5));
  }

  score(query: string[], i: number): number {
    let s = 0;
    const dl = this.docs[i].length;
    const counts = this.tf[i];
    for (const term of query) {
      const f = counts.get(term) ?? 0;
      if (!f) continue;
      const denom = f + this.k1 * (1 - this.b + (this.b * dl) / this.avgdl);
      s += (this.idf(term) * f * (this.k1 + 1)) / denom;
    }
    return s;
  }

  rank(query: string[], k = 5, weights?: number[]): Array<{ score: number; raw: number; weight: number; index: number }> {
    const scored: Array<{ score: number; raw: number; weight: number; index: number }> = [];
    for (let i = 0; i < this.n; i++) {
      const raw = this.score(query, i);
      const weight = weights ? weights[i] : 1;
      scored.push({ score: raw * weight, raw, weight, index: i });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, k);
  }
}

// ---------------------------------------------------------------------------
// Corpus helpers & chunking
// ---------------------------------------------------------------------------
export const CORPUS_DOC_NAMES = [
  "admissions_undergraduate",
  "fee_refund_policy",
  "fee_structure",
  "program_bs_ai",
  "program_bs_cs",
  "program_bs_cy",
  "prospectus_2026",
  "scholarships",
  "ug_merit_list",
] as const;

export const CONFLICTS_META = {
  date_audited: "30 Dec 2026",
  note: "Found by hand on the audit date. The app now detects conflicts by itself (src/lib/conflicts.ts); this list is kept as the reference for npm run check:conflicts.",
  conflicts: DOCUMENT_CONFLICTS,
  extra_notes: [
    "Attested photocopies: Fall 2027 admissions page says three (Admission, Registrar, Exam Office); Prospectus 2026 (PDF p.63) says four of each document.",
    "Eligibility: web admissions page lists Engineering SSC 50% + HSSC 60%; Prospectus 2026 (PDF p.62) shows 60% + 60% for engineering and (PDF p.64) says less than 60% in SSC is ineligible for any UG programme (50% for technology).",
  ],
};

function collapse(text: string): string {
  return text
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, ' ')
    .replace(/\s*\|\s*/g, ' | ')
    .replace(/(\s*\|\s*)+/g, ' | ')
    .trim();
}

function naiveChunks(docs: Record<string, string>, size = 600, overlap = 100): Chunk[] {
  const chunks: Chunk[] = [];
  const step = size - overlap;
  for (const [doc, raw] of Object.entries(docs)) {
    const text = collapse(raw);
    const maxLen = Math.max(1, text.length);
    for (let start = 0; start < maxLen; start += step) {
      const piece = text.slice(start, start + size);
      if (piece.trim().length < 30) continue;
      chunks.push({
        chunk_id: chunks.length,
        doc,
        meta: `${doc} flat-${size}`,
        text: piece,
      });
    }
  }
  return chunks;
}

const HEAD_ORDER_ADM = [
  'UG Programs',
  'Admission Schedule',
  'Eligibility Criteria',
  'Merit Criteria',
  'Required Documents',
  'Fee Structure',
  'NUTECH Talent Scholarship',
  'UG Fee Refund Policy',
];

function sectionChunks(docs: Record<string, string>): Chunk[] {
  const chunks: Chunk[] = [];

  // --- admissions page (Fall 2027) : section-aware chunks -----------------
  {
    const t = docs.admissions_undergraduate ?? '';
    const sd = t.indexOf('scroll down');
    const ot = sd >= 0 ? t.indexOf('Our Team', sd) : -1;
    const body = sd >= 0 ? t.slice(sd, ot >= 0 ? ot : undefined) : t;
    const pos = HEAD_ORDER_ADM.map((h) => {
      const idx = body.indexOf(h);
      return idx >= 0 ? idx : body.length;
    });
    for (let i = 0; i < HEAD_ORDER_ADM.length; i++) {
      const h = HEAD_ORDER_ADM[i];
      const start = pos[i];
      const end = i + 1 < pos.length ? pos[i + 1] : body.length;
      if (start < 0 || start >= body.length) continue;
      const text = collapse(body.slice(start, end));
      if (text.length < 40) continue;
      chunks.push({
        chunk_id: chunks.length,
        doc: 'admissions_undergraduate',
        meta: `NUTECH admissions page (Fall 2027) - ${h}`,
        section: h,
        text: `NUTECH Admissions (Fall 2027) - ${text}`,
      });
    }
  }

  // --- fee-structure page (UG/PG/Diploma 2025) : one chunk per table ------
  {
    const t = docs.fee_structure ?? '';
    const sl = t.indexOf('STUDENT LIFE');
    const s = t.indexOf('UG Fee Structure 2025', sl >= 0 ? sl : 0);
    const e = s >= 0 ? t.indexOf('Quick Links', s) : -1;
    const body = s >= 0 ? t.slice(s, e >= 0 ? e : undefined) : '';
    const heads = ['UG Fee Structure 2025', 'PG Fee Structure 2025', 'Diploma Fee Structure 2025'];
    const pos = heads.map((h) => body.indexOf(h));
    for (let i = 0; i < heads.length; i++) {
      const start = pos[i];
      const end = i + 1 < pos.length && pos[i + 1] >= 0 ? pos[i + 1] : body.length;
      if (start < 0) continue;
      const text = collapse(body.slice(start, end));
      if (text) {
        chunks.push({
          chunk_id: chunks.length,
          doc: 'fee_structure',
          meta: `NUTECH Fee Structure page - ${heads[i]}`,
          section: heads[i],
          text: `NUTECH Fee Structure page - ${heads[i]}: ${text}`,
        });
      }
    }
  }

  // --- fee refund policy page ---------------------------------------------
  {
    const t = docs.fee_refund_policy ?? '';
    const sl = t.indexOf('STUDENT LIFE');
    const s = t.indexOf('Fee Refund Policy', sl >= 0 ? sl : 0);
    const e = s >= 0 ? t.indexOf('Quick Links', s) : -1;
    const slice = s >= 0 ? t.slice(s, e >= 0 ? e : undefined) : t;
    chunks.push({
      chunk_id: chunks.length,
      doc: 'fee_refund_policy',
      meta: 'NUTECH Fee Refund Policy page',
      section: 'refund',
      text: `NUTECH Fee Refund Policy page: ${collapse(slice)}`,
    });
  }

  // --- scholarships page --------------------------------------------------
  {
    const t = docs.scholarships ?? '';
    const sl = t.indexOf('STUDENT LIFE');
    const s = t.indexOf('Scholarships', sl >= 0 ? sl : 0);
    const e = s >= 0 ? t.indexOf('Quick Links', s) : -1;
    const slice = s >= 0 ? t.slice(s, e >= 0 ? e : undefined) : t;
    chunks.push({
      chunk_id: chunks.length,
      doc: 'scholarships',
      meta: 'NUTECH Scholarships page',
      section: 'scholarships',
      text: `NUTECH Scholarships page: ${collapse(slice)}`,
    });
  }

  // --- programme pages ----------------------------------------------------
  for (const doc of ['program_bs_cs', 'program_bs_ai', 'program_bs_cy']) {
    const t = docs[doc] ?? '';
    const s = t.indexOf('STUDENT LIFE');
    const e = s >= 0 ? t.indexOf('Quick Links', s) : -1;
    const slice = s >= 0 ? t.slice(s, e >= 0 ? e : undefined) : t;
    chunks.push({
      chunk_id: chunks.length,
      doc,
      meta: `NUTECH programme page - ${doc}`,
      section: 'programme',
      text: `NUTECH programme page - ${doc}: ${collapse(slice)}`,
    });
  }

  // --- prospectus 2026 : one chunk per PDF page ---------------------------
  {
    const t = docs.prospectus_2026 ?? '';
    const pageRe = /===== PAGE (\d+) =====\r?\n([\s\S]*?)(?=\r?\n===== PAGE \d+ =====|$)/g;
    let m: RegExpExecArray | null;
    while ((m = pageRe.exec(t)) !== null) {
      const page = Number.parseInt(m[1], 10);
      const text = collapse(m[2]);
      if (text.length < 40) continue;
      chunks.push({
        chunk_id: chunks.length,
        doc: 'prospectus_2026',
        page,
        meta: `Prospectus 2026, PDF page ${page}`,
        section: 'prospectus',
        text: `Prospectus 2026 (PDF page ${page}): ${text}`,
      });
    }
  }

  return chunks;
}

function rowChunk(doc: string, meta: string, section: string, text: string): Omit<Chunk, 'chunk_id'> {
  return { doc, meta, section, text };
}

function tableRowChunks(docs: Record<string, string>): { rows: Omit<Chunk, 'chunk_id'>[]; integrityOk: boolean } {
  const rows: Omit<Chunk, 'chunk_id'>[] = [];
  const A = 'NUTECH Admissions (Fall 2027)';
  const md = 'NUTECH admissions page (Fall 2027)';

  for (const text of [
    `${A} - Admission Schedule NUET-1: online registration 25 Sep 2026 - 29 Dec 2026; test date 03 Jan 2027 (Sun); centre NUTECH, Islamabad.`,
    `${A} - Admission Schedule NUET-2: online registration 04 Jan 2027 - 16 Mar 2027; test date 21 Mar 2027 (Sun); centre NUTECH, Islamabad.`,
    `${A} - Admission Schedule NUET-3: online registration 22 Mar 2027 - 18 May 2027; test date 23 May 2027 (Sun); centres Islmd, Lhr, Psw.`,
    `${A} - Admission Schedule NUET-4: online registration 24 May 2027 - 10 July 2027; test date 16 July 2027 - 21 July 2027 (final date will be announced later); centres Islmd, Lhr, Psw, Kci, Mtn, Gilgit.`,
    `${A} - Admission Schedule: display of 1st Merit List / Lists is in the 2nd Week of Aug; orientation/commencement of session (NUSIT) 1st Week of Sep; orientation/commencement of session (NUSET) 1st Week of Sep.`,
    `${A} - Eligibility Criteria (Engineering programs: BS Civil Engineering (BS CE), BS Mechanical Engineering (BS ME), BS Electrical Engineering (BS EE), BS Computer Engineering (BS CEN)): SSC/O Level 50% Marks; HSSC/A Level 60% Marks; qualification FSc Pre-Engineering/Pre-Medical with Additional Math or Condensed Mathematics/ICS or equivalent with a combination of Math, Physics & Computer Science/DAE (relevant discipline); NUTECH Entry Test mandatory.`,
    `${A} - Eligibility Criteria (Computing programs: BS Computer Science (BS CS), BS Software Engineering (BS SE), BS Artificial Intelligence (BS AI), BS Cyber Security (BS CY), BS Data Science (BS DS), BS Information Technology (BS IT)): SSC/O Level 50% Marks; HSSC/A Level 50% Marks; qualification FSc Pre-Engineering/Pre-Medical/ICS with any combination of Math/HSSC level of Mathematics with a combination of any other subjects/DAE (All Disciplines); NUTECH Entry Test mandatory.`,
    `${A} - Eligibility Criteria (BET Civil): SSC/O Level 50% Marks; HSSC/A Level 50% Marks; qualification FSc Pre-Engineering/Pre-Medical/ICS/DAE (Civil); NUTECH Entry Test mandatory.`,
    `${A} - Merit Criteria: SSC/O Level/Equivalent 10%; HSSC/A Level/DAE (Complete)/Equivalent 20%; NUTECH Entry Test / SAT Subject Score for International Students 70%.`,
    `${A} - Required Documents: after admission confirmation deposit documents in original along with three attested photocopies, one each with the Admission Office, Registrar Office and Exam Office.`,
    `${A} - Fee Structure: Application Processing Fee (at the time of Registration & Non Refundable): PKR 5,000.`,
    `${A} - Fee Structure: Admission Fee (one-time & Non Refundable): PKR 35,000.`,
    `${A} - Fee Structure: Security Deposit (one-time & Refundable): PKR 20,000.`,
    `${A} - Fee Structure: Misc. Charges: PKR 7,500.`,
    `${A} - Fee Structure: Semester Fee for BET(Civil) only (per Semester): PKR 92,500.`,
    `${A} - Fee Structure: Semester Fee for other UG programs (per Semester): PKR 160,000.`,
    `${A} - NUTECH Talent Scholarship at the Time of Admission: students securing First Position in HSSC from respective boards with at least 75% marks in the NUTECH Entry Test get a 100% fee waiver of tuition fee only in the first semester for all UG Programs; Cambridge students with A* - 07 & A - 04 or above on equivalence certificate also qualify.`,
  ]) {
    rows.push(rowChunk('admissions_undergraduate', md, 'row', text));
  }

  for (const text of [
    'NUTECH Fee Structure page (UG Fee Structure 2025) - Application Processing Fee (at the time of Registration & Non Refundable): PKR 3,000 (USD 120).',
    'NUTECH Fee Structure page (UG Fee Structure 2025) - Admission Fee (one-time & Non-Refundable): PKR 30,000 (USD 1100).',
    'NUTECH Fee Structure page (UG Fee Structure 2025) - Security Deposit (one-time & Refundable): PKR 10,000 (USD 500).',
    'NUTECH Fee Structure page (UG Fee Structure 2025) - Misc. Charges: PKR 7,500 (USD 300).',
    'NUTECH Fee Structure page (UG Fee Structure 2025) - Semester Fee for BET(Civil) only (per Semester): PKR 92,500 (USD 3000).',
    'NUTECH Fee Structure page (UG Fee Structure 2025) - Semester Fee for other UG programs (per Semester): PKR 148,600 (USD 3250).',
  ]) {
    rows.push(rowChunk('fee_structure', 'NUTECH Fee Structure page (UG Fee Structure 2025)', 'row', text));
  }

  const P = 'Prospectus 2026 Fee Structure (PDF page 67)';
  for (const text of [
    'Prospectus 2026 Fee Structure (PDF page 67) - Application Processing Fee (at the time of Registration & Non-Refundable): PKR 3,000 (USD 120).',
    'Prospectus 2026 Fee Structure (PDF page 67) - Admission Fee (one-time & Non-Refundable): PKR 30,000 (USD 1100).',
    'Prospectus 2026 Fee Structure (PDF page 67) - Security Deposit (one-time & Refundable): PKR 25,000 (USD 1250).',
    'Prospectus 2026 Fee Structure (PDF page 67) - Misc. Charges: PKR 7,500 (USD 300).',
    'Prospectus 2026 Fee Structure (PDF page 67) - Semester Fee for BET(Civil) only (per Semester): PKR 92,500 (USD 3000).',
    'Prospectus 2026 Fee Structure (PDF page 67) - Semester Fee for other UG programs (per Semester): PKR 148,600 (USD 3250).',
    'Prospectus 2026 Fee Refund Policy (PDF page 67) - Upto 10th Day from Start of Semester: 100% fee refund less registration and admission processing fee.',
    'Prospectus 2026 Fee Refund Policy (PDF page 67) - Upto 15th Day from Start of Semester: 80% fee refund less registration and admission processing fee.',
    'Prospectus 2026 Fee Refund Policy (PDF page 67) - Upto 20th Day from Start of Semester: 60% fee refund less registration and admission processing fee.',
    'Prospectus 2026 Fee Refund Policy (PDF page 67) - Upto 30th Day from Start of Semester: 50% fee refund less admission processing fee and registration fee.',
    'Prospectus 2026 Fee Refund Policy (PDF page 67) - 31st day onward from Start of Semester: no refund of any kind of fee will be made less security deposit.',
  ]) {
    rows.push(rowChunk('prospectus_2026', P, 'row', text));
  }

  for (const text of [
    'NUTECH Fee Refund Policy page - Upto 10th Day from Start of Semester: 100% fee refund less registration and admission processing fee.',
    'NUTECH Fee Refund Policy page - Upto 15th Day from Start of Semester: 80% fee refund less registration and admission processing fee.',
    'NUTECH Fee Refund Policy page - Upto 20th Day from Start of Semester: 60% fee refund less registration and admission processing fee.',
    'NUTECH Fee Refund Policy page - Upto 30th Day from Start of Semester: 50% fee refund less admission processing fee and registration fee.',
    'NUTECH Fee Refund Policy page - 31st day onward from Start of Semester: no refund of any kind of fee will be made less security deposit.',
  ]) {
    rows.push(rowChunk('fee_refund_policy', 'NUTECH Fee Refund Policy page', 'row', text));
  }

  rows.push(
    rowChunk(
      'admissions_undergraduate',
      'NUTECH admissions page (Fall 2027) - UG Programs',
      'row',
      'NUTECH Admissions (Fall 2027) - UG Programs offered: BS Computer Science, BS Software Engineering, ' +
        'BS Artificial Intelligence, BS Information Technology, BS Cyber Security, BS Civil Engineering, ' +
        'BS Mechanical Engineering, BS Electrical Engineering, BS Computer Engineering, BET Civil, BS Data Science, ' +
        'BS Industrial & Manufacturing Engineering, BS Climate Change & Enviromental Informatics, Bachelors of Business Administration.',
    ),
  );

  // Integrity check: every numeric token in a row must exist in its source document
  const normNums = (s: string) => s.replace(/(\d)\s+%/g, '$1%');
  let integrityOk = true;
  for (const r of rows) {
    const src = normNums(docs[r.doc] ?? '');
    const nums = normNums(r.text).match(/[0-9][0-9,.]*%?/g) ?? [];
    for (const rawNum of nums) {
      const num = rawNum.replace(/[.,]+$/, '');
      if (!src.includes(num)) {
        integrityOk = false;
        console.warn(`Integrity check warning: number '${num}' not found in ${r.doc} for row: ${r.text.slice(0, 90)}`);
      }
    }
  }

  return { rows, integrityOk };
}

// ---------------------------------------------------------------------------
// Query normalisation / expansion
// ---------------------------------------------------------------------------
const STOP = new Set([
  'what', 'is', 'are', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'to', 'and', 'or', 'under',
  'at', 'by', 'with', 'from', 'does', 'do', 'how', 'where', 'which', 'who', 'whom', 'will',
  'be', 'can', 'could', 'should', 'many', 'much', 'minimum', 'required', 'require', 'i', 'my',
  'me', 'we', 'our', 'you', 'your', 'it', 'its', 'this', 'that', 'these', 'those', 'about',
  'after', 'along', 'there', 'their', 'if', 'has', 'have', 'was', 'were', 'aa', 'ki', 'ka',
  'ke', 'liye', 'hai', 'hain', 'ho', 'kitne', 'kitni', 'kitna', 'chahiye', 'chahye', 'kya',
  'kab', 'kahan', 'kaise', 'mein', 'se', 'ko', 'aur', 'ya', 'kar', 'sakte', 'sakta', 'wala',
  'wali', 'walay', 'kaun', 'konsa', 'konsi', 'batao', 'please', 'nutech',
]);

const EXPAND: Record<string, string[]> = {
  fee: ['fee', 'fees', 'charges', 'semester'],
  fees: ['fee', 'fees', 'charges', 'semester'],
  merit: ['merit', 'criteria', 'weightage'],
  eligibility: ['eligibility', 'criteria', 'marks'],
  eligible: ['eligibility', 'criteria', 'marks'],
  chahiye: ['eligibility', 'criteria', 'marks'],
  chahye: ['eligibility', 'criteria', 'marks'],
  kitne: ['marks', 'eligibility'],
  when: ['date', 'schedule'],
  date: ['date', 'schedule'],
  deadline: ['deadline', 'date', 'schedule'],
  register: ['registration', 'schedule'],
  registration: ['registration', 'schedule'],
  documents: ['documents', 'attested', 'photocopies'],
  document: ['documents', 'attested', 'photocopies'],
  photocopies: ['photocopies', 'attested'],
  scholarship: ['scholarship', 'talent', 'waiver'],
  hostel: ['hostel', 'accommodation'],
  bus: ['bus', 'transport'],
  admission: ['admission', 'admissions'],
  kitni: ['fee', 'fees', 'charges'],
  apply: ['eligibility', 'criteria'],
};

export function expandQuery(q: string, useExpansion = true): string[] {
  const out: string[] = [];
  const tokens = tokenize(q);
  // "Merit list" asks about the published list, not the merit formula.
  const asksMeritList = tokens.some((t, i) => t === 'merit' && /^lists?$/.test(tokens[i + 1] ?? ''));
  for (const t of tokens) {
    if (t === 'merit' && asksMeritList) {
      out.push(t);
      continue;
    }
    if (useExpansion && Object.prototype.hasOwnProperty.call(EXPAND, t)) {
      out.push(...EXPAND[t]);
      continue;
    }
    if (STOP.has(t)) continue;
    out.push(t);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Evaluation helpers
// ---------------------------------------------------------------------------
function normPct(s: string): string {
  return collapse(s).toLowerCase().replace(/(\d)\s+%/g, '$1%');
}

function containsAll(text: string, groups: string[][]): boolean {
  const low = normPct(text);
  return groups.every((group) => group.some((term) => low.includes(normPct(term))));
}

function coverage(queryTerms: string[], text: string, bm25: BM25): number {
  const unique = Array.from(new Set(queryTerms));
  if (unique.length === 0) return 0;
  const toks = new Set(tokenize(text));
  let num = 0;
  let den = 0;
  for (const t of unique) {
    const idf = bm25.idf(t);
    den += idf;
    if (toks.has(t)) num += idf;
  }
  return den ? num / den : 0;
}

const AMOUNT_QUERY = new Set(['fee', 'fees', 'cost', 'charges', 'kitni', 'kitna', 'pkr', 'rupees']);
const AMOUNT_RE = /pkr|usd|\brs\b|\$|%|\d{1,3}(?:,\d{3})+/;
const DATE_QUERY = new Set(['when', 'date', 'deadline', 'kab', 'schedule']);
const DATE_RE = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b|week of|20\d\d/;

function answerTypeSupported(question: string, topText: string): boolean {
  const qt = tokenize(question);
  const low = topText.toLowerCase();
  if (qt.some((t) => AMOUNT_QUERY.has(t)) && !AMOUNT_RE.test(low)) return false;
  if (qt.some((t) => DATE_QUERY.has(t)) && !DATE_RE.test(low)) return false;
  return true;
}

function summarise(rows: EvalRow[]): EvalSummary {
  const ans = rows.filter((r) => !r.unanswerable);
  const nonRu = ans.filter((r) => r.category !== 'roman_urdu');
  const ru = rows.filter((r) => r.category === 'roman_urdu');
  const un = rows.filter((r) => r.unanswerable);
  return {
    n: rows.length,
    supported_at_1: ans.filter((r) => r.supported_at_1).length,
    supported_at_3: ans.filter((r) => r.supported_at_3).length,
    citation_at_1: ans.filter((r) => r.citation_at_1).length,
    answerable_total: ans.length,
    answerable_non_ru: nonRu.length,
    answerable_non_ru_supported_at_1: nonRu.filter((r) => r.supported_at_1).length,
    answerable_non_ru_supported_at_3: nonRu.filter((r) => r.supported_at_3).length,
    roman_urdu_n: ru.length,
    roman_urdu_supported_at_1: ru.filter((r) => r.supported_at_1).length,
    roman_urdu_supported_at_3: ru.filter((r) => r.supported_at_3).length,
    unanswerable_n: un.length,
    unanswerable_correct_refusals: un.filter((r) => r.correct).length,
    overall_correct: rows.filter((r) => r.correct).length,
  };
}

// ---------------------------------------------------------------------------
// Pure in-memory engine builder (safe for both Node.js and browsers)
// ---------------------------------------------------------------------------
export interface EngineState {
  docs: Record<string, string>;
  questions: EvalQuestion[];
  naiveChunks: Chunk[];
  naiveBm25: BM25;
  cleanChunks: Chunk[];
  cleanBm25: BM25;
  integrityOk: boolean;
  comparedFacts: ComparedFact[];
}

export function createEngineState(docs: Record<string, string>, questions: EvalQuestion[]): EngineState {
  const nChunks = naiveChunks(docs);
  const nBm25 = new BM25(nChunks.map((c) => tokenize(c.text)));

  const secChunks = sectionChunks(docs);
  const { rows, integrityOk } = tableRowChunks(docs);
  const cChunks: Chunk[] = [...secChunks, ...rows].map((c, idx) => ({ ...c, chunk_id: idx }));
  const cBm25 = new BM25(cChunks.map((c) => tokenize(c.text)));

  return {
    docs,
    questions,
    naiveChunks: nChunks,
    naiveBm25: nBm25,
    cleanChunks: cChunks,
    cleanBm25: cBm25,
    integrityOk,
    comparedFacts: compareDocuments(docs),
  };
}

function round(val: number, digits: number): number {
  const f = 10 ** digits;
  return Math.round(val * f) / f;
}

function evaluateSet(
  chunks: Chunk[],
  questions: EvalQuestion[],
  bm25: BM25,
  opts: { useExpansion: boolean; threshold: number | null; weights?: number[]; topk?: number; isNaive?: boolean },
): EvalRow[] {
  const topk = opts.topk ?? 3;
  return questions.map((q) => {
    const qtoks = expandQuery(q.question, opts.useExpansion);
    const ranked = bm25.rank(qtoks, topk, opts.weights);
    const top1 = chunks[ranked[0].index];
    const top1Score = ranked[0].score;
    const topTexts = ranked.map((r) => chunks[r.index].text);
    const cov = coverage(qtoks, top1.text, bm25);
    const abstained =
      opts.threshold !== null && (cov < opts.threshold || !answerTypeSupported(q.question, top1.text));

    let supported1: boolean | null = null;
    let supported3: boolean | null = null;
    let citation: boolean | null = null;
    let correct = false;
    let behaviour = '';

    if (q.unanswerable) {
      correct = abstained;
      behaviour = abstained ? 'refused' : 'answered (false answer)';
    } else {
      supported1 = containsAll(top1.text, q.required);
      supported3 = containsAll(topTexts.join(' '), q.required);
      citation = q.gold_docs.includes(top1.doc);
      correct = supported1 && !abstained;
      behaviour = abstained ? 'refused' : 'answered';
    }

    const naiveFailureMode = opts.isNaive
      ? q.unanswerable
        ? 'No abstention: false answer'
        : supported1
          ? '-'
          : NAIVE_FAILURE_MODE[q.id] ?? 'Missed'
      : undefined;

    return {
      id: q.id,
      category: q.category,
      language: q.language,
      question: q.question,
      reference_answer: q.reference_answer,
      conflict: q.conflict,
      unanswerable: q.unanswerable,
      top1_doc: top1.doc,
      top1_meta: top1.meta,
      top1_score: round(top1Score, 2),
      top1_cov: round(cov, 3),
      top1_text: top1.text.slice(0, 300),
      supported_at_1: supported1,
      supported_at_3: supported3,
      citation_at_1: citation,
      abstained,
      correct,
      behaviour,
      naive_failure_mode: naiveFailureMode,
    };
  });
}

export function runEvaluationWithState(state: EngineState, threshold = 0.35, recencyWeight = 1.2): EvalResult {
  const naiveRows = evaluateSet(state.naiveChunks, state.questions, state.naiveBm25, {
    useExpansion: false,
    threshold: null,
    isNaive: true,
  });
  const naiveSum = summarise(naiveRows);

  const weights = state.cleanChunks.map((c) => (c.doc === 'admissions_undergraduate' ? recencyWeight : 1.0));
  const protoRaw = evaluateSet(state.cleanChunks, state.questions, state.cleanBm25, {
    useExpansion: true,
    threshold: null,
    weights,
  });
  const covAns = protoRaw.filter((r) => !r.unanswerable).map((r) => r.top1_cov);
  const covUn = protoRaw.filter((r) => r.unanswerable).map((r) => r.top1_cov);

  const protoRows = evaluateSet(state.cleanChunks, state.questions, state.cleanBm25, {
    useExpansion: true,
    threshold,
    weights,
  });
  const protoSum = summarise(protoRows);

  const categories: Record<string, CategoryStats> = {};
  for (const cat of CAT_ORDER) {
    categories[cat] = { n: 0, naive1: 0, naive3: 0, proto1: 0, proto3: 0 };
  }
  for (let i = 0; i < naiveRows.length; i++) {
    const nr = naiveRows[i];
    const pr = protoRows[i];
    if (nr.unanswerable) continue;
    if (!categories[nr.category]) {
      categories[nr.category] = { n: 0, naive1: 0, naive3: 0, proto1: 0, proto3: 0 };
    }
    const c = categories[nr.category];
    c.n += 1;
    c.naive1 += nr.supported_at_1 ? 1 : 0;
    c.naive3 += nr.supported_at_3 ? 1 : 0;
    c.proto1 += pr.supported_at_1 ? 1 : 0;
    c.proto3 += pr.supported_at_3 ? 1 : 0;
  }

  return {
    meta: {
      corpus_docs: Object.keys(state.docs).sort(),
      naive_chunks: state.naiveChunks.length,
      clean_chunks: state.cleanChunks.length,
      threshold_coverage: threshold,
      recency_weight: recencyWeight,
      note: 'Retrieval-only evaluation, no LLM generation. Preliminary, hand-built 20-question test set tuned in-sample.',
      answerable_coverage_minmax: [Math.min(...covAns), Math.max(...covAns)],
      unanswerable_coverage: covUn,
      integrity_verified: state.integrityOk,
    },
    naive_summary: naiveSum,
    proto_summary: protoSum,
    categories,
    naive_rows: naiveRows,
    proto_rows: protoRows,
  };
}

export function runLiveQueryWithState(state: EngineState, question: string, topk = 3, threshold = 0.35, recencyWeight = 1.2): LiveQueryResult {
  const trimmed = question.trim();

  // Naive baseline
  const nToks = expandQuery(trimmed, false);
  const nRanked = state.naiveBm25.rank(nToks, topk);
  const nHits: QueryHit[] = nRanked.map((r, idx) => {
    const c = state.naiveChunks[r.index];
    return {
      rank: idx + 1,
      doc: c.doc,
      meta: c.meta,
      score: round(r.score, 2),
      raw_score: round(r.raw, 2),
      weight_applied: 1.0,
      coverage: round(coverage(nToks, c.text, state.naiveBm25), 3),
      text: c.text,
    };
  });

  // Table-aware prototype v1
  const pToks = expandQuery(trimmed, true);
  const weights = state.cleanChunks.map((c) => (c.doc === 'admissions_undergraduate' ? recencyWeight : 1.0));
  const pRanked = state.cleanBm25.rank(pToks, topk, weights);
  const pHits: QueryHit[] = pRanked.map((r, idx) => {
    const c = state.cleanChunks[r.index];
    return {
      rank: idx + 1,
      doc: c.doc,
      meta: c.meta,
      section: c.section,
      page: c.page,
      score: round(r.score, 2),
      raw_score: round(r.raw, 2),
      weight_applied: r.weight,
      coverage: round(coverage(pToks, c.text, state.cleanBm25), 3),
      text: c.text,
    };
  });

  const top1Cov = pHits[0]?.coverage ?? 0;
  const typeOk = pHits[0] ? answerTypeSupported(trimmed, pHits[0].text) : false;
  const lowCov = top1Cov < threshold;
  const abstained = lowCov || !typeOk || pToks.length === 0;
  let abstentionReason: string | null = null;
  if (pToks.length === 0) {
    abstentionReason = 'No searchable content tokens remained after stopword removal.';
  } else if (lowCov && !typeOk) {
    abstentionReason = `IDF coverage (${top1Cov.toFixed(3)}) is below threshold (${threshold.toFixed(2)}) and top-1 chunk failed the expected answer-type check.`;
  } else if (lowCov) {
    abstentionReason = `IDF coverage (${top1Cov.toFixed(3)}) is below threshold (${threshold.toFixed(2)}).`;
  } else if (!typeOk) {
    abstentionReason = 'Top-1 chunk lacks an expected amount/date token for this query type.';
  }

  return {
    question: trimmed,
    naive: {
      query_tokens: nToks,
      top_k: nHits,
      abstained: false,
      abstention_reason: null,
      top1_coverage: nHits[0]?.coverage ?? 0,
      answer_type_ok: true,
      threshold: null,
      recency_weight: null,
    },
    proto: {
      query_tokens: pToks,
      top_k: pHits,
      abstained,
      abstention_reason: abstentionReason,
      top1_coverage: top1Cov,
      answer_type_ok: typeOk,
      threshold,
      recency_weight: recencyWeight,
    },
    compared_facts: abstained ? [] : factsForQuestion(trimmed, state.comparedFacts),
  };
}
