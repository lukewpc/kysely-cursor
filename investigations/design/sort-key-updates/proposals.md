# Proposals: sort-key-updates

## Options

### Option 1: Document the caveat

- Change: Keep the strict-after seek. Add one FAQ sentence and narrow the Why keyset concurrent-writes claim: stable for inserts and deletes when sort keys do not change; an UPDATE of a sort column can skip or repeat a row. Callers who need a snapshot run the walk themselves at REPEATABLE READ or SNAPSHOT.
- Files: README.md
- Risk: Readers may treat REPEATABLE READ or SNAPSHOT as something paginate starts, or as true on every dialect. State it as caller-owned, and do not soften the insert and delete claim the dialect tests lock.
- Rejected because: Not recorded.

### Option 2: Leave code and docs

- Change: Change nothing. The seek stays strictly after the stored sort values, the insert-before and boundary-delete tests stay as they are, and the README keeps its current wording.
- Files: README.md, src/keyset.ts, src/cursor.ts, test/dialect/shared.ts
- Risk: Why keyset still says keyset avoids skips and duplicates under concurrent writes, so a sort-column UPDATE looks covered.
- Rejected because: The design note's Direction is the missing FAQ sentence; leaving README.md keeps that overclaim.

### Option 3: Make updates stable in code

- Change: Anchor seeks to row identity or open REPEATABLE READ or SNAPSHOT inside paginate, and test that a sort-column UPDATE neither skips nor repeats a row.
- Files: src/keyset.ts, src/cursor.ts, src/paginator.ts, test/dialect/shared.ts
- Risk: Identity predicates lose index range seeks and are not portable. A library transaction is a new API the note refuses. A passing update test would freeze the wrong contract.
- Rejected because: Not a bug. The strict-after contract on stored sort values stays, and the library must not open the snapshot.


## Recommendation

Keep the strict-after keyset seek and add one README FAQ sentence: a mutable sort column can skip or repeat a row, and the caller owns any snapshot transaction.

## Why

The seek contract stays. Plain OR, row compare, and the null-safe emitter compare with > or < and tie only with =, so the boundary row is excluded and a changed sort value can cross the cursor. Dialect tests cover an insert before the cursor and a delete of that row, not a sort-key update. Nothing in src starts a transaction. README Why keyset and the FAQ never mention mutable sort keys, which is the gap. Document that; do not patch the predicate.

## Out of scope

Do not change the seek to row identity, do not open REPEATABLE READ or SNAPSHOT inside paginate, and do not add a test that expects a sort-column UPDATE to be stable.
