# Design

## Context

See `proposal.md` — Why. README Quick start and Sorts store the sort list with `as const`. `paginate` already requires the list to match `SortSet` (`PaginateArgs` in `src/types.ts`, `paginate` in `src/paginator.ts`). `src/index.ts` exports no `defineSorts`. A stored list without a narrow tuple widens `dir` to `string` and `notNull` to `boolean`.

## Goals / Non-Goals

**Goals:**

- One public helper that preserves literal direction and `notNull` on a stored list.
- Column and sort-set checks remain on `paginate`, including a nullable final column.
- README Quick start and Sorts use that helper as the only sort-list spelling.

**Non-Goals:**

- Checking columns, `SortSet`, or duplicate output names inside the helper.
- Widening `SortSet` so an already-widened list typechecks.
- Changing `examples/`, `bench/`, or the existing `SortSet` annotations in `test/pagination.test-d.ts`.
- Removing `as const` as legal TypeScript for callers who already use it.

## Decisions

### D1 — Identity helper

Export `defineSorts` as `<const S>(sorts: S) => sorts`. The return type is the argument type, so a written `desc` and `true` stay literals. That is the same freeze `as const` gives, without an assertion on the list. Put it in `src/sorting.ts` and re-export it from `src/index.ts`.

- **Why:** the helper does not know the query, so it cannot constrain columns. A const type parameter is enough to stop the widening.
- **Alternative:** parameterize the helper on the database, table, and selected row and require `SortSet` there. Rejected. Callers would pass row types the helper does not have, and a nullable final column would error on the helper instead of on `paginate`.

### D2 — Checks stay on paginate

Do not validate `SortSet` in `defineSorts`. `paginate` already rejects a nullable final column (the type tests expect that for a final `users.name`). The error stays on the argument the caller is looking at.

- **Why:** moving the check hides the failure on a line that does not have the query.
- **Alternative:** reject inside the helper. Rejected for the same reason as D1.

### D3 — README sections

Change only the sort-list examples in **Quick start** and **Sorts**. Both currently end the list with `as const`. Both call `defineSorts` instead, and the Quick start import names it. Do not add a second example under API or elsewhere. No other README section shows a sort-list spelling. Keep the Quick start comment that the last column must be unique and non-null.

## Risks / Trade-offs

- [Callers think `defineSorts` checked columns] → It returns the list unchanged. The nullable-final error stays on `paginate`. README Quick start keeps the comment that the last column must be unique and non-null.
- [A list already typed as `string` / `boolean` still fails at `paginate`] → Accepted. The helper only preserves literals it is given. It does not recover a widened variable.
- [README teaches two spellings] → Quick start and Sorts change together. No other section gains a sort list.

## Migration Plan

New export only. Callers using `as const` or a `SortSet` annotation keep compiling. README examples switch spelling. No runtime migration and no rollback beyond reverting the export.
