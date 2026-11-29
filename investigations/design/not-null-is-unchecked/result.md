# Result: not-null-is-unchecked

- Category: design
- Source: docs/design/not-null-is-unchecked.md
- README call: design
- Decision: accept
- Confidence: medium
- Investigation: verified
- Review: partial
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Leave the code: notNull: true remains an unchecked fast path, and null rows stay in the walk only when the flag is omitted.

## Why this decision

docs/README.md marks this design, not a bug. The public README defines notNull as an opt-in no-NULL guarantee that unlocks row compare; classifyKeyset emits that predicate when the cursor value is non-null, and paginate does not recheck rows. The reproduction's [3, 1, 2] would ignore the flag. A post-fetch throw cannot see rows the seek already filtered out. sortSignature omits notNull because the token values do not change.

## Proof summary

SQLite notNull walk is [3, 1], not [3, 1, 2]. Page 2 SQL is ("people"."name", "people"."id") < (?, ?) with hasNextPage false and no throw. Omitting notNull accepts the same token and returns [1, 2] via IS NULL SQL. A null cursor value and nulls:'last' also emit IS NULL. MySQL notNull: true still compiles the null-safe OR. A direction change is INVALID_TOKEN, so the signature omits notNull. Vitest exit 1 received [3, 1].

Disproved: The reproduction expects [3, 1, 2] with the null row kept. The walk is [3, 1]. Keeping id 2 while notNull is set would ignore the flag. Omitting notNull already returns that row.

Not tested: Did not run pagination.test-d.ts, so the TypeScript notNull: true restriction was not executed. No MySQL, Postgres, or SQL Server container; MySQL evidence is compiled SQL only.

## Review

SQLite uniform notNull sorts use row compare: sqlite.ts sets supportsRowValueCompare, and keyset.ts:189-203 emits (cols) op (vals) with no IS NULL. paginator.ts:48-72 does not recheck keys; hasNextPage is !!nextPage. Vitest received [3, 1] against [3, 1, 2] and did not throw. MySQL meta forces null_safe_or. sortSignature omits notNull. Omitting the flag stays null-safe.

Gaps: Commands were not re-run. The node script prints JSON and exits 0 only if those facts hold; the recorded tail is a summary, not raw stdout. pagination.test-d.ts was not executed, and a column typed any still allows notNull: true. No live MySQL, Postgres, or SQL Server walk.

## Follow-ups

Not recorded.

Commands were not re-run. The node script prints JSON and exits 0 only if those facts hold; the recorded tail is a summary, not raw stdout. pagination.test-d.ts was not executed, and a column typed any still allows notNull: true. No live MySQL, Postgres, or SQL Server walk.
