import fs from 'node:fs';
import path from 'node:path';
import {
  CAT_LABEL,
  CAT_ORDER,
  CONFLICTS_META,
  DOCUMENT_CONFLICTS,
  createEngineState,
  runEvaluationWithState,
  runLiveQueryWithState,
  type EngineState,
  type EvalQuestion,
  type EvalResult,
  type LiveQueryResult,
} from '../src/lib/evalCore.js';

export { CAT_LABEL, CAT_ORDER, CONFLICTS_META, DOCUMENT_CONFLICTS };

const ROOT_DIR = process.cwd();
const EXT_DIR = path.join(ROOT_DIR, 'extracted');
const EVAL_PATH = path.join(ROOT_DIR, 'eval', 'questions.json');

let cachedState: EngineState | null = null;

export function loadDocs(): Record<string, string> {
  const docs: Record<string, string> = {};
  const files = fs.readdirSync(EXT_DIR).filter((f) => f.endsWith('.txt')).sort();
  for (const file of files) {
    const stem = path.basename(file, '.txt');
    docs[stem] = fs.readFileSync(path.join(EXT_DIR, file), 'utf-8');
  }
  return docs;
}

export function loadQuestions(): EvalQuestion[] {
  return JSON.parse(fs.readFileSync(EVAL_PATH, 'utf-8')) as EvalQuestion[];
}

export function getEngineState(): EngineState {
  if (!cachedState) {
    cachedState = createEngineState(loadDocs(), loadQuestions());
  }
  return cachedState;
}

export function runEvaluation(threshold = 0.35, recencyWeight = 1.2): EvalResult {
  return runEvaluationWithState(getEngineState(), threshold, recencyWeight);
}

export function runLiveQuery(question: string, topk = 3, threshold = 0.35, recencyWeight = 1.2): LiveQueryResult {
  return runLiveQueryWithState(getEngineState(), question, topk, threshold, recencyWeight);
}
