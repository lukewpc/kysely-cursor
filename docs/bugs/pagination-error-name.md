# PaginationError.name is "Error"

**Kind:** Bug
**Status:** Open
**Reproduction:** `test/reproductions/cursor-tokens.test.ts` (`PaginationError.name is PaginationError`)

## Summary

`PaginationError` extends `Error` and sets `code`. It does not set `this.name`. In Node, `name` stays `"Error"`.

## What goes wrong

```ts
new PaginationError({ message: 'nope', code: 'INVALID_LIMIT' }).name // "Error"
```

`instanceof PaginationError` still works inside one copy of the package. Logs, APM, and `error.name` switches see a generic `Error`. Callers that branch on `name` because they caught a wrapped cause miss the type.

`cause` is set correctly via `super(message, { cause })`.

## Direction

Set `this.name = 'PaginationError'` in the constructor (and assign `Object.setPrototypeOf` only if an older down-level target needs it). Node 20, the engines floor, already has the right prototype for `extends Error`. The name is the missing piece.
