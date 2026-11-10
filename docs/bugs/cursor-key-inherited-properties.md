# Missing cursor keys use `in`

**Kind:** Bug
**Status:** Open
**Reproduction:** `test/reproductions/cursor-tokens.test.ts` (`rejects a cursor that omits an inherited property name`)

## Summary

The missing-key check is `key in payload.k`. That walks `Object.prototype`. A sort output named `toString`, `constructor`, or `valueOf` looks present when the payload has no such field. The value used in SQL is the inherited function.

## What goes wrong

```ts
const payload = { v: 1, sig, k: { id: 1 } }
'toString' in payload.k // true
payload.k.toString // function
```

`classifyKeyset`, `buildCursorPredicateRecursive`, `buildPlainOrPredicate`, and `buildRowComparePredicate` all use `in`. A tampered or partial token whose missing field happens to be an `Object.prototype` name skips `INVALID_TOKEN`. The comparison then binds a function. Drivers throw, and `paginate` reports `UNEXPECTED_ERROR` instead of `INVALID_TOKEN`.

Column names like `toString` are uncommon. The check is still wrong for every payload, because the set of inherited names is fixed and the token is client-controlled.

`Object.fromEntries` during encode creates an own property, so a real `toString` column with a present value still works. The bug is the missing-key path.

## Direction

Use `Object.hasOwn(payload.k, key)` everywhere a cursor field is read. The reproduction builds a sort whose first output is `toString`, omits that field from `k`, and expects `INVALID_TOKEN` from `classifyKeyset`.
