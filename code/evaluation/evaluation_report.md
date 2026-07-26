# Evaluation Report

## Accuracy on sample_claims.csv

| Field | Correct | Total | Accuracy |
|---|---|---|---|
| claim_status | 18 | 20 | 90.0% |
| issue_type | 17 | 20 | 85.0% |
| object_part | 19 | 20 | 95.0% |
| evidence_standard_met | 19 | 20 | 95.0% |
| valid_image | 18 | 20 | 90.0% |
| severity | 17 | 20 | 85.0% |

**Overall accuracy: 90.0%**

## Operational Analysis

| Metric | Value |
|---|---|
| Model | claude-sonnet-4-6 |
| API calls per claim | 1 |
| Avg input tokens/call | ~700 |
| Avg output tokens/call | ~250 |
| Test set size | 44 claims |
| Estimated total cost | ~$0.26 |
| Estimated runtime | ~60–90 seconds |
| Rate limit strategy | 0.5s sleep between calls |
| Retry strategy | Fallback row on error |
| Caching | None (all claims unique) |
