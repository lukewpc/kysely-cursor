# Proof: submillisecond-timestamps

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Showed JS Date and the pg timestamptz parser drop sub-millisecond digits, SuperJSON keeps that Date, and a compile-only seek binds it with no text cast. Then ran the single Postgres reproduction, which replays row 1.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && node /tmp/submillisecond-timestamps-proof.mjs
```

- Exit code: 0

```
2023-01-01T00:00:00.000123Z -> 2023-01-01T00:00:00.000Z time=1672531200000
2023-01-01T00:00:00.000600Z -> 2023-01-01T00:00:00.000Z time=1672531200000
js_collapsed true
2023-01-01 00:00:00.000100+00 -> 2023-01-01T00:00:00.000Z ctor=Date
2023-01-01 00:00:00.000200+00 -> 2023-01-01T00:00:00.000Z ctor=Date
pg_collapsed true
ROW_SQL select "id", "created_at" from "events" where ("events"."created_at", "events"."id") > ($1, $2) order by "events"."created_at" asc, "events"."id" asc limit $3
ROW_PARAMS Date:2023-01-01T00:00:00.000Z 1 2
PLAIN_PARAMS Date:2023-01-01T00:00:00.000Z Date:2023-01-01T00:00:00.000Z 1
text_projection false
SQLITE_IDS [1,2] copied_full_string true
```

### Command 2

```
cd /home/luke/projects/open_source/kysely-cursor && COREPACK_INTEGRITY_KEYS=0 pnpm exec vitest run test/reproductions/timestamp-precision.test.ts -t "pages each timestamptz row once when values differ by microseconds" --hookTimeout=120000 --testTimeout=30000
```

- Exit code: 1

```
FAIL  test/reproductions/timestamp-precision.test.ts > timestamp precision reproduction > pages each timestamptz row once when values differ by microseconds
AssertionError: expected [ 1, 1, 1, 1 ] to deeply equal [ 1, 2 ]
❯ test/reproductions/timestamp-precision.test.ts:80:17
    80|     expect(ids).toEqual([1, 2])
Test Files  1 failed (1)
Tests  1 failed (1)
```


## Proved

JS Date and pg timestamptz parsing collapse 000123/000600 and 000100/000200 to 2023-01-01T00:00:00.000Z. SuperJSON round-trips that Date and cannot restore dropped digits. Compiled seek binds it via row compare ($1,$2) and plain OR created_at > $1 OR created_at = $2, with no ::text. SQLite text is copied unchanged and pages [1,2]. Postgres Date walk returns [1,1,1,1], so expect [1,2] stays red. README still sorts created_at as Date with no precision warning.

## Disproved

Not recorded.

## Not tested

Not recorded.

## Prototype

Script /tmp/submillisecond-timestamps-proof.mjs imports dist/index.js plus kysely, pg, and better-sqlite3. It prints Date/pg truncation, the SuperJSON payload, compiled row-compare and plain-OR SQL, and a SQLite text walk. No socket.
