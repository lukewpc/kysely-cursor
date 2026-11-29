# Proof: full-precision-timestamps

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Showed the encode path in-process: paginate a driver Date through the default SuperJSON codec, confirm SortItem has no precision, and confirm the reproduction still expects [1, 2] on that Date select. No database.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && node /tmp/full-precision-timestamps-proof.mjs
```

- Exit code: 0

```
jsIsoFromMicros 2023-01-01T00:00:00.000Z
date superjson {"json":{"v":1,"sig":"438daadc","k":{"created_at":"2023-01-01T00:00:00.000Z","id":1}},"meta":{"values":{"k.created_at":["Date"]},"v":1}}
createdAtIsDate true; calls orderBy events.created_at, orderBy events.id, limit 2; no select
string superjson k.created_at_key "2023-01-01 00:00:00.000100+00" (no Date meta)
sortTypesHavePrecision false
expect(ids).toEqual([1, 2]); selectsText false; selectsCreatedAt true
```


## Proved

SortItem has no precision field. paginate ignored precision:'text', did not select a cast, and SuperJSON stored the driver Date as 2023-01-01T00:00:00.000Z (new Date already dropped .000100). output:'created_at_key' stored the full string instead. timestamp-precision.test.ts still selects created_at and expects ids [1, 2].

## Disproved

Not recorded.

## Not tested

The Postgres reproduction was not executed, so the live id sequence was not observed. Encode and the test source were enough; the hint says not to start Postgres.

## Prototype

Script /tmp/full-precision-timestamps-proof.mjs imports dist/index.js, paginates a fake query that returns Date rows, and prints the decoded SuperJSON cursor. No sockets or containers.
