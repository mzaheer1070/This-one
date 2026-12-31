"""Turn eval_results.json into a failure table and charts for the defence deck."""
from __future__ import annotations

import json
from collections import OrderedDict, defaultdict
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Patch

ROOT = Path(r"C:\.Z\Semester\Semester 7\FYP\AdmissionsQA")
OUT = ROOT / "out"
d = json.loads((OUT / "eval_results.json").read_text(encoding="utf-8"))
naive = d["naive_rows"]
proto = d["proto_rows"]

NAIVE_FAILURE_MODE = {
    "F1": "Boilerplate chunk; fee table split across a chunk boundary",
    "F2": "Section/navigation chunk; fee table not retrieved",
    "F3": "Stale 2025 / PG fee table returned; multi-row sum missing",
    "D1": "Generic prospectus admissions page; NUET-1 schedule row missed",
    "D2": "Generic prospectus page; date only in top-3",
    "D3": "Prospectus rules page; merit-list date missed",
    "E1": "Exam page returned; eligibility row only in top-3",
    "M1": "Boilerplate chunk; merit weightage table missed",
    "M2": "Formula only in top-3; no calculation step",
    "S1": "Scholarships page without criteria; scholarship rule missed",
    "DOC1": "Merit chunk returned; documents list missed; conflict invisible",
    "R1": "Wrong refund row (30/31 day row) returned",
    "U1": "No abstention: answers from a hostel facilities page that has no fee",
    "U2": "No abstention: returns an unrelated activities page",
    "RU2": "Wrong document (refund page) and stale fee; no Roman-Urdu handling",
}
CAT_ORDER = ["fee_table", "date", "eligibility", "merit", "scholarship", "documents", "refund", "programme", "roman_urdu"]
CAT_LABEL = {
    "fee_table": "Fee / table", "date": "Dates", "eligibility": "Eligibility", "merit": "Merit",
    "scholarship": "Scholarship", "documents": "Documents", "refund": "Refund", "programme": "Programme",
    "roman_urdu": "Roman Urdu", "unanswerable": "Unanswerable",
}

# ---- summary numbers -------------------------------------------------------
answerable = [r for r in naive if not r["unanswerable"]]
n_ans = len(answerable)
naive_sup1 = sum(1 for r in answerable if r["supported_at_1"])
naive_sup3 = sum(1 for r in answerable if r["supported_at_3"])
proto_sup1 = sum(1 for r in proto if (not r["unanswerable"]) and r["supported_at_1"])
proto_sup3 = sum(1 for r in proto if (not r["unanswerable"]) and r["supported_at_3"])
naive_ref = sum(1 for r in naive if r["unanswerable"] and r["correct"])
proto_ref = sum(1 for r in proto if r["unanswerable"] and r["correct"])
naive_ok = sum(1 for r in naive if r["correct"])
proto_ok = sum(1 for r in proto if r["correct"])
n_un = sum(1 for r in naive if r["unanswerable"])

summary = OrderedDict([
    ("Answerable questions", n_ans),
    ("Naive: evidence in top-1 chunk", naive_sup1),
    ("Naive: evidence in top-3 chunks", naive_sup3),
    ("Prototype: evidence in top-1 chunk", proto_sup1),
    ("Prototype: evidence in top-3 chunks", proto_sup3),
    ("Unanswerable questions", n_un),
    ("Naive: correct refusals", naive_ref),
    ("Prototype: correct refusals", proto_ref),
    ("Naive: fully correct (answered supported@1 or refused)", naive_ok),
    ("Prototype: fully correct (answered supported@1 or refused)", proto_ok),
])

# ---- category table --------------------------------------------------------
cats = defaultdict(lambda: {"n": 0, "naive1": 0, "naive3": 0, "proto1": 0, "proto3": 0})
for nr, pr in zip(naive, proto):
    if nr["unanswerable"]:
        continue
    c = cats[nr["category"]]
    c["n"] += 1
    c["naive1"] += int(bool(nr["supported_at_1"]))
    c["naive3"] += int(bool(nr["supported_at_3"]))
    c["proto1"] += int(bool(pr["supported_at_1"]))
    c["proto3"] += int(bool(pr["supported_at_3"]))

lines = []
lines.append("# NUTECH Admissions QA - preliminary retrieval evaluation\n")
lines.append("Status: **preliminary, retrieval-only, 20 hand-written questions** (English 18, Roman Urdu 2; 2 unanswerable traps). "
             "No LLM was used: an answer is counted *supported* when the retrieved chunk(s) contain the reference evidence. "
             "The prototype's stopword list, query-expansion glossary, recency weight and abstention rule were tuned while looking at this "
             "same small test set, so the prototype numbers are optimistic and must be re-checked on a held-out set from real applicant questions.\n")
