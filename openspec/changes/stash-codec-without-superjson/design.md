# Design

## Context

See proposal.md — Why.

Current example, `README.md:193-196`, still commented and bare:

```ts
  // cursorCodec: stashCodec({
  //   get: (k) => redis.get(k),
  //   set: (k, v) => redis.set(k, v),
  // }),
```

That block sits under the live encrypt line (`README.md:191`) inside one `createPaginator({...})` object. It is commented so the snippet has a single `cursorCodec` key.

`stashCodec` returns `Codec<string, string>` (`src/codec/stash.ts:19`). `encode` does `stash.set(key, value)` with the input unchanged (`src/codec/stash.ts:25-28`). `Stash.set` is `(key: string, value: string) => Promise<void>` (`src/codec/stash.ts:12`).

`resolveCursor` returns the object `{ v, sig, k }` (`src/cursor.ts:160`). `resolvePageTokens` passes that object to `cursorCodec.encode` (`src/cursor.ts:105-106`). `createPaginator` types `cursorCodec` as `Codec<any, string>` (`src/types.ts:60`), so `Codec<string, string>` is accepted. A string-only `set` throws `TypeError: stash received object` (`test/reproductions/cursor-tokens.test.ts:197`). `paginate` wraps a non-`PaginationError` as `Failed to paginate` / `UNEXPECTED_ERROR` (`src/paginator.ts:73-75`).

`superJsonCodec` is `Codec<unknown, string>` and `encode` returns `superjson.stringify(value)` (`src/codec/superJson.ts:9-10`). That string is what `stash.set` can store.

## Goals / Non-Goals

**Goals:**

- The README stash alternative shows `codecPipe(superJsonCodec, stashCodec(stash))`.
- Bare `stashCodec` is not shown as a working `cursorCodec`.

**Non-Goals:**

- Do not stringify inside `stashCodec` or widen `Stash.set`.
- Do not change the `UNEXPECTED_ERROR` wrap.
- Do not edit or green the reproduction `stashCodec used as cursorCodec round-trips a page`.
- Do not retype `cursorCodec` or add a non-string stash error.
- Do not change `test/codec/pipe.test.ts` (that pipe is superjson → base64 → aes → stash, not this two-stage example).

## Decisions

**Replace the example. Leave the codec unchanged.**

`stashCodec` stays `Codec<string, string>`. `encode` keeps passing `value` straight to `stash.set`. Stringifying inside `stashCodec` would break that contract and drop `Date` and `BigInt` handling that `superJsonCodec` already provides. The pipe works because `superJsonCodec.encode` returns a string before `stashCodec.encode` runs.

Replacement for the commented block at `README.md:193-196`. Keep it commented so it stays an alternative to the encrypt `cursorCodec` on line 191 and the object literal still has one active key:

```ts
  // Or keep tokens short by storing the payload server-side (e.g. Redis):
  // cursorCodec: codecPipe(superJsonCodec, stashCodec(stash)),
```

`stash` is the caller's `Stash`. Do not inline a `{ get, set }` object as the codec argument in this example. The export table row for `stashCodec(stash)` (`README.md:184`) can stay; it names the export, it is not a `cursorCodec` assignment.

**Alternatives rejected:**

- Leave the commented bare example: the codecs section keeps teaching a `cursorCodec` that cannot store a page token.
- Uncomment both `cursorCodec` keys in the same object: duplicate key; the later key wins if someone pastes the snippet.
- Make bare `stashCodec` succeed: changes the codec. Out of scope.

## Risks / Trade-offs

- [Copied bare `stashCodec` examples still fail with `Failed to paginate`] → The README no longer shows that shape as the stash example. The reproduction stays red on purpose.
- [Callers must pass a `Stash` that stores strings] → Same `Stash` contract as `src/codec/stash.ts`. Only the documented composition changes.

## Migration Plan

Docs only. No runtime migration. Rollback is reverting the README example.
