/**
 * Checks the automatic conflict detector. Run with: npm run check:conflicts
 *
 * 1. Every comparison in the manual audit must be reproduced.
 * 2. Seeded edits: one value is changed in one document, in memory. Exactly the intended
 *    fact must change status. Any other change is a false alarm.
 *
 * The seeds were written alongside the detector, so this is a regression test,
 * not a held-out accuracy score.
 */
import fs from 'node:fs';
import path from 'node:path';
import { compareDocuments } from '../src/lib/conflicts.js';

const dir = path.join(process.cwd(), 'extracted');
const docs: Record<string, string> = {};
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.txt'))) {
  docs[path.basename(file, '.txt')] = fs.readFileSync(path.join(dir, file), 'utf-8').replace(/\r\n/g, '\n');
}

type Status = 'conflict' | 'agree';
const statuses = (d: Record<string, string>) => new Map(compareDocuments(d).map((f) => [f.id, f.status]));

const AUDIT: [string, Status][] = [
  ['fee:UG:application processing fee', 'conflict'],
  ['fee:UG:admission fee', 'conflict'],
  ['fee:UG:security deposit', 'conflict'],
  ['fee:UG:misc charges', 'agree'],
  ['fee:UG:semester fee other ug programs', 'conflict'],
  ['documents:UG:photocopies', 'conflict'],
  ['eligibility:UG:SSC:CE', 'conflict'],
];

interface Seed {
  name: string;
  doc: string;
  find: RegExp;
  replace: string;
  id: string;
  expect: Status;
}

const SEEDS: Seed[] = [
  { name: 'Misc. charges raised on the admissions page', doc: 'admissions_undergraduate', find: /(Misc\. Charges\n \| \n)7,500/, replace: '$18,500', id: 'fee:UG:misc charges', expect: 'conflict' },
  { name: 'BET semester fee changed in the prospectus', doc: 'prospectus_2026', find: /(BET\(Civil\) only \(per Semester\) )92,500/, replace: '$195,000', id: 'fee:UG:semester fee bet', expect: 'conflict' },
  { name: 'MS semester fee changed on the fee page', doc: 'fee_structure', find: /100,000/, replace: '110,000', id: 'fee:PG:semester fee', expect: 'conflict' },
  { name: 'Diploma monthly fee changed on the fee page', doc: 'fee_structure', find: /15,000/, replace: '16,000', id: 'fee:Diploma:monthly fee', expect: 'conflict' },
  { name: 'Entry test weightage changed (70/20 to 60/30)', doc: 'prospectus_2026', find: /students\) - 70% ([\s\S]*?)awaited\) - 20%/, replace: 'students) - 60% $1awaited) - 30%', id: 'merit:UG:entry test', expect: 'conflict' },
  { name: '80% refund deadline moved on the refund page', doc: 'fee_refund_policy', find: /Upto 15th Day/, replace: 'Upto 12th Day', id: 'refund:UG:80', expect: 'conflict' },
  { name: 'Start of classes moved in the prospectus', doc: 'prospectus_2026', find: /Start of classes in 1st week/, replace: 'Start of classes in 3rd week', id: 'date:UG:classes start', expect: 'conflict' },
  { name: 'Photocopy count corrected in the prospectus', doc: 'prospectus_2026', find: /along with four/, replace: 'along with three', id: 'documents:UG:photocopies', expect: 'agree' },
  { name: 'MS security deposit corrected in the prospectus', doc: 'prospectus_2026', find: /(one time & Refundable\) )25,000/, replace: '$110,000', id: 'fee:PG:security deposit', expect: 'agree' },
  { name: 'Merit list week corrected in the prospectus', doc: 'prospectus_2026', find: /offer letter by 1st week/, replace: 'offer letter by 2nd week', id: 'date:UG:first merit list', expect: 'agree' },
  { name: 'Irrelevant edit: a number in prose changes', doc: 'prospectus_2026', find: /14,500 books/, replace: '15,500 books', id: '', expect: 'agree' },
];

/** Changing one merit weight must change another, so those facts move together. */
const ALSO_ALLOWED: Record<string, string[]> = { 'merit:UG:entry test': ['merit:UG:hssc'] };

let failures = 0;
const report = (ok: boolean, text: string) => {
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${text}`);
};

const base = statuses(docs);
console.log('Manual audit');
for (const [id, expected] of AUDIT) report(base.get(id) === expected, `${id}: ${base.get(id) ?? 'not found'}`);

console.log('\nSeeded edits');
for (const seed of SEEDS) {
  const edited = docs[seed.doc].replace(seed.find, seed.replace);
  if (edited === docs[seed.doc]) {
    report(false, `${seed.name}: the text to edit was not found`);
    continue;
  }
  const after = statuses({ ...docs, [seed.doc]: edited });
  const changed = [...new Set([...base.keys(), ...after.keys()])].filter((id) => base.get(id) !== after.get(id));
  const allowed = [seed.id, ...(ALSO_ALLOWED[seed.id] ?? [])];
  const detected = seed.id === '' || (changed.includes(seed.id) && after.get(seed.id) === seed.expect);
  const falseAlarms = changed.filter((id) => !allowed.includes(id));
  report(detected && falseAlarms.length === 0, `${seed.name}${falseAlarms.length ? ` (also changed: ${falseAlarms.join(', ')})` : ''}`);
}

const audited = new Set(AUDIT.map(([id]) => id));
const extra = compareDocuments(docs).filter((f) => f.status === 'conflict' && !audited.has(f.id));
console.log('\nConflicts not in the manual audit');
for (const f of extra) console.log(`  ${f.item}: ${f.sources.map((s) => `${s.label} ${s.effective} = ${s.display}`).join('; ')}`);

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
process.exitCode = failures ? 1 : 0;
