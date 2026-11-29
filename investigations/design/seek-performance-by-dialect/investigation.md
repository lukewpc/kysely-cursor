# Investigation: seek-performance-by-dialect

- Category: design
- Source: docs/design/seek-performance-by-dialect.md
- README call: design

- Verified: yes
- Agrees with README: yes

## Claim

Keyset pagination still emits SQL Server plain OR (no row compare and no UNION ALL), so baseline cursor time grows with depth (2.07ms, 2.50ms, 5.86ms) and beats OFFSET only once the skip is deep. MySQL still forces null-safe OR even when notNull is true. Depth 0 and short walks can lose to OFFSET.

## Code path

src/keyset.ts

## Evidence

- `src/keyset.ts:75-84` — selectKeysetStrategy returns row_compare only when the dialect allows it; supportsPlainOrKeyset === false stays on null_safe_or; otherwise it returns plain_or. There is no UNION ALL emit kind.
- `src/keyset.ts:148-151` — buildPlainOrPredicate still emits col < value OR (col = value AND next), the disjunction the note says is not a pure (created_at, id) range seek.
- `src/dialect/mysql.ts:6-14` — MySQL sets supportsRowValueCompare and supportsPlainOrKeyset to false so notNull: true still stays on null-safe OR; the comment says plain OR and row compare regressed at depth.
- `bench/baseline/summary.md:50-56` — SQL Server deep-page cursor means are 2.07ms, 2.50ms, and 5.86ms at depths 0, 100, and 500; depth 500 offset is 25.5ms (4.35×), matching the note.
- `bench/baseline/results.json:54-66` — mssql depth=500 cursorMean is 5.861051ms (offsetMean 25.4977ms, speedup 4.35), the same 5.86ms / 25.5ms figure as the note and summary.

## Tests named

Not recorded.

## Disagreement

Not recorded.

## Unknowns

No stored SQL Server EXPLAIN; the non-seek plan sentence is inferred from plain-OR emission and the 2.07→5.86ms growth, not from a saved plan.
