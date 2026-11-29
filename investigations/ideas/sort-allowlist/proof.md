# Proof: sort-allowlist

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Read docs/ideas/sort-allowlist.md, SortItem/SortSet in src/sorting.ts, PaginateArgs in src/types.ts, applySort, and both seek predicates. No test passes a non-exact dir. Compiled SQL with DummyDriver from /tmp/sort-allowlist-proof.mjs importing dist/index.js. No database.

## Commands

### Command 1

```
node /tmp/sort-allowlist-proof.mjs
```

- Exit code: 0

```
defineSortAllowlist false
exact-desc SEEK  select "created_at", "id" from "posts" where ("created_at", "id") < (?, ?) order by "created_at" desc, "id" desc
typo-DESC ORDER select "created_at", "id" from "posts" order by "created_at" asc, "id" asc
typo-DESC SEEK  select "created_at", "id" from "posts" where ("created_at", "id") > (?, ?) order by "created_at" asc, "id" asc
typo-DESC-portable SEEK  select "created_at", "id" from "posts" where ("created_at" > ? or ("created_at" = ? and "id" > ?)) order by "created_at" asc, "id" asc
other-dir SEEK  select "created_at", "id" from "posts" where "id" > ? order by "id" asc
PROOF_OK typo DESC orders and seeks asc and does not throw INVALID_SORT
```


## Proved

dist/index.js has no defineSortAllowlist. applySort compiles dir 'DESC' as ORDER BY created_at asc, id asc and does not throw. That typo is sought with > in row compare and in portable plain OR. Exact 'desc' compiles desc and <. Omitted dir and 'descending' also order and seek asc, so a typo is a stable wrong page rather than INVALID_SORT.

## Disproved

Not recorded.

## Not tested

Not recorded.

## Prototype

/tmp/sort-allowlist-proof.mjs sketches defineSortAllowlist locally. resolve maps a public name to col, throws INVALID_SORT for an unknown name or a dir other than asc or desc, rejects a duplicate output at definition, and appends tie once as asc. The note sample sets that tie to desc; the constraint says default asc, so the sketch follows the constraint and is not shipped.
