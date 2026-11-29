# Proof: sort-key-updates

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Read docs/design/sort-key-updates.md, the seek in src/keyset.ts (plain OR and row compare) and src/cursor.ts (null-safe), README Why keyset and FAQ, and the insert/delete cases in test/dialect/shared.ts. Proved with an in-memory SQLite script on dist, plus a source search for updateTable and transaction(.

## Commands

### Command 1

```
node /tmp/sort-key-updates-proof.mjs
```

- Exit code: 0

```
SQL row_compare_asc: select "id", "score" from "posts" where ("posts"."score", "posts"."id") > (?, ?) | params [20,2]
SQL plain_or_asc: select "id", "score" from "posts" where ("posts"."score" > ? or ("posts"."score" = ? and "posts"."id" > ?)) | params [20,20,2]
{"control":{"page1":[1,2],"rest":[3,4,5,6],"boundary":{"id":2,"score":20}},"insertBefore":{"page1":[1,2],"rest":[3,4,5,6]},"deleteBoundary":{"page1":[1,2],"rest":[3,4,5,6]},"repeat":{"page1":[1,2],"rest":[3,4,5,6,1]},"skip":{"page1":[1,2],"rest":[3,4,6]},"repeatPlain":[3,4,5,6,1],"skipPlain":[3,4,6],"repeatNull":[3,4,5,6,1],"skipNull":[3,4,6],"docs":{"whyMentionsInsertDelete":true,"whyMentionsSortUpdate":false,"faqMentionsMutableSort":false}}
PASS sort-key update crossed the cursor; seek stayed strictly after stored keys
```

### Command 2

```
rg -n "inserted before the cursor|deleted mid-walk|updateTable|set\(\{" test/dialect/shared.ts; echo "---"; rg -n "transaction\(|REPEATABLE|SNAPSHOT" src --glob '*.ts' || echo "NO_TX_MATCHES"
```

- Exit code: 0

```
557:  it('is stable when a row is inserted before the cursor mid-walk', async () => {
592:  it('continues cleanly when the row behind the cursor token is deleted mid-walk', async () => {
---
NO_TX_MATCHES
```


## Proved

SQLite limit-2 walk on score,id. Page1 [1,2]. score 10→70 on seen id 1: rest [3,4,5,6,1]. score 50→5 on unseen id 5: rest [3,4,6]. Row-compare, plain OR, and null-safe all repeated and skipped. Insert-before and boundary delete stayed [3,4,5,6]. SQL is (score,id)>(20,2), plain/null-safe > with = only for ties, DESC row compare <. README cites inserts/deletes and "avoids both"; FAQ omits mutable sort keys. shared.ts has those two tests, no updateTable. src starts no transaction.

## Disproved

Not recorded.

## Not tested

DESC was compiled as < but not walked. Postgres, MySQL, and SQL Server containers were not started; the shared emitters were executed on SQLite only.

## Prototype

/tmp/sort-key-updates-proof.mjs imports dist/index.js, uses better-sqlite3 :memory:, pages posts by score,id, updates score between pages, and compiles emitKeysetPredicate for row compare, plain OR, null-safe, and DESC.
