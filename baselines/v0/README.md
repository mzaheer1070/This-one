# Admissions QA — v0 Naive Baseline (Frozen)

Permanent reference baseline for **NUTECH Admissions QA** (*BSCS FYP, CS-23A*).

> **Frozen rule:** Do **not** tune, patch, or optimize `v0`. Every later version (`v1`, `v1.5`, `v2.x`) compares against these exact outputs.

## What `v0` is
- **Corpus:** 9 official NUTECH extracted documents (`data/extracted/*.txt`, snapshot 30 Dec 2026)
- **Chunking:** flat `600`-character windows with `100`-character overlap (`step = 500`, chunks `< 30` chars skipped)
- **Tokenization:** lowercase regex `[a-z0-9]+(?:[,.][0-9]+)*%?`
- **Stopwords:** exact `STOP` list from `run_eval.py` (no Roman Urdu glossary expansion)
- **Retrieval:** plain BM25 (`k1 = 1.5`, `b = 0.75`), top-`3`, no recency weighting, no section metadata
- **Abstention:** none (always returns an answer; unanswerable queries count as false answers)
- **Generation:** none (zero-dependency Python standard library, retrieval-only)

## Frozen Pilot Results (`eval/questions.json`, `n = 20`)

| Metric | Result |
|---|---:|
| Flat chunks | `481` |
| Overall combined | `5/20` (`25.0%`) |
| Support@1 (answerable) | `5/18` (`27.8%`) |
| Support@3 (answerable) | `9/18` (`50.0%`) |
| Correct refusals (unanswerable) | `0/2` (`0.0%`) |

**Caveat:** These are **in-sample, retrieval-only, no-LLM** pilot results on 20 hand-written questions. They are a reference baseline, not a held-out benchmark or generated-answer accuracy score.

## Reproduce
From the repository root:

```bash
python3 baselines/v0/run_v0.py
```

Outputs generated in `baselines/v0/out/`:
- `v0_results.json` — metadata, summary, and full per-question retrieval rows
- `v0_results.csv` — spreadsheet-friendly per-question table
- `v0_summary.json` — compact frozen summary numbers

## Push & Tag `v0` in Git
Run these commands from your local cloned repository (never stage or commit `.env`):

```bash
git status
git add baselines/v0/run_v0.py baselines/v0/README.md baselines/v0/out/v0_results.json baselines/v0/out/v0_results.csv baselines/v0/out/v0_summary.json
git commit -m "Add frozen v0 naive flat-chunk BM25 baseline"
git tag -a v0-baseline -m "Frozen v0 naive flat-chunk BM25 baseline (481 chunks, 5/20 pilot)"
git push origin HEAD
git push origin v0-baseline
```

## Team & Supervision
- **Official Supervisor:** Ma'am Amna Ikram — Department of Computer Science, NUTECH
- **Team:** Muhammad Zaheer (`F23605043`), Muhammad Moazzan (`F23605016`), Abdullah Iftikhar (`F23605042`)