lines.append("## Headline\n")
lines.append("| Retrieval-only metric | Naive RAG baseline | Table-aware prototype v1 |")
lines.append("|---|---:|---:|")
def pct(a, b): return f"{a}/{b} ({100*a/b:.1f}%)" if b else "-"
lines.append(f"| Evidence in top-1 chunk (answerable, n={n_ans}) | {pct(naive_sup1, n_ans)} | {pct(proto_sup1, n_ans)} |")
lines.append(f"| Evidence in top-3 chunks (answerable, n={n_ans}) | {pct(naive_sup3, n_ans)} | {pct(proto_sup3, n_ans)} |")
lines.append(f"| Correct refusals (unanswerable, n={n_un}) | {pct(naive_ref, n_un)} | {pct(proto_ref, n_un)} |")
lines.append(f"| Supported/refused correctly — retrieval-only score (n=20) | {pct(naive_ok, 20)} | {pct(proto_ok, 20)} |")
lines.append("")
lines.append("Naive baseline = flat 600-character chunks over raw extracted text, one BM25 index, no metadata, no abstention. "
             "Prototype v1 = structure-aware chunks (161 heading/section/page chunks + 40 hand-curated row-level records = 201), a small English/Roman-Urdu expansion glossary, "
             "a 1.20x recency prior for the Fall 2027 admissions page, and a rule-based lexical-coverage + answer-type refusal gate. "
             "This is a retrieval-only pilot with no LLM generation, no runtime conflict detection and no calibrated threshold.\n")

lines.append("## Accuracy by question category (evidence in top-1 chunk)\n")
lines.append("| Category | n | Naive top-1 | Prototype top-1 | Prototype top-3 |")
lines.append("|---|---:|---:|---:|---:|")
for c in CAT_ORDER:
    if c not in cats:
        continue
    v = cats[c]
    lines.append(f"| {CAT_LABEL[c]} | {v['n']} | {v['naive1']}/{v['n']} | {v['proto1']}/{v['n']} | {v['proto3']}/{v['n']} |")
lines.append("")

lines.append("## Per-question failure table\n")
lines.append("| ID | Category | Question | Naive top-1 result | Naive failure mode | Prototype top-1 result |")
lines.append("|---|---|---|---|---|---|")
for nr, pr in zip(naive, proto):
    q = nr["question"].replace("|", "/")
    if nr["unanswerable"]:
        nres = "answered (no refusal)"
        pres = "refused (correct)" if pr["abstained"] else "answered (wrong)"
    else:
        nres = "supported" if nr["supported_at_1"] else ("only in top-3" if nr["supported_at_3"] else "missed")
        if pr["abstained"]:
            pres = "refused (wrong)"
        elif pr["supported_at_1"]:
            pres = "supported"
        elif pr["supported_at_3"]:
            pres = "only in top-3"
        else:
            pres = "missed"
    mode = "No abstention: false answer" if nr["unanswerable"] else ("-" if nr["supported_at_1"] else NAIVE_FAILURE_MODE.get(nr["id"], "Missed"))
    lines.append(f"| {nr['id']} | {CAT_LABEL[nr['category']]} | {q} | {nres} | {mode} | {pres} |")
lines.append("")

lines.append("## Document conflicts found in the live NUTECH sources (30 Dec 2026)\n")
lines.append("| Item | Admissions page (Fall 2027) | Fee-structure page (UG Fee Structure 2025) | Prospectus 2026 (PDF p.67) |")
lines.append("|---|---:|---:|---:|")
lines.append("| Application processing fee | PKR 5,000 | PKR 3,000 | PKR 3,000 |")
lines.append("| Admission fee (one-time) | PKR 35,000 | PKR 30,000 | PKR 30,000 |")
lines.append("| Security deposit (refundable) | PKR 20,000 | PKR 10,000 | PKR 25,000 |")
lines.append("| Misc. charges | PKR 7,500 | PKR 7,500 | PKR 7,500 |")
lines.append("| Semester fee, other UG | PKR 160,000 | PKR 148,600 | PKR 148,600 |")
lines.append("")
lines.append("- Attested photocopies: Fall 2027 admissions page says **three** (one each for Admission, Registrar, Exam Office); Prospectus 2026 (PDF p.63) says **four** of each document.")
lines.append("- Eligibility: web admissions page lists Engineering SSC 50% + HSSC 60%; Prospectus 2026 (PDF p.62) shows 60% + 60% for engineering and (PDF p.64) says less than 60% in SSC is ineligible for any UG programme (50% for technology).")
lines.append("")
lines.append("The prototype's recency prior prefers the Fall 2027 admissions page, but the correct product behaviour is to **show the date and both values** rather than silently pick one. "
             "That conflict-aware answer layer is the next milestone; the 20-question set already includes 5 conflict probes (F1, F2, E1, DOC1, RU2).\n")

(OUT / "failure_table.md").write_text("\n".join(lines), encoding="utf-8")
(OUT / "summary_numbers.json").write_text(json.dumps({
    "n": 20, "answerable": n_ans, "unanswerable": n_un,
    "naive_sup1": naive_sup1, "naive_sup3": naive_sup3, "naive_refusals": naive_ref, "naive_correct": naive_ok,
    "proto_sup1": proto_sup1, "proto_sup3": proto_sup3, "proto_refusals": proto_ref, "proto_correct": proto_ok,
    "categories": cats,
}, indent=2), encoding="utf-8")

