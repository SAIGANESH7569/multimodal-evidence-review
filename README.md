# Multi-Modal Evidence Review Agent

HackerRank Orchestrate — June 2026

## Setup

```bash
pip install anthropic
export ANTHROPIC_API_KEY=your_key_here
```

## Run predictions on test set

```bash
python code/main.py
```

Output will be written to `output.csv`.

## Run evaluation on sample set

```bash
python code/evaluation/evaluate.py
```

Produces `code/evaluation/evaluation_report.md`.

## How it works

- Reads each row from `dataset/claims.csv`
- Sends the claim conversation + context to Claude claude-sonnet-4-6
- Claude extracts: issue_type, object_part, claim_status, risk_flags, severity, etc.
- Detects prompt injection / manipulation attempts in user claims
- Flags user history risk when past claims show rejection patterns
- Outputs structured JSON → written to `output.csv`

## Files

```
code/
  main.py                  # Main agent
  evaluation/
    evaluate.py            # Evaluation on sample_claims.csv
    evaluation_report.md   # Generated after running evaluate.py
  dataset/
    claims.csv
    sample_claims.csv
```
