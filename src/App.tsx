import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  FileText,
  Scale,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';

interface EvalRow {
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

interface EvalSummary {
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

interface CategoryStats {
  n: number;
  naive1: number;
  naive3: number;
  proto1: number;
  proto3: number;
}

interface EvalResponse {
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
  cat_order: string[];
  cat_label: Record<string, string>;
}

interface QueryHit {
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

interface LiveQuerySystemResult {
  query_tokens: string[];
  top_k: QueryHit[];
  abstained: boolean;
  abstention_reason: string | null;
  top1_coverage: number;
  answer_type_ok: boolean;
  threshold: number | null;
  recency_weight: number | null;
}

interface ConflictRecord {
  item: string;
  category: 'fee' | 'documents' | 'eligibility';
  admissions_fall_2027: string;
  fee_structure_2025: string;
  prospectus_2026: string;
  keywords: string[];
  note: string;
}

interface LiveQueryResult {
  question: string;
  naive: LiveQuerySystemResult;
  proto: LiveQuerySystemResult;
  potential_conflicts: ConflictRecord[];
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

function pct(a: number, b: number): string {
  return b ? `${((100 * a) / b).toFixed(1)}%` : '-';
}

export default function App() {
  const [tab, setTab] = useState<TabKey>('inspector');
  const [threshold, setThreshold] = useState(0.35);
  const [recencyWeight, setRecencyWeight] = useState(1.2);

  // Live query state
  const [queryInput, setQueryInput] = useState(SAMPLE_QUERIES[0]);
  const [queryResult, setQueryResult] = useState<LiveQueryResult | null>(null);
  const [queryLoading, setQueryLoading] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);

  // Evaluation state
  const [evalData, setEvalData] = useState<EvalResponse | null>(null);
  const [evalLoading, setEvalLoading] = useState(false);
  const [catFilter, setCatFilter] = useState('all');

