# Design

## Context

See proposal.md — Why.

`OptionallyQualifiedKey` in `src/sorting.ts` is `TB extends string ? K | `${TB}.${K}` : K`. The check is a naked `TB`, so it distributes. For a join, `TB` is `'posts' | 'authors'`, and result field `id` therefore allows `'id' | 'posts.id' | 'authors.id'`.

`SortItemFromCol` sets `col` to `StringReference<DB, TB> & OptionallyQualifiedKey<TB, K>` and has no `output`. `SortItemWithOutput` already requires `output: K` and types `col` as `ReferenceExpression<DB, TB>`. `IsAny` (`0 extends 1 & T ? true : false`) exists so `SortSet<any, …>` stays assignable. `getSortOutput` in `src/cursor.ts` uses `sort.output` when present, otherwise the last segment of `sort.col`, and the seek compares that stored result field to `sort.col`.

## Goals / Non-Goals

**Goals:**

- A joined table union no longer makes every table's qualified column legal for a result field.
- A qualified column stays legal when `output` names the result field.
- A single-table qualified column stays legal.

**Non-Goals:**

- No change to seek SQL, cursor storage, or `getSortOutput`.
- No selection provenance mapping a result field back to its source table.
- No new output requirement for a single-table qualified column.

## Decisions

### Type-only fix

The hole is assignability. The reproduction expects `[{ col: 'authors.id', dir: 'asc' }]` not to extend `SortSet` for result field `id` on `TB` `'posts' | 'authors'`. `getSortOutput` stores `row.id` while order and seek use `authors.id`. Changing the seek or the cursor so a bare `authors.id` walk succeeds would alter runtime behavior the proposal leaves unchanged. Rejecting that column on `SortItemFromCol` makes the illegal sort a type error. Sorts that already typecheck keep the same order, cursor fields, and seek comparison.

Alternative: teach the seek to read a different row field for a qualified column. Rejected. The seek runtime stays as it is.

Alternative: allow `posts.id` for result field `id` only when `id` was selected from `posts`. Rejected. The row type has no source table, so that needs a selection map on `SortSet` and every paginate call. The smaller rule is: any qualified column on a join is legal only with `output`.

### Union distribution is the hole

`TB extends string` distributes over `'posts' | 'authors'`. Each member takes the true branch, so `K` gains both `` `${'posts'}.${K}` `` and `` `${'authors'}.${K}` ``. That is why `authors.id` is a legal `col` for result field `id` on `SortItemFromCol`, with no `output`.

Stopping distribution with `[TB] extends [string]` is not enough. A union of string literals still extends `string`, and `` `${TB}.${K}` `` inside the true branch still expands to every table. The qualified form must be omitted when `TB` is a union. Only bare `K` remains, so a qualified column is then legal only through `SortItemWithOutput`.

A single string table name is not a union, so it still yields `K | `${TB}.${K}``.

`any` must be exempted before the union check. `IsAny` is already the marker that keeps `SortSet<any, any, any>` assignable for runtime helpers such as `getSortOutput`'s `SortItem<any, any, any, any>`. A conditional on `any` takes both branches, so treating `any` as a joined union would reject a qualified column like `users.id` on `SortSet<any, any, any>`.

Alternative: require `output` for every qualified column, including one table. Rejected. Single-table `table.column` sorts stay legal.

## Risks / Trade-offs

- [A join sort `{ col: 'posts.id' }` with no output becomes a type error even when `id` came from `posts`] → Callers add `output`. Bare `id` on a join still typechecks.
- [Correct `posts.id` without output is rejected along with `authors.id`] → Accepted. There is no selection provenance. `output` is the explicit result-field name.

## Migration Plan

Type-only. No data migration and no cursor version change. Call sites that fail to typecheck add `output` naming the result field. Rollback is reverting `src/sorting.ts`.
