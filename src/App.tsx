import { useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Scale,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  XCircle,
  type LucideIcon,
} from 'lucide-react';

import AnswerCard from './components/AnswerCard';
import {
  CAT_LABEL,
  CAT_ORDER,
  CONFLICTS_META,
  CORPUS_DOC_NAMES,
  createEngineState,
  runEvaluationWithState,
  runLiveQueryWithState,
  type ConflictRecord,
  type EngineState,
  type EvalQuestion,
  type EvalResult,
  type EvalRow,
  type LiveQueryResult,
  type QueryHit,
} from './lib/evalCore';

interface EvalResponse extends EvalResult {
  cat_order: string[];
  cat_label: Record<string, string>;
}

interface ConflictsResponse {
  date_audited: string;
  note: string;
  conflicts: ConflictRecord[];
  extra_notes: string[];
}

interface CorpusDocMeta {
  name: string;
  bytes: number;
  lines: number;
  preview: string;
}

type TabKey = 'inspector' | 'benchmark' | 'conflicts';

const SAMPLE_QUERIES = [
  'BS Computer Science ke liye kitne marks chahiye?',
  'Admission fee kitni hai?',
  'What is the semester fee for BS Computer Science under the Fall 2027 fee structure?',
  'When is the NUET-1 entry test?',
  'How many attested photocopies of documents are required along with the originals after admission confirmation?',
  'What is the monthly hostel fee at NUTECH?',
  'Does NUTECH provide a bus service from Rawalpindi?',
];

const TABS: { id: TabKey; label: string; icon: LucideIcon }[] = [
  { id: 'inspector', label: 'Ask', icon: Search },
  { id: 'benchmark', label: 'Pilot results', icon: BarChart3 },
  { id: 'conflicts', label: 'Sources', icon: Scale },
];

const FIGURES = [
  { src: './assets/fig_overall.png', title: 'Overall comparison (saved figure)', wide: false },
  { src: './assets/fig_category_accuracy.png', title: 'Accuracy by category (saved figure)', wide: false },
  { src: './assets/admissions_qa_system_workflow.png', title: 'System workflow', wide: true },
];

type Tone = 'good' | 'warn' | 'bad' | 'neutral';

const TONE_CLASS: Record<Tone, string> = {
  good: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  warn: 'border-amber-300 bg-amber-50 text-amber-800',
  bad: 'border-rose-300 bg-rose-50 text-rose-800',
  neutral: 'border-ink/20 bg-ink/5 text-ink/80',
};

function pct(a: number, b: number): string {
  return b ? `${((100 * a) / b).toFixed(1)}%` : '-';
}

function rowStatus(row: EvalRow): { label: string; tone: Tone } {
  if (row.unanswerable) {
    return row.abstained ? { label: 'refused (correct)', tone: 'good' } : { label: 'answered (wrong)', tone: 'bad' };
  }
  if (row.abstained) return { label: 'refused (wrong)', tone: 'bad' };
  if (row.supported_at_1) return { label: 'supported', tone: 'good' };
  if (row.supported_at_3) return { label: 'only in top 3', tone: 'warn' };
  return { label: 'missed', tone: 'bad' };
}