  // Conflicts & corpus state
  const [conflictsData, setConflictsData] = useState<ConflictsResponse | null>(null);
  const [docsList, setDocsList] = useState<CorpusDocMeta[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<string | null>(null);
  const [selectedDocText, setSelectedDocText] = useState<string>('');
  const [docLoading, setDocLoading] = useState(false);

  const runQuery = useCallback(
    async (text: string, th = threshold, rw = recencyWeight) => {
      const q = text.trim();
      if (!q) return;
      setQueryLoading(true);
      setQueryError(null);
      try {
        const res = await fetch('/api/query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: q, topk: 3, threshold: th, recencyWeight: rw }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Query failed');
        setQueryResult(data as LiveQueryResult);
      } catch (err) {
        setQueryError(err instanceof Error ? err.message : 'Unable to execute retrieval query.');
      } finally {
        setQueryLoading(false);
      }
    },
    [threshold, recencyWeight],
  );

  const fetchEval = useCallback(async (th = threshold, rw = recencyWeight) => {
    setEvalLoading(true);
    try {
      const res = await fetch(`/api/eval?threshold=${th}&recencyWeight=${rw}`);
      if (!res.ok) throw new Error('Evaluation failed');
      const data = (await res.json()) as EvalResponse;
      setEvalData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setEvalLoading(false);
    }
  }, [threshold, recencyWeight]);

  useEffect(() => {
    void runQuery(SAMPLE_QUERIES[0], 0.35, 1.2);
    void fetchEval(0.35, 1.2);
    void (async () => {
      try {
        const [cRes, dRes] = await Promise.all([fetch('/api/conflicts'), fetch('/api/docs')]);
        if (cRes.ok) setConflictsData((await cRes.json()) as ConflictsResponse);
        if (dRes.ok) {
          const dd = (await dRes.json()) as { docs: CorpusDocMeta[] };
          setDocsList(dd.docs);
        }
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  const loadDoc = async (name: string) => {
    setSelectedDoc(name);
    setDocLoading(true);
    try {
      const res = await fetch(`/api/docs/${encodeURIComponent(name)}`);
      if (res.ok) {
        const data = (await res.json()) as { name: string; text: string };
        setSelectedDocText(data.text);
      }
    } finally {
      setDocLoading(false);
    }
  };

  const applyParams = () => {
    void fetchEval(threshold, recencyWeight);
    if (queryInput.trim()) void runQuery(queryInput, threshold, recencyWeight);
  };

  const renderRowStatus = (nr: EvalRow, pr: EvalRow) => {
    if (nr.unanswerable) {
      return {
        naiveLabel: 'answered (no refusal)',
        naiveClass: 'text-rose-700 bg-rose-50 border-rose-200',
        protoLabel: pr.abstained ? 'refused (correct)' : 'answered (wrong)',
        protoClass: pr.abstained
          ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
          : 'text-rose-700 bg-rose-50 border-rose-200',
      };
    }
    const naiveLabel = nr.supported_at_1 ? 'supported' : nr.supported_at_3 ? 'only in top-3' : 'missed';
    const naiveClass = nr.supported_at_1
      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
      : nr.supported_at_3
        ? 'text-amber-700 bg-amber-50 border-amber-200'
        : 'text-rose-700 bg-rose-50 border-rose-200';
    let protoLabel = 'missed';
    let protoClass = 'text-rose-700 bg-rose-50 border-rose-200';
    if (pr.abstained) {
      protoLabel = 'refused (wrong)';
    } else if (pr.supported_at_1) {
      protoLabel = 'supported';
      protoClass = 'text-emerald-700 bg-emerald-50 border-emerald-200';
    } else if (pr.supported_at_3) {
      protoLabel = 'only in top-3';
      protoClass = 'text-amber-700 bg-amber-50 border-amber-200';
    }
    return { naiveLabel, naiveClass, protoLabel, protoClass };
  };

  const filteredPairs =
    evalData?.naive_rows
      .map((nr, idx) => ({ nr, pr: evalData.proto_rows[idx] }))
      .filter(({ nr }) => catFilter === 'all' || nr.category === catFilter) ?? [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-[#1F4E79] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">
              NUTECH Admissions QA — Retrieval Evaluation Workbench
            </h1>
            <p className="text-sm text-blue-100 mt-1">
              Naive flat-chunk BM25 baseline vs. Table-aware prototype v1 (English &amp; Roman Urdu)
            </p>
          </div>
          {evalData && (
            <div className="flex flex-wrap gap-3 text-xs">
              <div className="bg-white/10 border border-white/20 rounded px-3 py-1.5">
                <span className="text-blue-200">Corpus:</span>{' '}
                <span className="font-semibold">{evalData.meta.corpus_docs.length} docs</span>
              </div>
              <div className="bg-white/10 border border-white/20 rounded px-3 py-1.5">
                <span className="text-blue-200">Naive chunks:</span>{' '}
                <span className="font-semibold">{evalData.meta.naive_chunks}</span>
              </div>
              <div className="bg-white/10 border border-white/20 rounded px-3 py-1.5">
                <span className="text-blue-200">Table-aware chunks:</span>{' '}
                <span className="font-semibold">{evalData.meta.clean_chunks}</span>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Caveat Banner */}
      <div className="bg-amber-50 border-b border-amber-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-start gap-2 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <p>
            <strong>Preliminary retrieval-only evaluation (no LLM generation):</strong> measures whether retrieved
            chunks contain reference evidence on 20 hand-written questions (18 answerable, 2 unanswerable; English +
            2 Roman Urdu). Prototype stopwords, expansion glossary, recency prior, and abstention threshold were tuned
            in-sample and must be re-checked on a held-out real-question benchmark.
          </p>
        </div>
      </div>

      {/* Navigation & Parameter Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 py-2.5">
          <nav className="flex flex-wrap gap-1.5">
            {[
              { id: 'inspector' as TabKey, label: 'Live Retrieval Inspector', icon: Search },
              { id: 'benchmark' as TabKey, label: '20-Question Benchmark', icon: BarChart3 },
              { id: 'conflicts' as TabKey, label: 'Source Conflicts & Corpus', icon: Scale },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1F4E79] text-white'
                      : 'text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
            <span className="inline-flex items-center gap-1 font-medium text-slate-600">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Prototype params:
            </span>
            <label className="flex items-center gap-2">
              <span>Abstention cov ≥ {threshold.toFixed(2)}</span>
              <input
                type="range"
                min={0}
                max={0.8}
                step={0.01}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-24 accent-[#1F4E79]"
              />
            </label>
            <label className="flex items-center gap-2">
              <span>Fall 2027 weight {recencyWeight.toFixed(2)}×</span>
              <input
                type="range"
                min={1.0}
                max={1.6}
                step={0.05}
                value={recencyWeight}
                onChange={(e) => setRecencyWeight(Number(e.target.value))}
                className="w-20 accent-[#1F4E79]"
              />
            </label>
            <button
              onClick={applyParams}
              className="px-2.5 py-1.5 rounded bg-slate-900 text-white hover:bg-slate-700 font-medium cursor-pointer"
            >
              Re-run
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {tab === 'inspector' && (
          <>
            <section className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
              <h2 className="text-base font-semibold text-slate-900 mb-3">
                Compare Retrieval Side-by-Side (BM25)
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runQuery(queryInput);
                }}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="text"
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder="Enter an English or Roman Urdu admissions question..."
                  className="flex-1 rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F4E79]"
                />
                <button
                  type="submit"
                  disabled={queryLoading}
                  className="inline-flex items-center justify-center gap-2 bg-[#1F4E79] hover:bg-[#163a5a] text-white px-5 py-2.5 rounded-md text-sm font-medium disabled:opacity-60 cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  {queryLoading ? 'Running...' : 'Retrieve Evidence'}
                </button>
              </form>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {SAMPLE_QUERIES.map((sq) => (
                  <button
                    key={sq}
                    type="button"
                    onClick={() => {
                      setQueryInput(sq);
                      void runQuery(sq);
                    }}
                    className="text-xs px-2.5 py-1 rounded border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 text-slate-700 text-left cursor-pointer"
                  >
                    {sq}
                  </button>
                ))}
              </div>
              {queryError && <p className="mt-3 text-sm text-rose-700">{queryError}</p>}
            </section>

            {queryResult && (
              <>
                {queryResult.potential_conflicts.length > 0 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start gap-2.5">
                      <Scale className="w-4 h-4 text-[#1F4E79] shrink-0 mt-0.5" />
                      <div className="space-y-2 text-xs text-slate-800 w-full">
                        <p className="font-semibold text-[#1F4E79]">
                          Corpus Audit Note — Known source conflicts related to this query
                        </p>
                        <p className="text-slate-600">
                          Shown from the 30 Dec 2026 manual conflict audit (runtime conflict-flagging in the answer
                          generator is the next milestone).
                        </p>
                        <div className="overflow-x-auto">
                          <table className="min-w-full text-left border border-blue-200 bg-white rounded">
                            <thead className="bg-blue-100/70 text-slate-700">
                              <tr>
                                <th className="px-3 py-1.5 font-medium">Item</th>
                                <th className="px-3 py-1.5 font-medium">Admissions (Fall 2027)</th>
                                <th className="px-3 py-1.5 font-medium">Fee Page (2025)</th>
                                <th className="px-3 py-1.5 font-medium">Prospectus 2026</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-blue-100">
                              {queryResult.potential_conflicts.map((c) => (
                                <tr key={c.item}>
                                  <td className="px-3 py-1.5 font-medium">{c.item}</td>
                                  <td className="px-3 py-1.5">{c.admissions_fall_2027}</td>
                                  <td className="px-3 py-1.5">{c.fee_structure_2025}</td>
                                  <td className="px-3 py-1.5">{c.prospectus_2026}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Naive Column */}
                  <section className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-xs">
                    <div className="bg-slate-100 border-b border-slate-200 px-5 py-3.5 flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">Naive Flat-Chunk Baseline</h3>
                        <p className="text-xs text-slate-600">
                          600-char flat chunks · No expansion · No recency prior · No abstention
                        </p>
                      </div>
                      <span className="text-xs font-medium px-2.5 py-1 rounded bg-slate-200 text-slate-700">
                        Always answers
                      </span>
                    </div>
                    <div className="p-4 space-y-3">
                      <div className="text-xs text-slate-600">
                        <span className="font-medium">Tokens:</span>{' '}
                        {queryResult.naive.query_tokens.length > 0
                          ? queryResult.naive.query_tokens.join(', ')
                          : '(none)'}
                      </div>
                      {queryResult.naive.top_k.map((hit) => (
                        <div key={hit.rank} className="border border-slate-200 rounded-md p-3 bg-slate-50/70">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                            <span className="font-semibold text-slate-800">
                              #{hit.rank} · {hit.meta}
                            </span>
                            <span className="text-slate-600">
                              BM25 {hit.score.toFixed(2)} · cov {hit.coverage.toFixed(3)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">{hit.text}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Prototype Column */}
                  <section className="bg-white rounded-lg border border-[#1F4E79]/30 overflow-hidden shadow-xs">
                    <div className="bg-[#1F4E79]/5 border-b border-[#1F4E79]/20 px-5 py-3.5 flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#1F4E79]">Table-Aware Prototype v1</h3>
                        <p className="text-xs text-slate-600">
                          Section + row chunks · Roman Urdu glossary · Fall 2027 weight {recencyWeight.toFixed(2)}×
                        </p>
                      </div>
                      {queryResult.proto.abstained ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded bg-rose-100 text-rose-800 border border-rose-200 shrink-0">
                          <ShieldAlert className="w-3.5 h-3.5" /> Abstained (Refuse)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Grounded Top-1
                        </span>
                      )}
                    </div>
                    <div className="p-4 space-y-3">
                      <div className="text-xs text-slate-600 space-y-1">
                        <div>
                          <span className="font-medium">Expanded tokens:</span>{' '}
                          {queryResult.proto.query_tokens.length > 0
                            ? queryResult.proto.query_tokens.join(', ')
                            : '(none)'}
                        </div>
                        <div className="flex flex-wrap gap-4">
                          <span>
                            Top-1 coverage: <strong>{queryResult.proto.top1_coverage.toFixed(3)}</strong> (threshold ≥{' '}
                            {threshold.toFixed(2)})
                          </span>
                          <span>
                            Answer-type check:{' '}
                            <strong
                              className={queryResult.proto.answer_type_ok ? 'text-emerald-700' : 'text-rose-700'}
                            >
                              {queryResult.proto.answer_type_ok ? 'PASS' : 'FAIL'}
                            </strong>
                          </span>
                        </div>
                      </div>

                      {queryResult.proto.abstained && (
                        <div className="rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
                          <strong>Calibrated Refusal:</strong> {queryResult.proto.abstention_reason} Recommended action:
                          hand off to the NUTECH Admissions Office rather than returning unsupported evidence.
                        </div>
                      )}

                      {queryResult.proto.top_k.map((hit) => (
                        <div
                          key={hit.rank}
                          className={`border rounded-md p-3 ${
                            hit.rank === 1 && !queryResult.proto.abstained
                              ? 'border-[#1F4E79]/40 bg-blue-50/40'
                              : 'border-slate-200 bg-slate-50/70'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                            <span className="font-semibold text-slate-900">
                              #{hit.rank} · {hit.meta}
                            </span>
                            <span className="text-slate-600">
                              BM25 {hit.score.toFixed(2)}
                              {hit.weight_applied !== 1 ? ` (raw ${hit.raw_score.toFixed(2)} × ${hit.weight_applied.toFixed(2)})` : ''}{' '}
                              · cov {hit.coverage.toFixed(3)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">{hit.text}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </>
            )}
          </>
        )}

        {tab === 'benchmark' && (
          <div className="space-y-6">
            {evalLoading && !evalData ? (
              <p className="text-sm text-slate-600">Running 20-question retrieval evaluation...</p>
            ) : (
              evalData && (
                <>
                  {/* Headline Metric Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      {
                        label: 'Overall Retrieval Score (n=20)',
                        naive: `${evalData.naive_summary.overall_correct}/20 (${pct(evalData.naive_summary.overall_correct, 20)})`,
                        proto: `${evalData.proto_summary.overall_correct}/20 (${pct(evalData.proto_summary.overall_correct, 20)})`,
                      },
                      {
                        label: 'Evidence in Top-1 (n=18)',
                        naive: `${evalData.naive_summary.supported_at_1}/18 (${pct(evalData.naive_summary.supported_at_1, 18)})`,
                        proto: `${evalData.proto_summary.supported_at_1}/18 (${pct(evalData.proto_summary.supported_at_1, 18)})`,
                      },
                      {
                        label: 'Evidence in Top-3 (n=18)',
                        naive: `${evalData.naive_summary.supported_at_3}/18 (${pct(evalData.naive_summary.supported_at_3, 18)})`,
                        proto: `${evalData.proto_summary.supported_at_3}/18 (${pct(evalData.proto_summary.supported_at_3, 18)})`,
                      },
                      {
                        label: 'Correct Refusals (n=2)',
                        naive: `${evalData.naive_summary.unanswerable_correct_refusals}/2 (${pct(evalData.naive_summary.unanswerable_correct_refusals, 2)})`,
                        proto: `${evalData.proto_summary.unanswerable_correct_refusals}/2 (${pct(evalData.proto_summary.unanswerable_correct_refusals, 2)})`,
                      },
                    ].map((card) => (
                      <div key={card.label} className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
                        <div className="text-xs font-medium text-slate-500">{card.label}</div>
                        <div className="mt-2 flex items-baseline justify-between gap-2">
                          <div>
                            <div className="text-[11px] uppercase text-slate-400">Naive</div>
                            <div className="text-sm font-semibold text-slate-600">{card.naive}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-[11px] uppercase text-[#1F4E79]">Prototype v1</div>
                            <div className="text-lg font-bold text-[#1F4E79]">{card.proto}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Category Breakdown */}
                  <section className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
                    <h2 className="text-base font-semibold text-slate-900 mb-3">
                      Accuracy by Question Category (evidence in top-1 chunk)
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {evalData.cat_order.map((cat) => {
                        const stats = evalData.categories[cat];
                        if (!stats) return null;
                        const naivePct = stats.n ? (100 * stats.naive1) / stats.n : 0;
                        const protoPct = stats.n ? (100 * stats.proto1) / stats.n : 0;
                        return (
                          <div key={cat} className="border border-slate-200 rounded-md p-3">
                            <div className="flex items-center justify-between text-xs mb-2">
                              <span className="font-semibold text-slate-800">
                                {evalData.cat_label[cat] || cat} (n={stats.n})
                              </span>
                              <span className="text-slate-500">Top-3: {stats.proto3}/{stats.n}</span>
                            </div>
                            <div className="space-y-1.5 text-[11px]">
                              <div className="flex items-center gap-2">
                                <span className="w-12 text-slate-500">Naive</span>
                                <div className="flex-1 bg-slate-100 h-2.5 rounded overflow-hidden">
                                  <div className="bg-slate-400 h-full" style={{ width: `${naivePct}%` }} />
                                </div>
                                <span className="w-8 text-right">{stats.naive1}/{stats.n}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="w-12 text-[#1F4E79] font-medium">Proto</span>
                                <div className="flex-1 bg-slate-100 h-2.5 rounded overflow-hidden">
                                  <div className="bg-[#1F4E79] h-full" style={{ width: `${protoPct}%` }} />
                                </div>
                                <span className="w-8 text-right font-medium">{stats.proto1}/{stats.n}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Per-Question Failure Table */}
                  <section className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-xs">
                    <div className="px-5 py-3.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <h2 className="text-base font-semibold text-slate-900">Per-Question Failure Table</h2>
                      <select
                        value={catFilter}
                        onChange={(e) => setCatFilter(e.target.value)}
                        className="text-xs border border-slate-300 rounded px-2.5 py-1.5 bg-white"
                      >
                        <option value="all">All categories (20)</option>
                        {[...evalData.cat_order, 'unanswerable'].map((cat) => (
                          <option key={cat} value={cat}>
                            {evalData.cat_label[cat] || cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="min-w-full text-xs text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                          <tr>
                            <th className="px-3 py-2.5 font-semibold">ID</th>
                            <th className="px-3 py-2.5 font-semibold">Category</th>
                            <th className="px-3 py-2.5 font-semibold">Question</th>
                            <th className="px-3 py-2.5 font-semibold">Naive Top-1</th>
                            <th className="px-3 py-2.5 font-semibold">Naive Failure Mode</th>
                            <th className="px-3 py-2.5 font-semibold">Prototype Top-1</th>
                            <th className="px-3 py-2.5 font-semibold text-right">Cov</th>
                            <th className="px-3 py-2.5 font-semibold">Inspect</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredPairs.map(({ nr, pr }) => {
                            const status = renderRowStatus(nr, pr);
                            return (
                              <tr key={nr.id} className="hover:bg-slate-50 align-top">
                                <td className="px-3 py-2.5 font-semibold whitespace-nowrap">
                                  {nr.id}
                                  {nr.conflict && (
                                    <span className="ml-1 text-[10px] px-1 py-0.5 rounded bg-blue-100 text-[#1F4E79]">
                                      conflict
                                    </span>
                                  )}
                                </td>
                                <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">
                                  {evalData.cat_label[nr.category] || nr.category}
                                </td>
                                <td className="px-3 py-2.5 max-w-xs text-slate-800">{nr.question}</td>
                                <td className="px-3 py-2.5 whitespace-nowrap">
                                  <span className={`inline-block px-2 py-0.5 rounded border text-[11px] font-medium ${status.naiveClass}`}>
                                    {status.naiveLabel}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5 max-w-xs text-slate-600">{nr.naive_failure_mode || '-'}</td>
                                <td className="px-3 py-2.5 whitespace-nowrap">
                                  <span className={`inline-block px-2 py-0.5 rounded border text-[11px] font-medium ${status.protoClass}`}>
                                    {status.protoLabel}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5 text-right font-mono text-slate-700">
                                  {pr.top1_cov.toFixed(2)}
                                </td>
                                <td className="px-3 py-2.5">
                                  <button
                                    onClick={() => {
                                      setQueryInput(nr.question);
                                      setTab('inspector');
                                      void runQuery(nr.question);
                                    }}
                                    className="text-[#1F4E79] hover:underline font-medium cursor-pointer"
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

                  {/* Repository Generated Figures */}
                  <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
                      <h3 className="text-sm font-semibold text-slate-800 mb-2">
                        Generated Figure: Overall Comparison
                      </h3>
                      <img
                        src="/assets/fig_overall.png"
                        alt="Overall preliminary retrieval evaluation comparison"
                        className="w-full h-auto rounded border border-slate-100"
                      />
                    </div>
                    <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
                      <h3 className="text-sm font-semibold text-slate-800 mb-2">
                        Generated Figure: Accuracy by Category
                      </h3>
                      <img
                        src="/assets/fig_category_accuracy.png"
                        alt="Category accuracy preliminary retrieval evaluation"
                        className="w-full h-auto rounded border border-slate-100"
                      />
                    </div>
                  </section>

                  <section className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
                    <h3 className="text-sm font-semibold text-slate-800 mb-2">System Workflow Diagram</h3>
                    <img
                      src="/assets/admissions_qa_system_workflow.png"
                      alt="Admissions QA System Workflow"
                      className="max-w-full h-auto mx-auto rounded border border-slate-100"
                    />
                  </section>
                </>
              )
            )}
          </div>
        )}

        {tab === 'conflicts' && (
          <div className="space-y-6">
            {conflictsData && (
              <section className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Document Conflicts Found in Live NUTECH Sources ({conflictsData.date_audited})
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">{conflictsData.note}</p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-xs text-left border border-slate-200">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                      <tr>
                        <th className="px-3 py-2.5 font-semibold">Item</th>
                        <th className="px-3 py-2.5 font-semibold">Admissions Page (Fall 2027)</th>
                        <th className="px-3 py-2.5 font-semibold">Fee-Structure Page (2025)</th>
                        <th className="px-3 py-2.5 font-semibold">Prospectus 2026 (PDF p.67)</th>
                        <th className="px-3 py-2.5 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {conflictsData.conflicts.map((c) => {
                        const differs =
                          c.admissions_fall_2027 !== c.fee_structure_2025.replace(/ \(USD.*\)/, '') &&
                          c.admissions_fall_2027 !== c.prospectus_2026.replace(/ \(USD.*\)/, '');
                        return (
                          <tr key={c.item} className="hover:bg-slate-50">
                            <td className="px-3 py-2.5 font-medium text-slate-900">{c.item}</td>
                            <td className="px-3 py-2.5 font-semibold text-[#1F4E79]">{c.admissions_fall_2027}</td>
                            <td className="px-3 py-2.5 text-slate-700">{c.fee_structure_2025}</td>
                            <td className="px-3 py-2.5 text-slate-700">{c.prospectus_2026}</td>
                            <td className="px-3 py-2.5">
                              {differs ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-medium">
                                  <XCircle className="w-3 h-3" /> Conflict
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-medium">
                                  <CheckCircle2 className="w-3 h-3" /> Matches
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <ul className="list-disc list-inside text-xs text-slate-700 space-y-1">
                  {conflictsData.extra_notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* Corpus Browser */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
                <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#1F4E79]" /> Extracted Corpus ({docsList.length} files)
                </h3>
                <div className="space-y-2">
                  {docsList.map((d) => (
                    <button
                      key={d.name}
                      onClick={() => void loadDoc(d.name)}
                      className={`w-full text-left p-2.5 rounded-md border text-xs transition-colors cursor-pointer ${
                        selectedDoc === d.name
                          ? 'bg-blue-50 border-[#1F4E79] text-[#1F4E79]'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-800'
                      }`}
                    >
                      <div className="font-semibold flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 truncate">
                          <FileText className="w-3.5 h-3.5 shrink-0" />
                          {d.name}.txt
                        </span>
                        <span className="text-[11px] font-normal text-slate-500 shrink-0">
                          {(d.bytes / 1024).toFixed(1)} KB
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 line-clamp-2">{d.preview}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-2 bg-white rounded-lg border border-slate-200 p-4 shadow-xs flex flex-col">
                <h3 className="text-sm font-semibold text-slate-900 mb-3">
                  {selectedDoc ? `Document Preview: extracted/${selectedDoc}.txt` : 'Select a corpus document to inspect'}
                </h3>
                {docLoading ? (
                  <p className="text-xs text-slate-500">Loading document...</p>
                ) : selectedDoc ? (
                  <pre className="text-[11px] font-mono bg-slate-50 border border-slate-200 rounded p-3 overflow-auto max-h-[540px] whitespace-pre-wrap leading-relaxed text-slate-800">
                    {selectedDocText}
                  </pre>
                ) : (
                  <div className="border border-dashed border-slate-300 rounded-md p-8 text-center text-xs text-slate-500">
                    Click any extracted document on the left to inspect the exact text indexed by both retrieval systems.
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
