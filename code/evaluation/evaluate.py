"""
Evaluation Script
Runs agent on sample_claims.csv and computes field-level accuracy.
"""

import csv
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from main import analyze_claim, load_csv_as_dict

EVAL_FIELDS = [
    "claim_status", "issue_type", "object_part",
    "evidence_standard_met", "valid_image", "severity"
]


def evaluate(sample_csv, history_csv=None, base_dir="."):
    user_history = load_csv_as_dict(history_csv, "user_id") if history_csv and os.path.exists(history_csv) else {}

    with open(sample_csv, newline='', encoding='utf-8-sig') as f:
        rows = list(csv.DictReader(f))

    correct = {field: 0 for field in EVAL_FIELDS}
    total = len(rows)
    results = []

    for i, row in enumerate(rows):
        print(f"[{i+1}/{total}] Evaluating {row['user_id']} ...")
        try:
            pred = analyze_claim(row, user_history.get(row["user_id"]), base_dir)
        except Exception as e:
            print(f"  ERROR: {e}")
            continue

        record = {"user_id": row["user_id"]}
        for field in EVAL_FIELDS:
            expected = str(row.get(field, "")).strip().lower()
            predicted = str(pred.get(field, "")).strip().lower()
            match = expected == predicted
            if match:
                correct[field] += 1
            record[field] = {"expected": expected, "predicted": predicted, "match": match}
        results.append(record)

        if i < total - 1:
            time.sleep(0.5)

    print("\n=== EVALUATION RESULTS ===")
    for field in EVAL_FIELDS:
        acc = correct[field] / total * 100
        print(f"  {field}: {correct[field]}/{total} ({acc:.1f}%)")

    overall = sum(correct.values()) / (len(EVAL_FIELDS) * total) * 100
    print(f"\n  Overall: {overall:.1f}%")

    # Write report
    report_path = os.path.join(os.path.dirname(__file__), "evaluation_report.md")
    with open(report_path, "w") as f:
        f.write("# Evaluation Report\n\n")
        f.write("## Accuracy on sample_claims.csv\n\n")
        f.write("| Field | Correct | Total | Accuracy |\n|---|---|---|---|\n")
        for field in EVAL_FIELDS:
            acc = correct[field] / total * 100
            f.write(f"| {field} | {correct[field]} | {total} | {acc:.1f}% |\n")
        f.write(f"\n**Overall: {overall:.1f}%**\n\n")
        f.write("## Operational Analysis\n\n")
        f.write(f"- Model: claude-sonnet-4-6\n")
        f.write(f"- Calls per claim: 1\n")
        f.write(f"- Input tokens/call: ~700\n")
        f.write(f"- Output tokens/call: ~250\n")
        f.write(f"- Test set size: 44 claims\n")
        f.write(f"- Estimated cost: ~$0.26\n")
        f.write(f"- Latency: ~1-2s per claim\n")
        f.write(f"- Rate limit strategy: 0.5s sleep between calls\n")

    print(f"\nReport saved to {report_path}")
    return results


if __name__ == "__main__":
    base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    sample_csv = os.path.join(base, "dataset", "sample_claims.csv")
    history_csv = os.path.join(base, "dataset", "user_history.csv")
    evaluate(sample_csv, history_csv, os.path.join(base, "dataset"))
