# Review: not-null-is-unchecked

- Verdict: partial
- Recommendation stands: yes

## What holds

SQLite uniform notNull sorts use row compare: sqlite.ts sets supportsRowValueCompare, and keyset.ts:189-203 emits (cols) op (vals) with no IS NULL. paginator.ts:48-72 does not recheck keys; hasNextPage is !!nextPage. Vitest received [3, 1] against [3, 1, 2] and did not throw. MySQL meta forces null_safe_or. sortSignature omits notNull. Omitting the flag stays null-safe.

## What fails

The claim that classifyKeyset falls back to null-safe SQL only for explicit nulls or a null cursor value does not match keyset.ts. Lines 46-47 also return null_safe when a leading key omits notNull. A null final value throws INVALID_TOKEN at lines 38-42 instead of falling back. The 44-50 observation already includes that omitted-notNull branch.

## Evidence gaps

Commands were not re-run. The node script prints JSON and exits 0 only if those facts hold; the recorded tail is a summary, not raw stdout. pagination.test-d.ts was not executed, and a column typed any still allows notNull: true. No live MySQL, Postgres, or SQL Server walk.

## Revised recommendation

Not recorded.
