# Investigation: duplicate-output-keys

- Category: bugs
- Source: docs/bugs/duplicate-output-keys.md
- README call: fix

- Verified: yes
- Agrees with README: yes

## Claim

resolveCursor still builds k with Object.fromEntries on getSortOutput, so two sorts that both resolve to id store only row.id and the seek compares both columns to that value. sortSignature still drops col when output is set and keeps eight hex digits, so the created_at and updated_at aliases share a signature. Nothing rejects the list. The fix is still INVALID_SORT plus col in the hash, not a walk that returns every row.

## Code path

/home/luke/projects/open_source/kysely-cursor/src/cursor.ts

## Evidence

- `/home/luke/projects/open_source/kysely-cursor/src/cursor.ts:137-160` — getSortOutput returns output when set, otherwise the last col segment. resolveCursor then Object.fromEntries those keys from the row, so both id entries keep row.id and author_id is dropped.
- `/home/luke/projects/open_source/kysely-cursor/src/cursor.ts:143-148` — The preimage is output-or-col, direction, and nulls (omitted as -), joined by |. sha256 hex is sliced to 8. Columns that share an output name therefore share a signature.
- `/home/luke/projects/open_source/kysely-cursor/src/paginator.ts:40-42` — If payload.sig differs from sortSignature(sorts), paginate throws INVALID_TOKEN. Equal signatures are accepted, so a created_at token passes an updated_at sort that hashes the same.
- `/home/luke/projects/open_source/kysely-cursor/src/paginator.ts:98-112` — assertLimitSorts throws INVALID_SORT only when sorts is not a non-empty array. Duplicate output names are not rejected before the query runs.
- `/home/luke/projects/open_source/kysely-cursor/src/keyset.ts:189-193` — Row compare projects sort.col but binds sql.val(payload.k[getSortOutput(s)]) for every key. Both links columns therefore compare against the single stored id.

## Tests named

- `/home/luke/projects/open_source/kysely-cursor/test/reproductions/sql-clauses.test.ts` — visits every row when two sort keys share an output name
- `/home/luke/projects/open_source/kysely-cursor/test/reproductions/cursor-tokens.test.ts` — sort signature changes when the column changes and the output name does not

## Disagreement

The note labels c463e5b1 as the hash of its one-key examples, whose preimage is ts:desc:-. The cursor-tokens sorts preimage to ts:desc:-|id:desc:-. README says c463e5b1 is that two-key digest and the one-key digest is 23a670db.

## Unknowns

The two hex prefixes were not recomputed from the preimages, so the README's digest correction is not independently confirmed.
