import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  CAT_LABEL,
  CAT_ORDER,
  DOCUMENT_CONFLICTS,
  getEngineState,
  runEvaluation,
  runLiveQuery,
} from './server/evalEngine.js';
import { AnswerError, answerQuestion, getAnswerStatus } from './server/answer.js';

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

app.use(express.json());

// Pre-warm corpus index once on boot
const state = getEngineState();

function clampNumber(raw: unknown, fallback: number, min: number, max: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

app.get('/api/eval', (req, res) => {
  try {
    const threshold = clampNumber(req.query.threshold, 0.35, 0, 1);
    const recencyWeight = clampNumber(req.query.recencyWeight, 1.2, 0.5, 3);
    const result = runEvaluation(threshold, recencyWeight);
    res.json({
      ...result,
      cat_order: CAT_ORDER,
      cat_label: CAT_LABEL,
    });
  } catch (err) {
    console.error('Error running evaluation:', err);
    res.status(500).json({ error: 'Failed to run retrieval evaluation.' });
  }
});

app.post('/api/query', (req, res) => {
  try {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    if (!question) {
      return res.status(400).json({ error: 'Please provide a non-empty question.' });
    }
    const topk = Math.round(clampNumber(req.body?.topk, 3, 1, 10));
    const threshold = clampNumber(req.body?.threshold, 0.35, 0, 1);
    const recencyWeight = clampNumber(req.body?.recencyWeight, 1.2, 0.5, 3);
    const result = runLiveQuery(question, topk, threshold, recencyWeight);
    res.json(result);
  } catch (err) {
    console.error('Error running live query:', err);
    res.status(500).json({ error: 'Failed to run retrieval query.' });
  }
});

app.get('/api/answer/status', (_req, res) => {
  res.json(getAnswerStatus());
});

app.post('/api/answer', async (req, res) => {
  const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
  if (!question || question.length > 500) {
    res.status(400).json({ code: 'bad_question', error: 'Please ask a question of 1 to 500 characters.' });
    return;
  }
  try {
    const threshold = clampNumber(req.body?.threshold, 0.35, 0, 1);
    const recencyWeight = clampNumber(req.body?.recencyWeight, 1.2, 0.5, 3);
    res.json(await answerQuestion(question, threshold, recencyWeight));
  } catch (err) {
    if (err instanceof AnswerError) {
      res.status(err.status).json({ code: err.code, error: err.message });
      return;
    }
    console.error('Error generating answer:', err);
    res.status(500).json({ code: 'internal', error: 'Failed to generate an answer.' });
  }
});

app.get('/api/conflicts', (_req, res) => {
  res.json({
    date_audited: '30 Dec 2026',
    note:
      'These conflicts were discovered manually in live NUTECH sources. Runtime conflict flagging is the next milestone; the current prototype uses a recency prior favoring the Fall 2027 admissions page.',
    conflicts: DOCUMENT_CONFLICTS,
    extra_notes: [
      'Attested photocopies: Fall 2027 admissions page says three (Admission, Registrar, Exam Office); Prospectus 2026 (PDF p.63) says four of each document.',
      'Eligibility: web admissions page lists Engineering SSC 50% + HSSC 60%; Prospectus 2026 (PDF p.62) shows 60% + 60% for engineering and (PDF p.64) says less than 60% in SSC is ineligible for any UG programme (50% for technology).',
    ],
  });
});

app.get('/api/docs', (_req, res) => {
  const docs = Object.entries(state.docs)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, text]) => ({
      name,
      bytes: Buffer.byteLength(text, 'utf-8'),
      lines: text.split(/\r?\n/).length,
      preview: text.slice(0, 220).replace(/\s+/g, ' ').trim(),
    }));
  res.json({ docs });
});

app.get('/api/docs/:name', (req, res) => {
  const name = req.params.name;
  if (!Object.prototype.hasOwnProperty.call(state.docs, name)) {
    return res.status(404).json({ error: 'Document not found.' });
  }
  res.json({ name, text: state.docs[name] });
});

// Serve static assets from public/ in both dev and prod
app.use('/assets', express.static(path.join(process.cwd(), 'public', 'assets')));

async function start() {
  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `[NUTECH Admissions QA Eval] Listening on http://0.0.0.0:${PORT} ` +
        `(naive chunks: ${state.naiveChunks.length}, table-aware chunks: ${state.cleanChunks.length}, integrity: ${state.integrityOk})`,
    );
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
