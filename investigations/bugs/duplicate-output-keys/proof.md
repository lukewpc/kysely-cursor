# Proof: duplicate-output-keys

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Corepack pnpm failed its keyid check, so the named cases ran via the project vitest binary. Also recomputed the 8-hex prefixes and logged the in-memory seek from dist.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && ./node_modules/.bin/vitest run test/reproductions/sql-clauses.test.ts -t "visits every row when two sort keys share an output name"
```

- Exit code: 1

```
FAIL test/reproductions/sql-clauses.test.ts > SQL clause reproductions > visits every row when two sort keys share an output name
AssertionError: expected [ 10 ] to deeply equal [ 10, 11, 1 ]

- Expected
+ Received

  [
    10,
-   11,
-   1,
  ]
```

### Command 2

```
cd /home/luke/projects/open_source/kysely-cursor && ./node_modules/.bin/vitest run test/reproductions/cursor-tokens.test.ts -t "sort signature changes when the column changes and the output name does not"
```

- Exit code: 1

```
FAIL test/reproductions/cursor-tokens.test.ts > cursor token reproductions > sort signature changes when the column changes and the output name does not
AssertionError: expected 'c463e5b1' to not deeply equal 'c463e5b1'
```

### Command 3

```
node --input-type=module -e "sha256 hex slice(0,8) of ts:desc:- and ts:desc:-|id:desc:-"
```

- Exit code: 0

```
{
  "oneKey": "23a670db",
  "twoKey": "c463e5b1",
  "oneKeyFull": "23a670db417440c9d1ab3a1fd9995bf04167355a1d4dcfdfbd6b867f1aea93f2",
  "twoKeyFull": "c463e5b19eb5a10651942d8838bfef351a847058692e9b786e55f2ea7a65f1b1"
}
```

### Command 4

```
node /tmp/duplicate-output-keys-proof.mjs
```

- Exit code: 0

```
page1 k={"v":1,"sig":"2d6e6ca9","k":{"id":10}} ids=[10]
page2 ids=[] sql=where ("links"."author_id", "links"."id") > (?, ?) params=[10,10,2]
error=null
```


## Proved

Page size 1 on the shared-output links sorts returns [10] then []. Cursor k is only {id:10}; author_id is dropped. The seek is (links.author_id, links.id) > (?, ?) bound to 10, 10. No INVALID_SORT. The two-key created_at and updated_at sorts both sign as c463e5b1. Preimage ts:desc:- is 23a670db; ts:desc:-|id:desc:- is c463e5b1.

## Disproved

The note assigns c463e5b1 to its one-key created_at and updated_at examples. That preimage ts:desc:- hashes to 23a670db. c463e5b1 is the two-key preimage ts:desc:-|id:desc:- that the cursor-tokens sorts share. The README digest correction holds.

## Not tested

Did not feed a created_at token into an updated_at paginate. Those two signatures are identical, which is the inequality check paginate uses.

## Prototype

/tmp/duplicate-output-keys-proof.mjs imports dist/index.js plus project kysely and better-sqlite3, pages an in-memory links table, and prints items, decoded k, and seek SQL. No sockets.
