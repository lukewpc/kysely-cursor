# Full-precision timestamp cursors

**Kind:** Idea
**Related:** [sub-millisecond timestamps](../bugs/submillisecond-timestamps.md)

## Proposal

Give callers a way to put the database's text form in the cursor without hand-writing the projection.

```ts
const sorts = [
  { col: 'posts.created_at', dir: 'desc', notNull: true, precision: 'text' },
  { col: 'posts.id', dir: 'desc' },
]
```

`precision: 'text'` would select `created_at::text` (Postgres), `CONVERT(varchar(33), created_at, 127)` (SQL Server), or `DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s.%f')` (MySQL) under a private output name, order by the original column, and store the string. The seek compares the original column to that string, which each engine casts back to a timestamp without dropping microseconds.

A smaller version is docs-only: a snippet in the quick start that selects ``sql<string>`created_at::text`.as('created_at_key')`` and sorts on `output: 'created_at_key'`. Ship the snippet first. Add the helper if the snippet is easy to get wrong per dialect.

## Constraints

- The string format has to sort the same way as the timestamp, or the `ORDER BY` must stay on the timestamp column while the cursor holds the canonical text. Ordering by the text is safe only when the format is fixed-width and zero-padded, which the formats above are.
- Do not parse the string back into `Date` inside the codec. A custom scalar codec that leaves strings alone is enough. SuperJSON will also leave strings alone.
- `Date` remains valid for `timestamp(3)` and for values the app wrote from `new Date()`.

## Test

The failing reproduction in `test/reproductions/timestamp-precision.test.ts` should pass once the walk stores text. Keep a `Date` walk next to it that still shows the replay, so the default path does not quietly look fixed.
