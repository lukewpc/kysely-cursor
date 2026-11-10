# Updates to a sort column cross the cursor

**Kind:** Design issue
**Status:** Open. Inherent to keyset pagination. Missing from the FAQ.

## Summary

The README says keyset pagination avoids skipped and duplicated rows when rows are inserted or deleted during a walk. That holds for inserts and deletes of rows whose sort keys are stable, and the dialect tests cover a delete of the row behind the cursor and an insert before the cursor. An `UPDATE` of `created_at`, `score`, or whatever else is in `sorts` moves a row across the cursor. The row is then skipped or seen twice.

## What goes wrong

The seek is "rows strictly after this key." A row that was on page 1 and whose `created_at` is updated to a later instant appears again on a later page. A row that was on a future page and is updated to an earlier instant never appears. Deletes of the boundary row are fine: the comparison is strict, so the next page starts after that key even if the row is gone.

Concurrent inserts of new keys are the case keyset handles well. The FAQ does not mention sort-key updates, so the concurrency paragraph reads as general stability.

## Direction

Add a FAQ sentence: keyset pages are stable when membership changes and sort keys do not. If a sort column is mutable, expect a row to move. Callers who need a stable snapshot can run the walk in one transaction at `REPEATABLE READ` or `SNAPSHOT`. The library does not need to open that transaction. The docs need to say it.
