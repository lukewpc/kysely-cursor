# Design

## Context

See proposal.md — Why. Payload keys use the explicit output alias when set, otherwise the last segment of the source column. `resolveCursor` builds that map with `Object.fromEntries`, so a repeated name keeps one value. `sortSignature` hashes `alias-or-column:direction:nulls` and, once an alias is set, drops the source column. The digest is SHA-256 hex sliced to eight digits. `assertLimitSorts` rejects only an empty list.

## Goals / Non-Goals

**Goals:**

- Reject a repeated resolved output name with `INVALID_SORT` before a query.
- Put the source column into the existing eight-digit signature when an alias is set.
- Leave no-alias preimages, and their digests, unchanged.

**Non-Goals:**

- Making the shared-output walk return `[10, 11, 1]`.
- Storing the full hash or the raw preimage.
- Adding nullability to the signature, or bumping the cursor version.
- Publishing a digest copied from the investigation note.

## Decisions

### Include the source column only when an alias is set

Today each sort contributes `name:direction:nulls`, joined by `|`, then SHA-256 hex sliced to eight digits. `name` is the alias when set, otherwise the source column. Null placement stays `-` when omitted.

When an alias is set, `name` becomes `sourceColumn:alias`, so the fragment is `sourceColumn:alias:direction:nulls`. When no alias is set, the fragment stays `sourceColumn:direction:nulls`.

`posts.created_at` with alias `ts`, descending, and omitted nulls changes from `ts:desc:-` to `posts.created_at:ts:desc:-`. The same shape with `posts.updated_at` differs. A list with no alias is byte-for-byte the same preimage as today.

The slice stays eight hex digits. Do not store the full hash.

Any digest written into a test, README, or comment MUST be computed during implementation from that preimage. Do not copy `c463e5b1`, `23a670db`, or `2d6e6ca9`. Review was partial: those recorded values were not recomputed. The note also assigns the two-key digest to a one-key example, so those hex strings are not acceptance criteria.

**Alternative:** store the full SHA-256 or the raw preimage. Rejected. It changes every token, including sorts that already hash the column, and it does not reject duplicate names.

### Reject the list; do not repair the walk

`assertLimitSorts` throws `INVALID_SORT` when two sorts resolve to the same output name, using the same name rule as payload keys, before `paginate` reads a cursor or runs SQL.

**Alternative:** store both cursor values under distinct keys so the `author_id` / `id` walk returns `[10, 11, 1]`, and leave duplicate names legal. Rejected. Both sorts read `row.id`. The cursor never sees `author_id`. A green walk drops or repeats rows once those values differ. `test/reproductions/sql-clauses.test.ts` currently expects `[10, 11, 1]`. That assertion locks the wrong fix. Change it to expect `INVALID_SORT`.

`resolveCursor` stays a last-write-wins map. The guard makes that map unreachable for a repeated name. Do not give the two sorts different payload keys.

No cursor version bump. Sorts without an alias keep today's digest. Sorts with an alias get a new digest, so old tokens fail the existing signature check as `INVALID_TOKEN`.

## Risks / Trade-offs

- [Aliased cursors already in clients stop matching] → Callers refetch the first page. Document the break. No-alias cursors keep working.
- [Eight hex digits can still collide and fail open] → Accepted. Lengthening the digest is a separate token-format change and is out of scope.
- [Non-string expression columns are still not spelled as SQL text] → Unchanged. Only the configured source column string enters the preimage.

## Migration Plan

- Ship the guard and the preimage change together.
- Clients that set an output alias must drop existing page tokens and start again. A reused token fails `INVALID_TOKEN`.
- Clients that never set an alias need no migration.
- Rollback is reverting the preimage. Tokens minted with the new alias preimage would then fail the old check. No data migration.
