/**
 * Automatic conflict detection.
 *
 * Reads comparable facts (fees, minimum marks, merit weightage, photocopy counts, refund
 * deadlines, calendar weeks) straight from the document text, lines up the facts that
 * describe the same thing in different documents, and flags the ones whose values differ.
 * No values are hard-coded: editing a document changes the result.
 */

export type FactCategory = 'fee' | 'eligibility' | 'documents' | 'merit' | 'refund' | 'date';
export type FactScope = 'UG' | 'PG' | 'Diploma';

interface ExtractedFact {
  key: string;
  item: string;
  category: FactCategory;
  scope: FactScope;
  doc: string;
  /** Comparable values. Two facts conflict when a field they share differs. */
  values: Record<string, number>;
  display: string;
  quote: string;
  page?: number;
  program?: string;
}

export interface FactSource {
  doc: string;
  label: string;
  effective: string;
  display: string;
  quote: string;
  page?: number;
}

export interface ComparedFact {
  id: string;
  item: string;
  category: FactCategory;
  scope: FactScope;
  status: 'conflict' | 'agree';
  /** Newest-labelled source first. */
  sources: FactSource[];
  programs: string[];
}

/** Labels printed in the sources themselves. A higher order means a newer label. */
const SOURCE_INFO: Record<string, { label: string; effective: string; order: number }> = {
  admissions_undergraduate: { label: 'Admissions page', effective: 'Fall 2027', order: 3 },
  prospectus_2026: { label: 'Prospectus', effective: '2026', order: 2 },
  fee_structure: { label: 'Fee page', effective: '2025', order: 1 },
  fee_refund_policy: { label: 'Refund policy page', effective: 'undated', order: 0 },
};

export function sourceInfo(doc: string): { label: string; effective: string; order: number } {
  return SOURCE_INFO[doc] ?? { label: doc, effective: 'undated', order: 0 };
}

// ---------------------------------------------------------------------------
// Text preparation
// ---------------------------------------------------------------------------
interface Line {
  text: string;
  page?: number;
}

function toLines(raw: string): Line[] {
  const lines: Line[] = [];
  let page: number | undefined;
  for (const rawLine of raw.split(/\r?\n/)) {
    const marker = /^=+ PAGE (\d+) =+/.exec(rawLine);
    if (marker) {
      page = Number(marker[1]);
      continue;
    }
    const text = rawLine.replace(/[|\u00a0]/g, ' ').replace(/\s+/g, ' ').trim();
    if (text) lines.push({ text, page });
  }
  return lines;
}

/** One searchable string, with a way back from a match position to its PDF page. */
function flatten(lines: Line[]): { text: string; pageAt: (index: number) => number | undefined } {
  const starts: number[] = [];
  let text = '';
  for (const line of lines) {
    starts.push(text.length);
    text += `${line.text} `;
  }
  return {
    text,
    pageAt: (index) => {
      let i = starts.length - 1;
      while (i > 0 && starts[i] > index) i--;
      return lines[i]?.page;
    },
  };
}

const clip = (s: string) => (s.length > 220 ? `${s.slice(0, 217)}...` : s);
const toNumber = (s: string) => Number(s.replace(/,/g, ''));

// ---------------------------------------------------------------------------
// Extractors
// ---------------------------------------------------------------------------
const AMOUNT = String.raw`\d{1,3}(?:,\d{3})+|\d{3,6}`;
const FEE_ROW = new RegExp(String.raw`^(.*\b(?:fees?|deposit|charges)\b.*?)\s+(${AMOUNT})(?:\s+(${AMOUNT}))?$`, 'i');
const FEE_LABEL = /\b(?:fees?|deposit|charges)\b/i;
const AMOUNT_ONLY = new RegExp(`^(?:${AMOUNT})$`);

function scopeOf(text: string): FactScope | null {
  if (/\bdiploma\b/i.test(text)) return 'Diploma';
  if (/\b(?:PG|MS|M\.?Phil|PhD)\b|\bpostgraduate\b|\bmaster of\b/i.test(text)) return 'PG';
  if (/\b(?:UG|BS|BET)\b|\bundergraduate\b/i.test(text)) return 'UG';
  return null;
}