function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${TONE_CLASS[tone]}`}
    >
      {children}
    </span>
  );
}

function PageTitle({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="pb-2 pt-12 sm:pt-16">
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/80">{children}</p>
    </div>
  );
}

function ScoreBar({ value, total, className }: { value: number; total: number; className: string }) {
  return (
    <div className="mt-1.5 flex items-center gap-3">
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink/10">
        <div className={`h-full rounded-full ${className}`} style={{ width: `${total ? (100 * value) / total : 0}%` }} />
      </div>
      <span className="w-7 text-right text-xs tabular-nums text-ink/80">
        {value}/{total}
      </span>
    </div>
  );
}

/** True when the Fall 2027 page differs from both older sources, ignoring their USD equivalents. */
function sourcesDiffer(c: ConflictRecord): boolean {
  const withoutUsd = (v: string) => v.replace(/ \(USD.*\)/, '');
  return (
    c.admissions_fall_2027 !== withoutUsd(c.fee_structure_2025) &&
    c.admissions_fall_2027 !== withoutUsd(c.prospectus_2026)
  );
}

const LONG_TEXT = 420;

function HitCard({ hit, id, highlight = false }: { hit: QueryHit; id?: string; highlight?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const long = hit.text.length > LONG_TEXT;
  return (
    <article id={id} tabIndex={id ? -1 : undefined} className={`glass-inset p-4 ${highlight ? '!border-pink-glow' : ''}`}>
      <h3 className="text-sm font-semibold">
        {hit.rank}. {hit.meta}
      </h3>
      <p className="mt-1 text-xs text-ink/70">
        BM25 {hit.score.toFixed(2)}
        {hit.weight_applied !== 1 && ` (raw ${hit.raw_score.toFixed(2)} × ${hit.weight_applied.toFixed(2)})`}, coverage{' '}
        {hit.coverage.toFixed(3)}
      </p>
      <p className={`mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink/80 ${long && !expanded ? 'line-clamp-6' : ''}`}>
        {hit.text}
      </p>
      {long && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mt-2 text-sm font-semibold text-accent hover:underline"
        >
          {expanded ? 'Show less' : 'Show full text'}
        </button>
      )}
    </article>
  );
}

export default function App() {
  const [tab, setTab] = useState<TabKey>('inspector');
  const [threshold, setThreshold] = useState(0.35);
  const [recencyWeight, setRecencyWeight] = useState(1.2);

  // Client-side engine state (works on both AI Studio and static GitHub Pages)
  const [engineState, setEngineState] = useState<EngineState | null>(null);
  const [initError, setInitError] = useState<string | null>(null);

  // Live query state
  const [queryInput, setQueryInput] = useState(SAMPLE_QUERIES[0]);
  const [queryResult, setQueryResult] = useState<LiveQueryResult | null>(null);
  const [userAsked, setUserAsked] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);

  // Evaluation state
  const [evalData, setEvalData] = useState<EvalResponse | null>(null);
  const [evalLoading, setEvalLoading] = useState(true);
  const [catFilter, setCatFilter] = useState('all');

  // Conflicts & corpus state
  const [conflictsData] = useState<ConflictsResponse>(CONFLICTS_META);
  const [docsList, setDocsList] = useState<CorpusDocMeta[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<string | null>(null);

  const runQuery = useCallback(
    (text: string, th = threshold, rw = recencyWeight, stateOverride?: EngineState) => {
      const q = text.trim();
      const activeState = stateOverride ?? engineState;
      if (!q || !activeState) return;
      setUserAsked(true);
      setQueryError(null);
      try {
        setQueryResult(runLiveQueryWithState(activeState, q, 3, th, rw));
      } catch (err) {
        setQueryError(err instanceof Error ? err.message : 'Unable to execute retrieval query.');
      }
    },
    [engineState, threshold, recencyWeight],
  );

  const fetchEval = useCallback(
    (th = threshold, rw = recencyWeight, stateOverride?: EngineState) => {
      const activeState = stateOverride ?? engineState;
      if (!activeState) return;
      setEvalLoading(true);
      try {
        const result = runEvaluationWithState(activeState, th, rw);
        setEvalData({
          ...result,
          cat_order: CAT_ORDER,
          cat_label: CAT_LABEL,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setEvalLoading(false);
      }
    },
    [engineState, threshold, recencyWeight],
  );

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [qRes, ...docTexts] = await Promise.all([
          fetch('./data/eval/questions.json'),
          ...CORPUS_DOC_NAMES.map(async (name) => {
            const res = await fetch(`./data/extracted/${name}.txt`);
            if (!res.ok) throw new Error(`Failed to load corpus document: ${name}.txt`);
            return [name, await res.text()] as const;
          }),
        ]);
        if (!qRes.ok) throw new Error('Failed to load evaluation questions.');
        const questions = (await qRes.json()) as EvalQuestion[];
        const docs: Record<string, string> = {};
        for (const [name, text] of docTexts) {
          docs[name] = text;
        }
        if (cancelled) return;

        const state = createEngineState(docs, questions);
        setEngineState(state);
        setDocsList(
          Object.entries(docs)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([name, text]) => ({
              name,
              bytes: new TextEncoder().encode(text).length,
              lines: text.split(/\r?\n/).length,
              preview: text.slice(0, 220).replace(/\s+/g, ' ').trim(),
            })),
        );
        setQueryResult(runLiveQueryWithState(state, SAMPLE_QUERIES[0], 3, 0.35, 1.2));
        setEvalData({
          ...runEvaluationWithState(state, 0.35, 1.2),
          cat_order: CAT_ORDER,
          cat_label: CAT_LABEL,
        });
        setEvalLoading(false);
      } catch (err) {
        if (cancelled) return;
        setInitError(err instanceof Error ? err.message : 'Failed to initialize retrieval index.');
        setEvalLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const applyParams = () => {
    fetchEval(threshold, recencyWeight);
    if (queryInput.trim()) runQuery(queryInput, threshold, recencyWeight);
  };

  const relatedConflicts = queryResult?.potential_conflicts.filter(sourcesDiffer) ?? [];

  const paramPanel = (
    <section className="glass flex flex-col gap-5 p-6 lg:flex-row lg:items-center" aria-label="Prototype settings">
      <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
        <SlidersHorizontal className="h-5 w-5 text-accent" aria-hidden /> Tune the prototype
      </h2>
      <label className="flex-1 text-sm text-ink/80">
        <span className="flex justify-between">
          Refuse below coverage <strong className="tabular-nums">{threshold.toFixed(2)}</strong>
        </span>
        <input
          type="range"
          min={0}
          max={0.8}
          step={0.01}
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
          className="mt-2 w-full accent-pink-glow"
        />
      </label>
      <label className="flex-1 text-sm text-ink/80">
        <span className="flex justify-between">
          Fall 2027 page weight <strong className="tabular-nums">{recencyWeight.toFixed(2)}×</strong>
        </span>
        <input
          type="range"
          min={1}
          max={1.6}
          step={0.05}
          value={recencyWeight}
          onChange={(e) => setRecencyWeight(Number(e.target.value))}
          className="mt-2 w-full accent-pink-glow"
        />
      </label>
      <button type="button" onClick={applyParams} disabled={!engineState} className="btn-glow px-6 py-3 text-sm">
        Re-run
      </button>
    </section>
  );

  const filteredPairs =
    evalData?.naive_rows
      .map((nr, idx) => ({ nr, pr: evalData.proto_rows[idx] }))
      .filter(({ nr }) => catFilter === 'all' || nr.category === catFilter) ?? [];

  return (
    <div className="relative isolate min-h-screen">
      <header className="sticky top-0 z-20 px-3 pt-3 sm:px-6 sm:pt-5">
        <div className="glass glass-blur mx-auto flex max-w-6xl flex-col items-center gap-2 !rounded-3xl p-2 sm:flex-row sm:justify-between sm:!rounded-full sm:pl-6">
          <span className="font-display text-base font-semibold max-sm:hidden">NUTECH Admissions QA</span>
          <nav className="flex w-full gap-1 sm:w-auto" aria-label="Sections">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                aria-current={tab === id ? 'page' : undefined}
                className={`inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
                  tab === id ? 'bg-ink text-white' : 'text-ink/80 hover:bg-ink/5 hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4 max-sm:hidden" aria-hidden />
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pb-16 sm:px-6">
        {initError && (
          <div className="glass mt-6 p-5 text-sm text-rose-700" role="alert">
            <strong>Failed to load evaluation corpus:</strong> {initError}
          </div>
        )}

        {tab === 'inspector' && (
          <>
            <section className="relative pb-4 pt-12 sm:pt-20">
              <div className="orb orb-pink right-4 top-16 h-40 w-40 max-lg:hidden" aria-hidden />
              <div className="orb orb-peach right-52 top-44 h-16 w-16 max-lg:hidden" aria-hidden />
              <div className="orb orb-violet right-60 top-12 h-24 w-24 max-lg:hidden" aria-hidden />

              <h1 className="max-w-2xl font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
                Ask about NUTECH admissions. <span className="text-gradient">See the proof.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/80 sm:text-lg">
                Ask in English or Roman Urdu. Every answer points to the official document it came from.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runQuery(queryInput);
                }}
                className="glass glass-blur mt-9 flex flex-col gap-2 p-2.5 sm:flex-row sm:!rounded-full"
              >
                <input
                  type="text"
                  value={queryInput}
                  maxLength={500}
                  onChange={(e) => setQueryInput(e.target.value)}
                  aria-label="Your admissions question"
                  placeholder="Ask about fees, dates, merit or documents"
                  className="min-w-0 flex-1 rounded-full bg-transparent px-5 py-3.5 text-base text-ink placeholder:text-ink/70"
                />
                <button
                  type="submit"
                  disabled={!engineState || !queryInput.trim()}
                  className="btn-glow inline-flex items-center justify-center gap-2 px-8 py-3.5 text-base"
                >
                  <Search className="h-5 w-5" aria-hidden />
                  {engineState ? 'Ask' : 'Loading…'}
                </button>
              </form>

              <div className="mt-5 flex flex-wrap gap-2">
                {SAMPLE_QUERIES.map((sq) => (
                  <button
                    key={sq}
                    type="button"
                    disabled={!engineState}
                    onClick={() => {
                      setQueryInput(sq);
                      runQuery(sq);
                    }}
                    className="rounded-2xl border border-accent/20 bg-accent/5 px-4 py-2 text-left text-sm text-ink/80 transition-colors hover:border-accent/50 hover:bg-accent/10"
                  >
                    {sq}
                  </button>
                ))}
              </div>
              {queryError && (
                <p className="mt-4 text-sm text-rose-700" role="alert">
                  {queryError}
                </p>
              )}
            </section>

            {queryResult && (
              <>
                <AnswerCard
                  result={queryResult}
                  threshold={threshold}
                  recencyWeight={recencyWeight}
                  autoAnswer={userAsked}
                />

                {relatedConflicts.length > 0 && (
                  <section className="glass p-6 sm:p-8">
                    <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
                      <Scale className="h-5 w-5 text-accent" aria-hidden /> Official sources disagree here
                    </h2>
                    <p className="mt-1 text-sm text-ink/80">
                      From the manual audit of {conflictsData.date_audited}, matched to this question by keyword.
                    </p>
                    <div className="relative mt-4 overflow-x-auto">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Item</th>
                            <th>Admissions (Fall 2027)</th>
                            <th>Fee page (2025)</th>
                            <th>Prospectus 2026</th>
                          </tr>
                        </thead>
                        <tbody>
                          {relatedConflicts.map((c) => (
                            <tr key={c.item}>
                              <td className="font-semibold">{c.item}</td>
                              <td className="font-semibold text-accent">{c.admissions_fall_2027}</td>
                              <td className="text-ink/80">{c.fee_structure_2025}</td>
                              <td className="text-ink/80">{c.prospectus_2026}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {paramPanel}

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
                  <section className="glass p-5 sm:p-6 lg:order-2">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-display text-xl font-semibold">Naive baseline</h2>
                      <Badge tone="neutral">Always answers</Badge>
                    </div>
                    <p className="mt-1 text-sm text-ink/80">
                      600-character flat chunks. No expansion, recency prior or abstention.
                    </p>
                    <p className="mt-4 text-xs text-ink/70">
                      Tokens: {queryResult.naive.query_tokens.join(', ') || '(none)'}
                    </p>
                    <div className="mt-4 space-y-3">
                      {queryResult.naive.top_k.map((hit) => (
                        <HitCard key={`${queryResult.question}-${hit.rank}`} hit={hit} />
                      ))}
                    </div>
                  </section>

                  <section className="glass p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-display text-xl font-semibold">Structure-aware prototype</h2>
                      {queryResult.proto.abstained ? (
                        <Badge tone="bad">
                          <ShieldAlert className="h-3.5 w-3.5" aria-hidden /> Refused
                        </Badge>
                      ) : (
                        <Badge tone="good">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Grounded
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-ink/80">
                      Section and row chunks, Roman Urdu glossary, Fall 2027 weight{' '}
                      {(queryResult.proto.recency_weight ?? recencyWeight).toFixed(2)}×.
                    </p>
                    <p className="mt-4 text-xs text-ink/70">
                      Expanded tokens: {queryResult.proto.query_tokens.join(', ') || '(none)'}
                    </p>
                    <p className="mt-1 text-xs text-ink/70">
                      Top-1 coverage {queryResult.proto.top1_coverage.toFixed(3)} (needs{' '}
                      {(queryResult.proto.threshold ?? threshold).toFixed(2)}). Answer-type check:{' '}
                      <strong className={queryResult.proto.answer_type_ok ? 'text-emerald-700' : 'text-rose-700'}>
                        {queryResult.proto.answer_type_ok ? 'pass' : 'fail'}
                      </strong>
                    </p>
                    {queryResult.proto.abstained && (
                      <p className="glass-inset mt-4 p-4 text-sm text-rose-700">
                        {queryResult.proto.abstention_reason} Hand off to the NUTECH Admissions Office.
                      </p>
                    )}
                    <div className="mt-4 space-y-3">
                      {queryResult.proto.top_k.map((hit) => (
                        <HitCard
                          key={`${queryResult.question}-${hit.rank}`}
                          hit={hit}
                          id={`evidence-${hit.rank}`}
                          highlight={hit.rank === 1 && !queryResult.proto.abstained}
                        />
                      ))}
                    </div>
                  </section>
                </div>
              </>
            )}
          </>
        )}

        {tab === 'benchmark' && (
          <>
            <PageTitle title="How well does retrieval work?">
              A preliminary, retrieval-only test on 20 hand-written questions: 18 answerable, 2 unanswerable, 2 in Roman
              Urdu. AI-written answers are not scored. The prototype was tuned on these same questions, so it must be
              re-checked on a held-out set.
            </PageTitle>

            {evalLoading && !evalData && <p className="text-sm text-ink/80">Running the evaluation…</p>}

            {evalData && (
              <>
                {paramPanel}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {(
                    [
                      ['Overall score', 'overall_correct', 20],
                      ['Evidence in top 1', 'supported_at_1', 18],
                      ['Evidence in top 3', 'supported_at_3', 18],
                      ['Correct refusals', 'unanswerable_correct_refusals', 2],
                    ] as const
                  ).map(([label, key, n]) => {
                    const proto = evalData.proto_summary[key];
                    const naive = evalData.naive_summary[key];
                    return (
                      <div key={key} className="glass p-6">
                        <h2 className="text-sm font-medium text-ink/80">{label}</h2>
                        <p className="mt-3 font-display text-5xl font-semibold tracking-tight">
                          {proto}
                          <span className="text-2xl text-ink/70">/{n}</span>
                        </p>
                        <p className="mt-1 text-sm text-ink/80">Prototype, {pct(proto, n)}</p>
                        <p className="mt-3 border-t border-ink/10 pt-3 text-sm text-ink/70">
                          Baseline {naive}/{n}, {pct(naive, n)}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <section className="glass p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-xl font-semibold">Evidence in top 1, by category</h2>
                    <div className="flex gap-5 text-sm text-ink/80">
                      <span className="flex items-center gap-2">
                        <span className="h-2.5 w-5 rounded-full bg-pink-glow" /> Prototype
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="h-2.5 w-5 rounded-full bg-ink/35" /> Baseline
                      </span>
                    </div>
                  </div>
                  <div className="mt-6 grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                    {evalData.cat_order.map((cat) => {
                      const stats = evalData.categories[cat];
                      if (!stats) return null;
                      return (
                        <div key={cat}>
                          <div className="mb-2 flex items-baseline justify-between text-sm">
                            <h3 className="font-semibold">{evalData.cat_label[cat] || cat}</h3>
                            <span className="text-xs text-ink/70">
                              Top 3: {stats.proto3}/{stats.n}
                            </span>
                          </div>
                          <ScoreBar value={stats.proto1} total={stats.n} className="bg-pink-glow" />
                          <ScoreBar value={stats.naive1} total={stats.n} className="bg-ink/35" />
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="glass overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-3 p-6">
                    <h2 className="font-display text-xl font-semibold">Every question</h2>
                    <select
                      value={catFilter}
                      onChange={(e) => setCatFilter(e.target.value)}
                      aria-label="Filter by category"
                      className="rounded-full border border-ink/20 bg-white px-4 py-2 text-sm text-ink"
                    >
                      <option value="all">All categories (20)</option>
                      {[...evalData.cat_order, 'unanswerable'].map((cat) => (
                        <option key={cat} value={cat}>
                          {evalData.cat_label[cat] || cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="relative overflow-x-auto">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Category</th>
                          <th>Question</th>
                          <th>Baseline</th>
                          <th>Baseline failure</th>
                          <th>Prototype</th>
                          <th>Coverage</th>
                          <th>
                            <span className="sr-only">Inspect</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPairs.map(({ nr, pr }) => {
                          const naive = rowStatus(nr);
                          const proto = rowStatus(pr);
                          return (
                            <tr key={nr.id} className="hover:bg-accent/5">
                              <td className="whitespace-nowrap font-semibold">
                                {nr.id}
                                {nr.conflict && (
                                  <span className="block text-xs font-normal text-accent">conflict</span>
                                )}
                              </td>
                              <td className="whitespace-nowrap text-ink/80">
                                {evalData.cat_label[nr.category] || nr.category}
                              </td>
                              <td className="min-w-60">{nr.question}</td>
                              <td>
                                <Badge tone={naive.tone}>{naive.label}</Badge>
                              </td>
                              <td className="min-w-48 text-ink/80">{nr.naive_failure_mode || '-'}</td>
                              <td>
                                <Badge tone={proto.tone}>{proto.label}</Badge>
                              </td>
                              <td className="tabular-nums">{pr.top1_cov.toFixed(2)}</td>
                              <td>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setQueryInput(nr.question);
                                    setTab('inspector');
                                    runQuery(nr.question);
                                    window.scrollTo({ top: 0 });
                                  }}
                                  aria-label={`Inspect question ${nr.id}`}
                                  className="rounded-full bg-ink/10 px-3.5 py-1.5 font-semibold hover:bg-ink/15"
                                >
                                  Inspect
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {FIGURES.map((f) => (
                    <figure key={f.src} className={`glass p-5 ${f.wide ? 'lg:col-span-2' : ''}`}>
                      <figcaption className="mb-4 font-display text-lg font-semibold">{f.title}</figcaption>
                      <img
                        src={f.src}
                        alt={f.title}
                        loading="lazy"
                        className="mx-auto h-auto max-w-full rounded-2xl bg-white p-3"
                      />
                    </figure>
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {tab === 'conflicts' && (
          <>
            <PageTitle title="Where the sources disagree">
              Found by hand in live NUTECH sources on {conflictsData.date_audited}. The prototype favours the Fall 2027
              admissions page. It does not yet detect conflicts by itself.
            </PageTitle>

            <section className="glass overflow-hidden">
              <div className="relative overflow-x-auto p-2 sm:p-4">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Admissions page (Fall 2027)</th>
                      <th>Fee page (2025)</th>
                      <th>Prospectus 2026</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {conflictsData.conflicts.map((c) => {
                      const differs = sourcesDiffer(c);
                      return (
                        <tr key={c.item}>
                          <td className="font-semibold">{c.item}</td>
                          <td className="font-semibold text-accent">{c.admissions_fall_2027}</td>
                          <td className="text-ink/80">{c.fee_structure_2025}</td>
                          <td className="text-ink/80">{c.prospectus_2026}</td>
                          <td>
                            {differs ? (
                              <Badge tone="bad">
                                <XCircle className="h-3.5 w-3.5" aria-hidden /> Conflict
                              </Badge>
                            ) : (
                              <Badge tone="good">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Matches
                              </Badge>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <ul className="list-disc space-y-2 border-t border-ink/10 py-6 pl-11 pr-6 text-sm leading-relaxed text-ink/80">
                {conflictsData.extra_notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </section>

            <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
              <div className="glass p-5">
                <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-semibold">
                  <BookOpen className="h-5 w-5 text-accent" aria-hidden /> {docsList.length} source documents
                </h2>
                <div className="space-y-2">
                  {docsList.map((d) => (
                    <button
                      key={d.name}
                      type="button"
                      onClick={() => setSelectedDoc(d.name)}
                      aria-pressed={selectedDoc === d.name}
                      className={`w-full rounded-2xl border p-3.5 text-left transition-colors ${
                        selectedDoc === d.name
                          ? 'border-accent bg-accent/10'
                          : 'border-ink/10 bg-white hover:bg-accent/5'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2 text-sm font-semibold">
                        <span className="truncate">{d.name}.txt</span>
                        <span className="shrink-0 text-xs font-normal text-ink/70">
                          {(d.bytes / 1024).toFixed(1)} KB
                        </span>
                      </span>
                      <span className="mt-1 line-clamp-2 text-xs text-ink/70">{d.preview}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="glass p-5 lg:sticky lg:top-28 lg:col-span-2">
                <h2 className="mb-4 font-display text-xl font-semibold">
                  {selectedDoc ? `${selectedDoc}.txt` : 'Document text'}
                </h2>
                {selectedDoc ? (
                  <pre
                    key={selectedDoc}
                    tabIndex={0}
                    className="glass-inset max-h-[65vh] overflow-auto whitespace-pre-wrap p-5 font-mono text-xs leading-relaxed text-ink/80"
                  >
                    {engineState?.docs[selectedDoc] ?? ''}
                  </pre>
                ) : (
                  <p className="glass-inset p-10 text-center text-sm text-ink/80">
                    Choose a document to read the exact text both systems search.
                  </p>
                )}
              </div>
            </section>
          </>
        )}

        {evalData && (
          <footer className="pt-6 text-center text-sm text-ink/70">
            {evalData.meta.corpus_docs.length} official documents, {evalData.meta.clean_chunks} structure-aware chunks,{' '}
            {evalData.meta.naive_chunks} baseline chunks
          </footer>
        )}
      </main>
    </div>
  );
}
