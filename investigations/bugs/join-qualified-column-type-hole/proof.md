# Proof: join-qualified-column-type-hole

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Ran the join-qualified type reproduction with vitest --typecheck.only. Hole is true, so the expected false assertion fails. A /tmp script then compiled ORDER BY and the seek and decoded the cursor on in-memory SQLite, with no server.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run --typecheck.only --typecheck.enabled test/reproductions/join-qualified-key.test-d.ts
```

- Exit code: 1

```
FAIL  test/reproductions/join-qualified-key.test-d.ts > join qualified column > does not treat authors.id as the result field id
TypeCheckError: Type 'false' does not satisfy the constraint '"Expected literal boolean false, Actual literal boolean true"'.
 ❯ test/reproductions/join-qualified-key.test-d.ts:19:40
     19|     expectTypeOf<Hole>().toEqualTypeOf<false>()
```

### Command 2

```
cd /home/luke/projects/open_source/kysely-cursor && node /tmp/join-qualified-column-type-hole-proof.mjs
```

- Exit code: 0

```
ORDER_SQL select "posts"."id" as "id" from "posts" inner join "authors" on "authors"."id" = "posts"."author_id" order by "authors"."id" asc
PAGE1_ROW { id: 100 }
CURSOR_K {"id":100}
SEEK_SQL select "posts"."id" as "id" from "posts" inner join "authors" on "authors"."id" = "posts"."author_id" where "authors"."id" > ? order by "authors"."id" asc
SEEK_PARAMS [100]
PAGE2_IDS []
```


## Proved

On TB 'posts' | 'authors', [{ col: 'authors.id', dir: 'asc' }] extends SortSet for result field id: Hole is true and the reproduction expects false. ORDER BY and the seek use authors.id, while the cursor stores row.id (posts id 100, not authors.id 1). The next page is empty even though author ids 3 and 50 remain.

## Disproved

Not recorded.

## Not tested

Not recorded.

## Prototype

/tmp/join-qualified-column-type-hole-proof.mjs imports dist/index.js via an absolute path, uses in-memory better-sqlite3, and prints the authors.id ORDER BY, cursor k.id from row.id, and the seek authors.id > that value.
