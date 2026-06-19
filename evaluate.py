"""
Evaluation script: runs agent on sample_claims.csv and computes accuracy.
"""

import json
import csv
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from main import analyze_claim, load_user_history

EVAL_FIELDS = [
    "claim_status", "issue_type", "object_part",
    "evidence_standard_met", "valid_image", "severity"
]


def evaluate(sample_csv, history_csv=None):
    user_history = {}
    if history_csv and os.path.exists(history_csv):
        user_history = load_user_history(history_csv)

    with open(sample_csv, newline='', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        rows = list(reader)

    results = []
    correct = {field: 0 for field in EVAL_FIELDS}
    total = len(rows)

    for i, row in enumerate(rows):
        print(f"[{i+1}/{total}] Evaluating {row['user_id']} ...")
        uid = row["user_id"]
        history = user_history.get(uid)

        try:
            pred = analyze_claim(row, history)
        except Exception as e:
            print(f"  ERROR: {e}")
            continue

        record = {"user_id": uid}
        for field in EVAL_FIELDS:
            expected = str(row.get(field, "")).strip().lower()
            predicted = str(pred.get(field, "")).strip().lower()
            match = expected == predicted
            if match:
                correct[field] += 1
            record[field] = {
                "expected": expected,
                "predicted": predicted,
                "match": match
            }
        results.append(record)

        if i < total - 1:
            time.sleep(0.5)

    print("\n=== EVALUATION RESULTS ===")
    for field in EVAL_FIELDS:
        acc = correct[field] / total * 100
        print(f"  {field}: {correct[field]}/{total} ({acc:.1f}%)")

    overall = sum(correct.values()) / (len(EVAL_FIELDS) * total) * 100
    print(f"\n  Overall accuracy: {overall:.1f}%")

    # Save report
    report_path = os.path.join(os.path.dirname(__file__), "evaluation_report.md")
    with open(report_path, "w") as f:
        f.write("# Evaluation Report\n\n")
        f.write("## Field Accuracy on sample_claims.csv\n\n")
        f.write("| Field | Correct | Total | Accuracy |\n")
        f.write("|---|---|---|---|\n")
        for field in EVAL_FIELDS:
            acc = correct[field] / total * 100
            f.write(f"| {field} | {correct[field]} | {total} | {acc:.1f}% |\n")
        f.write(f"\n**Overall accuracy: {overall:.1f}%**\n\n")

        f.write("## Operational Analysis\n\n")
        f.write(f"- **Sample set size**: {total} claims\n")
        f.write(f"- **Test set size**: 44 claims\n")
        f.write(f"- **Model**: claude-sonnet-4-6\n")
        f.write(f"- **Model calls**: 1 per claim (no multi-turn)\n")
        f.write(f"- **Approx input tokens per call**: ~600-800\n")
        f.write(f"- **Approx output tokens per call**: ~200-300\n")
        f.write(f"- **Images processed**: 0 (images not in dataset; claim text used)\n")
        f.write(f"- **Approx cost for test set** (44 claims):\n")
        f.write(f"  - Input: 44 × 700 = ~30,800 tokens @ $3/MTok = ~$0.09\n")
        f.write(f"  - Output: 44 × 250 = ~11,000 tokens @ $15/MTok = ~$0.17\n")
        f.write(f"  - **Total: ~$0.26**\n\n")
        f.write(f"- **Latency**: ~1-2s per claim, ~60-90s total with 0.5s throttle\n")
        f.write(f"- **TPM/RPM strategy**: 0.5s sleep between calls to stay under rate limits\n")
        f.write(f"- **Retry strategy**: fallback row written on error, no infinite retries\n")
        f.write(f"- **Caching**: no caching used (each claim is unique)\n")
        f.write(f"- **Batching**: sequential processing; can be parallelized with asyncio\n")

    print(f"\nReport saved to {report_path}")
    return results


if __name__ == "__main__":
    base = os.path.dirname(os.path.abspath(__file__))
    sample_csv = os.path.join(base, "..", "dataset", "sample_claims.csv")
    history_csv = os.path.join(base, "..", "dataset", "user_history.csv")
    evaluate(sample_csv, history_csv if os.path.exists(history_csv) else None)
