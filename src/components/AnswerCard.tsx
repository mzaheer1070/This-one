import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, KeyRound, RefreshCw, ShieldAlert, Sparkles } from 'lucide-react';
import type { LiveQueryResult } from '../lib/evalCore';

interface AnswerPayload {
  refused: boolean;
  answer: string;
  model: string | null;
  unverified_numbers: string[];
}

type Service = { state: 'checking' | 'offline' } | { state: 'ready' | 'no_key'; model: string };

type AnswerState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'done'; data: AnswerPayload }
  | { kind: 'error'; message: string };

interface Props {
  result: LiveQueryResult;
  /** False for the sample shown on first load, so opening the page never spends API credit. */
  autoAnswer: boolean;
  defaultThreshold: number;
  onUseDefaultThreshold: () => void;
}

function showEvidence(rank: number) {
  const el = document.getElementById(`evidence-${rank}`);
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el?.focus({ preventScroll: true });
}

function AnswerText({ text }: { text: string }) {
  return (
    <p className="whitespace-pre-wrap text-base leading-relaxed text-ink sm:text-lg">
      {text.split(/(\[\d+\])/g).map((part, i) => {
        const match = /^\[(\d+)\]$/.exec(part);
        if (!match) return part;
        const rank = Number(match[1]);
        return (
          <button
            key={i}
            type="button"
            onClick={() => showEvidence(rank)}
            aria-label={`Show evidence ${rank}`}
            className="mx-0.5 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-ink/10 px-1.5 align-middle text-xs font-semibold hover:bg-ink/15"
          >
            {rank}
          </button>
        );
      })}
    </p>
  );
}

export default function AnswerCard({ result, autoAnswer, defaultThreshold, onUseDefaultThreshold }: Props) {
  const [service, setService] = useState<Service>({ state: 'checking' });
  const [answer, setAnswer] = useState<AnswerState>({ kind: 'idle' });
  const controller = useRef<AbortController | null>(null);

  const checkService = useCallback(async () => {
    try {
      const res = await fetch('./api/answer/status');
      if (!res.ok) throw new Error('unavailable');
      const body = (await res.json()) as { configured: boolean; model: string };
      setService({ state: body.configured ? 'ready' : 'no_key', model: body.model });
    } catch {
      // Static hosting (GitHub Pages) has no API server.
      setService({ state: 'offline' });
    }
  }, []);

  useEffect(() => {
    void checkService();
  }, [checkService]);

  const generate = useCallback(async () => {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setAnswer({ kind: 'loading' });
    try {
      const res = await fetch('./api/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Same settings as the evidence on screen, even if a slider has moved since.
        body: JSON.stringify({
          question: result.question,
          threshold: result.proto.threshold,
          recencyWeight: result.proto.recency_weight,
        }),
        signal: current.signal,
      });
      const body = (await res.json()) as AnswerPayload & { error?: string };
      if (current.signal.aborted) return;
      setAnswer(
        res.ok ? { kind: 'done', data: body } : { kind: 'error', message: body.error ?? 'Could not write an answer.' },
      );
    } catch {
      if (!current.signal.aborted) {
        setAnswer({ kind: 'error', message: 'Could not reach the app server. Check that it is running.' });
      }
    }
  }, [result]);

  const refused = result.proto.abstained;
  // The documents do match; only a raised slider is blocking the answer.
  const blockedBySetting =
    refused &&
    result.proto.answer_type_ok &&
    (result.proto.threshold ?? 0) > defaultThreshold &&
    result.proto.top1_coverage >= defaultThreshold;
  const ready = service.state === 'ready';

  // A new retrieval result replaces the old answer. Slider moves alone do not trigger a call.
  const latestGenerate = useRef(generate);
  latestGenerate.current = generate;
  useEffect(() => {
    setAnswer({ kind: 'idle' });
    if (ready && autoAnswer && !refused) void latestGenerate.current();
    return () => controller.current?.abort();
  }, [result, ready, autoAnswer, refused]);

  return (
    <section className="glass p-6 sm:p-8" aria-live="polite">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
          <Sparkles className="h-5 w-5 text-accent" aria-hidden /> Answer
        </h2>
        {!refused && answer.kind === 'done' && (
          <span className="text-xs text-ink/70">Written by {answer.data.model} on Groq</span>
        )}
      </div>
      <p className="mb-4 text-sm text-ink/80">{result.question}</p>

      {blockedBySetting ? (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-base leading-relaxed">
            Your “Refuse below coverage” setting of {result.proto.threshold?.toFixed(2)} is blocking this answer. The
            best match scored {result.proto.top1_coverage.toFixed(2)}, and the default only needs{' '}
            {defaultThreshold.toFixed(2)}.
          </p>
          <button type="button" onClick={onUseDefaultThreshold} className="btn-glow shrink-0 px-5 py-2.5 text-sm">
            Use default setting
          </button>
        </div>
      ) : refused || (answer.kind === 'done' && answer.data.refused) ? (
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-rose-700" aria-hidden />
          <p className="text-base leading-relaxed sm:text-lg">
            The official documents don’t support an answer to this. Please contact the NUTECH Admissions Office.
          </p>
        </div>
      ) : service.state === 'checking' ? (
        <p className="text-sm text-ink/70">Checking the answer service…</p>
      ) : service.state === 'offline' ? (
        <p className="text-sm text-ink/80">
          Written answers need the app server. This page is running without it, so only the evidence below is available.
        </p>
      ) : service.state === 'no_key' ? (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-3 text-sm leading-relaxed text-ink/80">
            <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
            <span>
              Add your Groq key to the <code className="rounded bg-ink/10 px-1.5 py-0.5">.env</code> file in the
              project folder to get written answers. The evidence below works without it.
            </span>
          </p>
          <button type="button" onClick={() => void checkService()} className="btn-glow shrink-0 px-5 py-2.5 text-sm">
            Check again
          </button>
        </div>
      ) : answer.kind === 'loading' ? (
        <div className="space-y-3" role="status">
          <span className="sr-only">Writing an answer</span>
          <div className="h-4 w-11/12 animate-pulse rounded-full bg-ink/10" />
          <div className="h-4 w-4/5 animate-pulse rounded-full bg-ink/10" />
          <div className="h-4 w-1/2 animate-pulse rounded-full bg-ink/10" />
        </div>
      ) : answer.kind === 'error' ? (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-rose-700">{answer.message}</p>
          <button
            type="button"
            onClick={() => void generate()}
            className="btn-glow inline-flex items-center gap-2 px-5 py-2.5 text-sm"
          >
            <RefreshCw className="h-4 w-4" aria-hidden /> Try again
          </button>
        </div>
      ) : answer.kind === 'done' ? (
        <div className="space-y-4">
          <AnswerText text={answer.data.answer} />
          {answer.data.unverified_numbers.length > 0 && (
            <p className="flex items-start gap-2 text-sm text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              Not found in the evidence, so check before relying on it: {answer.data.unverified_numbers.join(', ')}
            </p>
          )}
          <p className="text-xs text-ink/70">
            AI-written from the evidence below. Confirm fees and dates with the Admissions Office.
          </p>
        </div>
      ) : (
        <button type="button" onClick={() => void generate()} className="btn-glow px-6 py-3 text-sm">
          Write an answer
        </button>
      )}
    </section>
  );
}
