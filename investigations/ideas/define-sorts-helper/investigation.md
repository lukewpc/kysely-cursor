# Investigation: define-sorts-helper

- Category: ideas
- Source: docs/ideas/define-sorts-helper.md
- README call: idea

- Verified: yes
- Agrees with README: yes

## Claim

Stored sort lists still need `as const` (or a SortSet annotation) because SortSet is a readonly tuple: dir is 'asc'|'desc', notNull is a true/false literal, and the last key must be non-null. defineSorts is not implemented; paginate still checks S extends SortSet at the call.

## Code path

src/sorting.ts

## Evidence

- `/home/luke/projects/open_source/kysely-cursor/README.md:57-60` — Quick start stores the sort list in a variable and narrows it with `as const` before passing it to paginate.
- `/home/luke/projects/open_source/kysely-cursor/src/sorting.ts:26-64` — NotNullProp allows only literal true or false. SortSet is a readonly tuple whose last item is a non-null Sortable; dir is OrderByDirection ('asc'|'desc').
- `/home/luke/projects/open_source/kysely-cursor/src/types.ts:91-96` — Paginator.paginate takes S extends SortSet<DB, TB, O>, so a sort mismatch is checked on the paginate argument.
- `/home/luke/projects/open_source/kysely-cursor/src/index.ts:28-32` — Public API exports SortItem and SortSet as types plus paginate. No defineSorts function is exported.
- `/home/luke/projects/open_source/kysely-cursor/test/pagination.test-d.ts:133-137` — A final sort on nullable users.name is marked @ts-expect-error: the last sort must be a non-nullable sortable.

## Tests named

Not recorded.

## Disagreement

Not recorded.

## Unknowns

Not recorded.
