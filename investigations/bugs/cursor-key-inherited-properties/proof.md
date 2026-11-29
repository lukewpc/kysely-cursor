# Proof: cursor-key-inherited-properties

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Ran the existing no-server reproduction that calls classifyKeyset with an omitted toString sort output. Did not edit the library or the test. A failing assertion is the proof of current behavior.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run test/reproductions/cursor-tokens.test.ts -t "rejects a cursor that omits an inherited property name"
```

- Exit code: 1

```
FAIL  test/reproductions/cursor-tokens.test.ts > cursor token reproductions > rejects a cursor that omits an inherited property name
AssertionError: expected function to throw an error, but it didn't
 ❯ test/reproductions/cursor-tokens.test.ts:99:54
     99|     expect(() => classifyKeyset(inherited, payload)).toThrowError(expe…
Test Files  1 failed (1)
     Tests  1 failed | 10 skipped (11)
```


## Proved

Exit 1: classifyKeyset on sorts [{output:'toString'}, {col:'users.id'}] with payload.k {id:1} does not throw INVALID_TOKEN. The reproduction expects that code and the assertion is 'expected function to throw an error, but it didn't'. Omitted toString passes `key in payload.k`. Leave stands; the red test does not promote Object.hasOwn.

## Disproved

Not recorded.

## Not tested

Did not execute constructor or valueOf, buildCursorPredicateRecursive, buildPlainOrPredicate, buildRowComparePredicate, or paginate wrapping a driver error as UNEXPECTED_ERROR. Those paths use the same `in` check in source but this case only calls classifyKeyset. No database.

## Prototype

Not recorded.
