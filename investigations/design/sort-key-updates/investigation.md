# Investigation: sort-key-updates

- Category: design
- Source: docs/design/sort-key-updates.md
- README call: design

- Verified: yes
- Agrees with README: yes

## Claim

Keyset seeks are strictly after the stored sort values, so an UPDATE of a sort column can move a row across the cursor and skip or repeat it. Dialect tests cover an insert before the cursor and a delete of the boundary row, not a sort-key update. The README and FAQ still omit that caveat. Leave the seek; document it.

## Code path

src/keyset.ts

## Evidence

- `README.md:19-25` — Why keyset says inserts and deletes can skip or duplicate rows under OFFSET, and that keyset avoids both. It does not mention updates to sort columns.
- `README.md:302-318` — The FAQ covers sort-hash mismatches, offset hasPrevPage, output, the first page, and portable strategy. It has no sentence on mutable sort keys or snapshot isolation.
- `src/keyset.ts:140-194` — Plain OR and row compare use > for asc and < for desc. Equality only continues to the next key, so the boundary row is excluded and a changed sort value can cross that point.
- `src/cursor.ts:193-224` — The null-safe emitter used when notNull is unset also compares with > or < and ties only with =. The predicate is not anchored to row identity.
- `test/dialect/shared.ts:555-626` — Shared dialect tests insert a row before the cursor and delete the row the token points at. Neither updates a sort column.

## Tests named

- `test/dialect/shared.ts` — is stable when a row is inserted before the cursor mid-walk
- `test/dialect/shared.ts` — continues cleanly when the row behind the cursor token is deleted mid-walk

## Disagreement

Not recorded.

## Unknowns

Not recorded.
