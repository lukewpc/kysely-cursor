# Tasks

## 1. Page cursor identity

- [ ] 1.1 Encode each exposed page-row index once in `src/paginator.ts` and reuse that string for `startCursor`, `endCursor`, `nextPage`, and `prevPage`, including one shared string when the first and last indexes are the same row. Do not edit `src/codec/encrypt.ts` or `src/codec/stash.ts`. Verify with `pnpm exec vitest run test/reproductions/cursor-tokens.test.ts -t "startCursor and endCursor match when the page has one row"` and a diff that shows those two codec files untouched.
- [ ] 1.2 Point each `edges[i].cursor` at that same string with no second encode, and add a `one stash write per page row` assertion in `test/reproductions/cursor-tokens.test.ts` that a one-row edges page stores one key. Verify with `pnpm exec vitest run test/reproductions/cursor-tokens.test.ts -t "edge cursors match startCursor and endCursor|one stash write per page row"`.
- [ ] 1.3 Add one sentence under `paginateWithEdges` in `README.md`: boundary edge cursors are those shared start and end strings. Verify the sentence is present and that `README.md` does not add `paginateConnection`, `pageInfo`, or before/after.
