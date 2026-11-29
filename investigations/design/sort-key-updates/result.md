# Result: sort-key-updates

- Category: design
- Source: docs/design/sort-key-updates.md
- README call: design
- Decision: unreviewed
- Confidence: low
- Investigation: verified
- Review: missing
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Keep the strict-after keyset seek and add one README FAQ sentence: a mutable sort column can skip or repeat a row, and the caller owns any snapshot transaction.

## Why this decision

The review phase returned nothing. The proposal is not accepted.

## Proof summary

SQLite limit-2 walk on score,id. Page1 [1,2]. score 10→70 on seen id 1: rest [3,4,5,6,1]. score 50→5 on unseen id 5: rest [3,4,6]. Row-compare, plain OR, and null-safe all repeated and skipped. Insert-before and boundary delete stayed [3,4,5,6]. SQL is (score,id)>(20,2), plain/null-safe > with = only for ties, DESC row compare <. README cites inserts/deletes and "avoids both"; FAQ omits mutable sort keys. shared.ts has those two tests, no updateTable. src starts no transaction.

Disproved: Not recorded.

Not tested: DESC was compiled as < but not walked. Postgres, MySQL, and SQL Server containers were not started; the shared emitters were executed on SQLite only.

## Review

No review was recorded.

## Follow-ups

Not recorded.

Review was not recorded.