# ---- chart 1: by-category top-1 support ----------------------------------
labels = [CAT_LABEL[c] for c in CAT_ORDER]
naive_vals = [100 * cats[c]["naive1"] / cats[c]["n"] for c in CAT_ORDER]
proto_vals = [100 * cats[c]["proto1"] / cats[c]["n"] for c in CAT_ORDER]
ns = [cats[c]["n"] for c in CAT_ORDER]

fig, ax = plt.subplots(figsize=(9.6, 4.3), dpi=200)
x = list(range(len(labels)))
w = 0.38
b1 = ax.bar([i - w/2 for i in x], naive_vals, width=w, color="#B9C0CC", label="Naive flat-chunk baseline")
b2 = ax.bar([i + w/2 for i in x], proto_vals, width=w, color="#1F4E79", label="Table-aware prototype v1")
for bars in (b1, b2):
    for r in bars:
        h = r.get_height()
        ax.text(r.get_x() + r.get_width()/2, h + 2, f"{h:.0f}%", ha="center", va="bottom", fontsize=7.5, color="#333333")
ax.set_ylim(0, 112)
ax.set_ylabel("Questions with evidence in top-1 chunk (%)", fontsize=9)
ax.set_xticks(x)
ax.set_xticklabels([f"{l}\n(n={n})" for l, n in zip(labels, ns)], fontsize=8.5)
ax.tick_params(axis="y", labelsize=8)
ax.spines[["top", "right"]].set_visible(False)
ax.legend(fontsize=8.5, loc="lower center", bbox_to_anchor=(0.5, 1.01), ncol=2, frameon=False)
ax.set_title("Preliminary retrieval evaluation: 20 hand-written questions (18 answerable + 2 unanswerable)",
             fontsize=10.5, loc="left", pad=30)
fig.text(0.01, 0.01, "Retrieval-only (no LLM). Evidence = reference value present in chunk(s). Hand-built test set; prototype tuned on it - preliminary. "
         "Documents conflict (DOC1): both values appear in top-3, not top-1.",
         fontsize=7.2, color="#555555")
fig.tight_layout(rect=[0, 0.035, 1, 1])
fig.savefig(OUT / "fig_category_accuracy.png", bbox_inches="tight")
plt.close(fig)

# ---- chart 2: overall ------------------------------------------------------
fig, axes = plt.subplots(1, 2, figsize=(9.6, 3.5), dpi=200)
ax = axes[0]
names = ["Naive\nbaseline", "Prototype\nv1"]
vals = [naive_ok, proto_ok]
bars = ax.bar(names, vals, color=["#B9C0CC", "#1F4E79"], width=0.55)
for r, v in zip(bars, vals):
    ax.text(r.get_x() + r.get_width()/2, v + 0.4, f"{v}/20", ha="center", fontsize=11, fontweight="bold", color="#222222")
ax.set_ylim(0, 22)
ax.set_ylabel("Retrieval-only score (out of 20)", fontsize=9)
ax.spines[["top", "right"]].set_visible(False)
ax.tick_params(labelsize=9)
ax.set_title("Retrieval-only score: evidence supported or correct refusal", fontsize=9.5, loc="left")

ax = axes[1]
cats2 = ["Top-1 evidence\n(answerable)", "Top-3 evidence\n(answerable)", "Correct refusal\n(unanswerable)"]
nv = [100*naive_sup1/n_ans, 100*naive_sup3/n_ans, 100*naive_ref/n_un]
pv = [100*proto_sup1/n_ans, 100*proto_sup3/n_ans, 100*proto_ref/n_un]
x = [0, 1, 2]
w = 0.36
ax.bar([i - w/2 for i in x], nv, width=w, color="#B9C0CC", label="Naive")
ax.bar([i + w/2 for i in x], pv, width=w, color="#1F4E79", label="Prototype v1")
for i, (a, b) in enumerate(zip(nv, pv)):
    ax.text(i - w/2, a + 2, f"{a:.0f}%", ha="center", fontsize=8)
    ax.text(i + w/2, b + 2, f"{b:.0f}%", ha="center", fontsize=8)
ax.set_xticks(x)
ax.set_xticklabels(cats2, fontsize=8)
ax.set_ylim(0, 118)
ax.set_yticks([0, 25, 50, 75, 100])
ax.set_ylabel("% of questions", fontsize=9)
ax.tick_params(axis="y", labelsize=8)
ax.spines[["top", "right"]].set_visible(False)
ax.legend(fontsize=8, frameon=False, loc="upper left")
ax.set_title("Retrieval quality by metric", fontsize=9.5, loc="left")
fig.text(0.01, 0.01, "Preliminary: retrieval-only proxy, no LLM; 20 hand-written questions; prototype rule tuned on this set. Not a field result.",
         fontsize=7.2, color="#555555")
fig.tight_layout(rect=[0, 0.04, 1, 1])
fig.savefig(OUT / "fig_overall.png", bbox_inches="tight")
plt.close(fig)

print(json.dumps(summary, indent=1))
print("wrote", OUT / "failure_table.md", "and charts")
