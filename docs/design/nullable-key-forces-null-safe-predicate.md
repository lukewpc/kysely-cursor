# One nullable key forces the slow predicate

**Kind:** Design issue
**Status:** Open. Behavior is intentional. The cost is the issue.

## Summary

`classifyKeyset` returns `null_safe` if any leading sort omits `notNull`, sets `nulls`, or carries a null cursor value. The whole predicate is then the recursive `OR` tree, including columns that are non-null and uniform.

## What goes wrong

A feed sorted by `created_at` (non-null), `status` (nullable), `id` cannot use `(created_at, id)` row compare. On Postgres the default null-safe shape is an index scan plus filter. The bench README compares that plan to `OFFSET`: rows removed by the filter track the skip distance. `notNull: true` on every leading key is what flips Postgres and SQLite to an index condition.

The fallback is the right default. Omitting `notNull` must stay correct for nulls. The cost is that one nullable key in the middle disables the fast path for the prefix too.

MySQL never leaves the null-safe tree (`supportsPlainOrKeyset: false`, `supportsRowValueCompare: false`), even when every key is `notNull`. That choice matches the benches. It also means the `notNull` flag does not change MySQL SQL at all.

## Direction

A hybrid predicate can seek on the non-null prefix and use the null-safe tree only at the first nullable key. Sketch in [hybrid row compare](../ideas/hybrid-row-compare.md). Correctness stays with the null-safe rules for the nullable key and everything after it. The prefix uses a range.

Do not flip the default to row compare. The existing `classifyKeyset` tests lock the safe default.
