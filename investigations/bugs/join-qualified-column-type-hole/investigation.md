# Investigation: join-qualified-column-type-hole

- Category: bugs
- Source: docs/bugs/join-qualified-column-type-hole.md
- README call: fix

- Verified: yes
- Agrees with README: yes

## Claim

On a joined TB of 'posts' | 'authors', SortItemFromCol still accepts { col: 'authors.id' } as result field id. OptionallyQualifiedKey distributes to include authors.id, getSortOutput stores row.id, and ORDER BY plus the seek use authors.id.

## Code path

src/sorting.ts

## Evidence

- `src/sorting.ts:10-54` — OptionallyQualifiedKey distributes over union TB, so field id allows id, posts.id, and authors.id. SortItemFromCol intersects that with StringReference and does not require output. AnyColumnWithTable is `${T}.${keyof DB[T]}`, so authors.id survives the intersection.
- `src/cursor.ts:137-157` — getSortOutput uses sort.output when present, otherwise sort.col.split('.').at(-1). For col authors.id that key is id. resolveCursor then stores item[key], so the cursor value is row.id, not the authors column.
- `src/dialect/base.ts:31-68` — applySort calls orderBy(s.col), so ORDER BY is authors.id. applyCursor passes those sorts to emitKeysetPredicate, which seeks on the same column.
- `src/keyset.ts:100-148` — emitKeysetPredicate's plain_or branch is buildPlainOrPredicate, which compares sort.col to payload.k[getSortOutput(sort)]. That seeks authors.id using the value stored under id.
- `test/reproductions/join-qualified-key.test-d.ts:14-20` — AuthorsIdSort is [{ col: 'authors.id'; dir: 'asc' }]. Hole is whether that extends SortSet<DB, 'posts' | 'authors', Row>. The test expects Hole to be false.

## Tests named

- `test/reproductions/join-qualified-key.test-d.ts` — does not treat authors.id as the result field id

## Disagreement

Not recorded.

## Unknowns

Not recorded.
