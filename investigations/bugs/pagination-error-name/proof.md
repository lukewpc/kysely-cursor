# Proof: pagination-error-name

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Ran the existing PaginationError.name case in test/reproductions/cursor-tokens.test.ts with vitest from the repo root. No database and no library edits. A failing name assertion is the expected proof.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run test/reproductions/cursor-tokens.test.ts -t "PaginationError.name is PaginationError"
```

- Exit code: 1

```
FAIL  test/reproductions/cursor-tokens.test.ts > cursor token reproductions > PaginationError.name is PaginationError
AssertionError: expected 'Error' to be 'PaginationError' // Object.is equality

Expected: "PaginationError"
Received: "Error"

 ❯ test/reproductions/cursor-tokens.test.ts:103:82
    102|   it('PaginationError.name is PaginationError', () => {
    103|     expect(new PaginationError({ message: 'nope', code: 'INVALID_LIMIT…
```


## Proved

The reproduction fails: new PaginationError({ message: 'nope', code: 'INVALID_LIMIT' }).name is "Error", not "PaginationError" (vitest exit 1). src/error.ts extends Error, sets code and cause, and never assigns this.name. README item 10 leaves this cosmetic; the red test does not promote a fix.

## Disproved

Not recorded.

## Not tested

Not recorded.

## Prototype

Not recorded.
