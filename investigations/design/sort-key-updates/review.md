# Review: sort-key-updates

- Verdict: confirmed
- Recommendation stands: yes

## What holds

The seek is strictly after the stored sort values, on every emitter. `buildPlainOrPredicate` compares with `>` for asc and `<` for desc, and continues only on equality (`src/keyset.ts:140`, `src/keyset.ts:148-151`). Row compare uses the same strict tuple operator (`src/keyset.ts:194-199`). The null-safe emitter does the same, with `=` only for a tie (`src/cursor.ts:193`, `src/cursor.ts:216-217`). None of those predicates is anchored to row identity.

`README.md:23-25` names inserts and deletes, then says keyset avoids both of the problems in that section. The FAQ at `README.md:302-318` has no sentence about a mutable sort column. `test/dialect/shared.ts:557-587` inserts a row before the cursor, and `test/dialect/shared.ts:592-625` deletes the boundary row. Neither updates a sort column. `src/` has no `transaction(`, `REPEATABLE`, or `SNAPSHOT`.

A fresh SQLite walk on `dist/` matched the recorded proof. Page 1 was `[1, 2]`. Moving the already seen row from score 10 to 70 made the rest `[3, 4, 5, 6, 1]`. Moving the unseen row from score 50 to 5 made the rest `[3, 4, 6]`. Row compare, plain `OR`, and the null-safe emitter all did both. DESC row compare compiled as `(score, id) < (?, ?)`. Walking it repeated `[4, 3, 2, 1, 6]` and skipped to `[4, 2, 1]`.

The note is a design issue. The seek should stay. The missing text is a FAQ sentence, and the recommendation is that sentence plus caller-owned snapshot isolation.

## What fails

Nothing in the claim or the recommendation. `src/keyset.ts:140-194` stops on the operator assignment; the tuple SQL is the next statement, at line 199. The behavior is the same.

`Why keyset` already limits the concurrent-write bullet to inserts and deletes. "Avoids both" means those two listed problems. The paragraph can still be read as general stability, which is why the FAQ sentence belongs there. Rewriting line 25 is not required by the note.

## Evidence gaps

Postgres, MySQL, and SQL Server were not started. The three emitters are shared, and the SQLite walk used all three. A snapshot transaction hides other sessions' commits. It does not hide an update the walker itself runs inside that transaction. SQLite does not name its isolation `REPEATABLE READ` or `SNAPSHOT`. The FAQ sentence has to keep the transaction caller-owned and not claim `paginate` opens one.

## Revised recommendation

None.
