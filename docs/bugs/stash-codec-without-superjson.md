# stashCodec alone cannot store a page token

**Kind:** Bug
**Status:** Open
**Reproduction:** `test/reproductions/cursor-tokens.test.ts` (`stashCodec used as cursorCodec round-trips a page`)

## Summary

The README shows `stashCodec` as a `cursorCodec` by itself:

```ts
cursorCodec: stashCodec({
  get: (k) => redis.get(k),
  set: (k, v) => redis.set(k, v),
}),
```

`paginate` calls `encode` with the payload object `{ v, sig, k }`. `stashCodec` is `Codec<string, string>` and stores that value as the string. A string store rejects it. The pipe that works is `codecPipe(superJsonCodec, stashCodec(stash))`, which is what `test/codec/pipe.test.ts` exercises.

## What goes wrong

`stashCodec.encode` does `stash.set(key, value)` with whatever the previous stage produced. Used alone, `value` is the cursor object.

A Redis-style `set` that only accepts strings throws `TypeError`. `paginate` wraps that as `UNEXPECTED_ERROR` (`Failed to paginate`). The client never receives a token.

An in-memory `Map` that keeps the object reference happens to round-trip, because `decode` returns the same object and Zod accepts it. That is not the store the README describes.

`createAesCodec` has a similar footgun in the other direction: its output is standard base64 (`+`, `/`, `=`). It is URL-safe only when `base64UrlCodec` wraps it, as in the encrypt example.

## Direction

Change the README example to:

```ts
cursorCodec: codecPipe(superJsonCodec, stashCodec(stash))
```

Optionally teach `stashCodec` to reject a non-string with an error that says it must sit after a string codec. A typed `cursorCodec: Codec<CursorPayload, string>` on `createPaginator` would make the broken example a compile error. Today the option is `Codec<any, string>`, so `Codec<string, string>` is accepted.
