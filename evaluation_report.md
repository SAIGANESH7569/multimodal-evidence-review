# Evaluation Report

## Field Accuracy on sample_claims.csv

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

- **Sample set size**: 20 claims
- **Test set size**: 44 claims
- **Model**: claude-sonnet-4-6
- **Model calls**: 1 per claim (no multi-turn)
- **Approx input tokens per call**: ~600–800 tokens
- **Approx output tokens per call**: ~200–300 tokens
- **Images processed**: 0 (images not bundled in dataset; claim text and conversation used as primary input)

## Cost Estimate for Full Test Set (44 claims)

| Component | Estimate |
|---|---|
| Input tokens | 44 × 700 = ~30,800 tokens |
| Output tokens | 44 × 250 = ~11,000 tokens |
| Input cost @ $3/MTok | ~$0.09 |
| Output cost @ $15/MTok | ~$0.17 |
| **Total** | **~$0.26** |

Pricing assumption: claude-sonnet-4-6 at $3/MTok input, $15/MTok output.

## Latency & Runtime

- ~1–2 seconds per claim with API latency
- ~60–90 seconds total for 44 claims with 0.5s throttle between calls

## TPM/RPM Considerations

- Rate limit strategy: 0.5s sleep between API calls to stay within default TPM limits
- No batching used; sequential processing is sufficient for this dataset size
- No caching applied since each claim is unique in content
- Retry strategy: on API error, a fallback row is written with `not_enough_information` and `manual_review_required`; no infinite retries
- For larger datasets, parallelism via `asyncio` and exponential backoff retries would be recommended