function feeKey(label: string): string {
  return label
    .replace(/\([^)]*\)/g, ' ')
    .toLowerCase()
    .replace(/\bappl\b/g, 'application')
    .replace(/[^a-z ]/g, ' ')
    .replace(/\b(?:only|for|the|of|at)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function feeItem(label: string): string {
  const name = label
    .replace(/\((?!civil)[^)]*\)/gi, ' ')
    .replace(/\bAppl\b/, 'Application')
    .replace(/\bonly\b/i, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase().replace(/\bbet\b/, 'BET').replace(/\bug\b/, 'UG').replace('(civil)', ' (Civil)').replace(/\s+/g, ' ');
}

function extractFees(doc: string, lines: Line[]): ExtractedFact[] {
  interface Row {
    label: string;
    pkr: number;
    usd?: number;
    at: number;
    quote: string;
  }
  const tables: Row[][] = [];
  let lastRowEnd = -Infinity;
  for (let i = 0; i < lines.length; i++) {
    const { text } = lines[i];
    // Skips contents-page entries and headings such as "PG Fee Structure 2025".
    if (text.length > 140 || /\.{4,}|\bfee structure\b/i.test(text)) continue;
    let row: Row | null = null;
    let end = i;
    const inline = FEE_ROW.exec(text);
    if (inline) {
      row = { label: inline[1], pkr: toNumber(inline[2]), usd: inline[3] ? toNumber(inline[3]) : undefined, at: i, quote: text };
    } else if (FEE_LABEL.test(text) && AMOUNT_ONLY.test(lines[i + 1]?.text ?? '')) {
      const hasUsd = AMOUNT_ONLY.test(lines[i + 2]?.text ?? '');
      end = i + (hasUsd ? 2 : 1);
      row = {
        label: text,
        pkr: toNumber(lines[i + 1].text),
        usd: hasUsd ? toNumber(lines[i + 2].text) : undefined,
        at: i,
        quote: lines.slice(i, end + 1).map((l) => l.text).join(' '),
      };
    }
    if (!row) continue;
    if (i - lastRowEnd > 2) tables.push([]);
    tables[tables.length - 1].push(row);
    lastRowEnd = end;
    i = end;
  }

  const facts: ExtractedFact[] = [];
  for (const rows of tables) {
    // A lone "fee ... number" line in prose is not a fee table.
    if (rows.length < 3) continue;
    let scope = rows.map((r) => scopeOf(r.label)).find((s) => s !== null) ?? null;
    for (let i = rows[0].at - 1; scope === null && i >= 0; i--) scope = scopeOf(lines[i].text);
    if (!scope) continue;
    for (const r of rows) {
      facts.push({
        key: `fee:${scope}:${feeKey(r.label)}`,
        item: feeItem(r.label),
        category: 'fee',
        scope,
        doc,
        values: r.usd === undefined ? { pkr: r.pkr } : { pkr: r.pkr, usd: r.usd },
        display: `PKR ${r.pkr.toLocaleString('en-US')}${r.usd === undefined ? '' : ` (USD ${r.usd.toLocaleString('en-US')})`}`,
        quote: clip(r.quote),
        page: lines[r.at].page,
      });
    }
  }
  return facts;
}

function extractEligibility(doc: string, lines: Line[]): ExtractedFact[] {
  const { text, pageAt } = flatten(lines);
  const facts: ExtractedFact[] = [];
  const pair = /(\d{2})\s?% Marks\s+(\d{2})\s?% Marks/g;
  let previousEnd = 0;
  for (let m = pair.exec(text); m; m = pair.exec(text)) {
    const before = text.slice(Math.max(previousEnd, m.index - 700), m.index);
    previousEnd = m.index + m[0].length;
    const programs = [...before.matchAll(/\(BS ([A-Z]{2,3})\)/g)].map((p) => p[1]);
    if (/\bBET \(Civil\)/.test(before)) programs.push('BET Civil');
    for (const program of new Set(programs)) {
      for (const [level, value] of [['SSC', m[1]], ['HSSC', m[2]]] as const) {
        facts.push({
          key: `eligibility:UG:${level}:${program}`,
          item: `Minimum ${level} marks`,
          category: 'eligibility',
          scope: 'UG',
          doc,
          values: { percent: Number(value) },
          display: `${value}%`,
          quote: `${program}: SSC ${m[1]}% marks, HSSC ${m[2]}% marks`,
          page: pageAt(m.index),
          program,
        });
      }
    }
  }
  return facts;
}

function extractMerit(doc: string, lines: Line[]): ExtractedFact[] {
  const { text, pageAt } = flatten(lines);
  for (const heading of text.matchAll(/Merit Criteria/g)) {
    const section = text.slice(heading.index, heading.index + 700);
    const parts = [
      ['entry test', 'Merit weightage: entry test', /NUTECH Entry Test[^%]*?(\d{1,2})\s?%/],
      ['hssc', 'Merit weightage: HSSC', /\bHSSC\b[^%]*?(\d{1,2})\s?%/],
      ['ssc', 'Merit weightage: SSC', /\bSSC\b[^%]*?(\d{1,2})\s?%/],
    ] as const;
    const found = parts.map(([id, item, re]) => ({ id, item, match: re.exec(section) }));
    // All three parts adding up to 100 is what marks this as the undergraduate formula.
    if (found.some((f) => !f.match) || found.reduce((sum, f) => sum + Number(f.match![1]), 0) !== 100) continue;
    return found.map(({ id, item, match }) => ({
      key: `merit:UG:${id}`,
      item,
      category: 'merit' as const,
      scope: 'UG' as const,
      doc,
      values: { percent: Number(match![1]) },
      display: `${match![1]}%`,
      quote: clip(match![0]),
      page: pageAt(heading.index + match!.index),
    }));
  }
  return [];
}

const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

function extractDocuments(doc: string, lines: Line[]): ExtractedFact[] {
  const { text, pageAt } = flatten(lines);
  const m = new RegExp(String.raw`\b(${COUNT_WORDS.join('|')}|\d{1,2}) attested photocop(?:y|ies)\b`, 'i').exec(text);
  if (!m) return [];
  const word = m[1].toLowerCase();
  const count = COUNT_WORDS.includes(word) ? COUNT_WORDS.indexOf(word) : Number(word);
  return [
    {
      key: 'documents:UG:photocopies',
      item: 'Attested photocopies',
      category: 'documents',
      scope: 'UG',
      doc,
      values: { count },
      display: `${count} of each document`,
      quote: clip(text.slice(Math.max(0, m.index - 70), m.index + 130).replace(/^\S*\s/, '').trim()),
      page: pageAt(m.index),
    },
  ];
}

function extractRefunds(doc: string, lines: Line[]): ExtractedFact[] {
  const { text, pageAt } = flatten(lines);
  return [...text.matchAll(/Upto (\d{1,3})(?:st|nd|rd|th) Day from Start of Semester\s+(\d{1,3})% fee refund/gi)].map((m) => ({
    key: `refund:UG:${m[2]}`,
    item: `Last day for a ${m[2]}% refund`,
    category: 'refund' as const,
    scope: 'UG' as const,
    doc,
    values: { day: Number(m[1]) },
    display: `Day ${m[1]}`,
    quote: m[0],
    page: pageAt(m.index),
  }));
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function extractDates(doc: string, lines: Line[]): ExtractedFact[] {
  const { text, pageAt } = flatten(lines);
  const week = String.raw`(\d)(?:st|nd|rd|th) week of (${MONTHS.join('|')})[a-z]*`;
  const events: [string, string, string][] = [
    ['first merit list', 'First merit list displayed', String.raw`display of (?:the )?(?:1st|first) merit list`],
    ['classes start', 'Classes start', String.raw`start of classes|commencement of session`],
  ];
  const facts: ExtractedFact[] = [];
  for (const [id, item, event] of events) {
    const m = new RegExp(String.raw`(?:${event})[^.●]{0,80}?${week}`, 'i').exec(text);
    if (!m) continue;
    const month = MONTHS.indexOf(m[2].toLowerCase());
    const n = Number(m[1]);
    facts.push({
      key: `date:UG:${id}`,
      item,
      category: 'date',
      scope: 'UG',
      doc,
      values: { week: month * 10 + n },
      display: `${n}${['th', 'st', 'nd', 'rd'][n] ?? 'th'} week of ${MONTH_NAMES[month]}`,
      quote: clip(m[0]),
      page: pageAt(m.index),
    });
  }
  return facts;
}

// ---------------------------------------------------------------------------
// Comparison
// ---------------------------------------------------------------------------
function differ(a: ExtractedFact, b: ExtractedFact): boolean {
  return Object.keys(a.values).some((k) => b.values[k] !== undefined && a.values[k] !== b.values[k]);
}

const ENGINEERING = new Set(['CE', 'ME', 'EE', 'CEN']);

function programGroup(programs: string[]): string {
  if (programs.every((p) => ENGINEERING.has(p))) return `engineering (${programs.join(', ')})`;
  const bs = programs.filter((p) => !p.startsWith('BET'));
  const bet = programs.filter((p) => p.startsWith('BET'));
  return [bs.length ? `BS ${bs.join(', ')}` : '', ...bet].filter(Boolean).join(', ');
}

/** Facts stated by at least two documents, each marked as agreeing or conflicting. */
export function compareDocuments(docs: Record<string, string>): ComparedFact[] {
  const groups = new Map<string, ExtractedFact[]>();
  for (const [doc, raw] of Object.entries(docs)) {
    const lines = toLines(raw);
    for (const extract of [extractFees, extractEligibility, extractMerit, extractDocuments, extractRefunds, extractDates]) {
      for (const fact of extract(doc, lines)) {
        const group = groups.get(fact.key) ?? [];
        if (!group.some((f) => f.doc === doc && !differ(f, fact))) group.push(fact);
        groups.set(fact.key, group);
      }
    }
  }

  const compared: ComparedFact[] = [];
  const merged = new Map<string, ComparedFact>();
  for (const [key, facts] of groups) {
    if (new Set(facts.map((f) => f.doc)).size < 2) continue;
    facts.sort((a, b) => sourceInfo(b.doc).order - sourceInfo(a.doc).order);
    const first = facts[0];
    const conflict = facts.some((a, i) => facts.slice(i + 1).some((b) => differ(a, b)));
    const fact: ComparedFact = {
      id: key,
      item: first.item,
      category: first.category,
      scope: first.scope,
      status: conflict ? 'conflict' : 'agree',
      sources: facts.map((f) => {
        const { label, effective } = sourceInfo(f.doc);
        return { doc: f.doc, label, effective, display: f.display, quote: f.quote, page: f.page };
      }),
      programs: first.program ? [first.program] : [],
    };
    if (!first.program) {
      compared.push(fact);
      continue;
    }
    // Programmes with the same values in every source become one row.
    const signature = `${first.item}|${facts.map((f) => `${f.doc}=${f.display}`).join('|')}`;
    const existing = merged.get(signature);
    if (existing) {
      existing.programs.push(first.program);
    } else {
      merged.set(signature, fact);
      compared.push(fact);
    }
  }
  for (const fact of compared) {
    if (fact.programs.length) fact.item = `${fact.item}, ${programGroup(fact.programs)}`;
    if (fact.scope !== 'UG') fact.item = `${fact.item} (${fact.scope === 'PG' ? 'MS' : fact.scope})`;
  }
  const order: FactCategory[] = ['fee', 'eligibility', 'documents', 'date', 'merit', 'refund'];
  return compared.sort(
    (a, b) =>
      Number(a.status === 'agree') - Number(b.status === 'agree') || order.indexOf(a.category) - order.indexOf(b.category),
  );
}

// ---------------------------------------------------------------------------
// Matching facts to a question
// ---------------------------------------------------------------------------
const PROGRAM_PATTERNS: [string, RegExp][] = [
  ['CS', /\b(?:bs ?)?cs\b|computer science/],
  ['SE', /\bse\b|software engineering/],
  ['AI', /\bai\b|artificial intelligence/],
  ['CY', /\bcy\b|cyber ?security/],
  ['IT', /\bbs ?it\b|information technology/],
  ['DS', /\bds\b|data science/],
  ['CEN', /\bcen\b|computer engineering/],
  ['CE', /\bce\b|civil engineering(?! technology)/],
  ['ME', /\bbs ?me\b|mechanical/],
  ['EE', /\bee\b|electrical/],
  ['BET Civil', /\bbet\b|engineering technology/],
];

function programsIn(q: string): string[] {
  const named = PROGRAM_PATTERNS.filter(([, re]) => re.test(q)).map(([p]) => p);
  if (named.length === 0 && /\bengineering\b/.test(q)) return [...ENGINEERING];
  return named;
}

const FEE_WORD_IGNORED = new Set(['fee', 'fees', 'charges', 'other', 'ug', 'programs', 'time', 'total', 'bet']);

function matchesFee(fact: ComparedFact, q: string, feeFacts: ComparedFact[]): boolean {
  const wanted: FactScope = scopeOf(q.toUpperCase()) ?? (/\bmasters?\b/.test(q) ? 'PG' : 'UG');
  if (fact.scope !== wanted) return false;
  const aboutBet = /\bbet\b/.test(q);
  const named = (f: ComparedFact) => {
    const words = f.id.split(':')[2].split(' ').filter((w) => !FEE_WORD_IGNORED.has(w));
    return words.some((w) =>
      // "admission" alone is usually the topic, not the one-time admission fee.
      w === 'admission' ? /\badmission (?:fees?|charges|cost)\b/.test(q) : new RegExp(String.raw`\b${w}`).test(q),
    );
  };
  const inScope = feeFacts.filter((f) => f.scope === wanted);
  const wantsAll = /\b(?:total|all|breakdown|complete)\b/.test(q) || !inScope.some(named);
  if (!wantsAll && !named(fact)) return false;
  // The two semester fees cover different programmes, so show only the relevant one.
  if (/semester/.test(fact.id) && wanted === 'UG') return fact.id.includes(' bet') === aboutBet;
  return true;
}

/** Compared facts that a question is asking about, conflicts first. */
export function factsForQuestion(question: string, facts: ComparedFact[]): ComparedFact[] {
  const q = question.toLowerCase().replace(/[^a-z0-9%]+/g, ' ').replace(/\btuition\b/g, 'semester').trim();
  const has = (re: RegExp) => re.test(q);
  // Topics whose numbers are not among the compared facts.
  if (has(/\b(?:scholarships?|waiver|hostel|mess|bus|transport)\b/)) return [];

  const wanted = new Set<FactCategory>();
  const feeFacts = facts.filter((f) => f.category === 'fee');
  if (has(/\brefund(?:s|ed)?\b|\bwithdraw/)) wanted.add('refund');
  else if (has(/\b(?:fees?|costs?|charges|deposit|dues)\b/)) wanted.add('fee');
  if (has(/\bphoto ?cop|\bcopies\b|\bdocuments?\b/)) wanted.add('documents');
  const meritList = has(/\bmerit lists?\b/);
  if (meritList || has(/\b(?:classes|session|semester) (?:start|begin|commence)|\b(?:start|commencement) of (?:the )?(?:classes|session)|\bwhen (?:do|does|will) .*\b(?:classes|session)\b|\bclasses kab\b/)) {
    wanted.add('date');
  } else if (has(/\b(?:merit|weightage|aggregate)\b/)) {
    wanted.add('merit');
  } else if (has(/\b(?:marks|eligib\w*|percentage|numbers?|minimum)\b/) && !wanted.has('fee')) {
    wanted.add('eligibility');
  }

  const programs = programsIn(q);
  const level = has(/\bhssc|\bfsc\b|\binter/) ? 'HSSC' : null;
  const ssc = has(/\bssc\b|\bmatric/);
  return facts.filter((f) => {
    if (!wanted.has(f.category)) return false;
    if (f.category === 'fee') return matchesFee(f, q, feeFacts);
    if (f.scope === 'UG' && scopeOf(q.toUpperCase()) !== null && scopeOf(q.toUpperCase()) !== 'UG') return false;
    if (f.category === 'date') return f.id.includes('merit list') === meritList;
    if (f.category === 'eligibility') {
      if (programs.length && !f.programs.some((p) => programs.includes(p))) return false;
      if (level && !ssc) return f.item.includes('HSSC');
      if (ssc && !level) return !f.item.includes('HSSC');
    }
    return true;
  });
}
