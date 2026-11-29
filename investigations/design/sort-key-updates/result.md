# Result: sort-key-updates

- Category: design
- Source: docs/design/sort-key-updates.md
- README call: design
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Keep the strict-after keyset seek and add one README FAQ sentence: a mutable sort column can skip or repeat a row, and the caller owns any snapshot transaction.

## Why this decision

The review re-read the three emitters, the README, and the insert/delete tests, and re-ran the SQLite walk, including DESC. The claim matches the code and the id lists. The note asks for a FAQ sentence, not a seek change. The recommendation is that sentence.

## Proof summary

SQLite limit-2 walk on score,id. Page1 [1,2]. score 10→70 on seen id 1: rest [3,4,5,6,1]. score 50→5 on unseen id 5: rest [3,4,6]. Row-compare, plain OR, and null-safe all repeated and skipped. Insert-before and boundary delete stayed [3,4,5,6]. SQL is (score,id)>(20,2), plain/null-safe > with = only for ties, DESC row compare <. README cites inserts/deletes and "avoids both"; FAQ omits mutable sort keys. shared.ts has those two tests, no updateTable. src starts no transaction.

Disproved: Not recorded.

Not tested: The original proof compiled DESC as `<` and did not walk it. The review walked DESC on SQLite: page 1 `[6, 5]`, a score moved earlier repeated as `[4, 3, 2, 1, 6]`, and a score moved later skipped to `[4, 2, 1]`. Postgres, MySQL, and SQL Server were not started.

## Review

The strict-after seek is real on plain `OR`, row compare, and the null-safe emitter. The SQLite walk repeated a row whose score moved forward and skipped a row whose score moved backward, in both directions. Insert-before and boundary-delete are the only mutation tests. The README names those two cases and the FAQ does not mention a mutable sort column.

Gaps: other dialects were not started. A caller-owned snapshot hides other sessions' updates, not an update inside the same transaction. SQLite does not use the isolation names `REPEATABLE READ` or `SNAPSHOT`.

## Follow-ups

Write the FAQ sentence so it does not say `paginate` opens the transaction, and so it does not present `REPEATABLE READ` or `SNAPSHOT` as available on every dialect.
