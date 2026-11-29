# Proposals: not-null-is-unchecked

## Options

### Option 1: Keep the unchecked promise

- Change: Do not change keyset emission or paginate. notNull: true stays the opt-in row-compare or plain-OR path; a later NULL still fails the seek and ends the walk. Callers who need [3, 1, 2] omit the flag.
- Files: src/keyset.ts, src/paginator.ts, src/cursor.ts
- Risk: A lying flag still drops later nulls on SQLite, Postgres, and SQL Server with hasNextPage false and no error. MySQL stays null-safe even with the flag.
- Rejected because: Not recorded.

### Option 2: Return the null row

- Change: Make notNull: true keep null rows, so the SQLite walk matches the reproduction [3, 1, 2] by emitting the null-safe predicate anyway.
- Files: src/keyset.ts, test/reproductions/sql-clauses.test.ts
- Risk: Removes the fast path the flag exists to unlock and makes notNull a no-op on every dialect.
- Rejected because: That ignores the flag. Omitting notNull already walks [3, 1, 2] with the null-safe predicate.

### Option 3: Throw on a returned null

- Change: After fetch, throw if a notNull key is null, as the note's violation check. Do not switch the WHERE to null-safe.
- Files: src/paginator.ts
- Risk: The seek already dropped the null, so SQLite still returns [3, 1] with no throw. MySQL, which stays null-safe, would start throwing on rows it currently returns.
- Rejected because: It does not restore rows the WHERE removed, and it turns a documented MySQL result into an error.


## Recommendation

Leave the code: notNull: true remains an unchecked fast path, and null rows stay in the walk only when the flag is omitted.

## Why

docs/README.md marks this design, not a bug. The public README defines notNull as an opt-in no-NULL guarantee that unlocks row compare; classifyKeyset emits that predicate when the cursor value is non-null, and paginate does not recheck rows. The reproduction's [3, 1, 2] would ignore the flag. A post-fetch throw cannot see rows the seek already filtered out. sortSignature omits notNull because the token values do not change.

## Out of scope

Do not make notNull: true keep the null row and return [3, 1, 2], and do not add the note's post-fetch throw or a parallel null-safe query. Those treat a broken promise as a bug and either ignore the flag or miss the dropped row.
