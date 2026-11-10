# Stash entries should expire

**Kind:** Idea
**Related:** [stashCodec without superjson](../bugs/stash-codec-without-superjson.md)

## Proposal

`Stash.set` writes a key forever. Every page view inserts a row. A Redis used as the README suggests fills up. Cursors are short-lived.

```ts
type Stash = {
  get: (key: string) => Promise<string | null | undefined>
  set: (key: string, value: string, opts?: { ttlSec?: number }) => Promise<void>
}

stashCodec(stash, { ttlSec: 60 * 60 })
```

`stashCodec` passes `ttlSec` on every `set`. Callers who ignore the third argument keep today's behavior. The Redis example becomes `redis.set(key, value, 'EX', opts?.ttlSec ?? 3600)`.

Encode-once (see [edges re-encoded](../bugs/edges-reencoded.md)) matters more once each write has a cost. A page of 25 edges should not insert 25 keys plus start and end.

## Constraints

- Expired `get` returns null. That already becomes `INVALID_TOKEN` via the "not found" throw. Document the client behavior: a cursor older than the TTL is a restart at page 1, same as a version mismatch.
- Do not refresh the TTL on `get` by default. Sliding expiration keeps a crawler alive forever. Make `sliding: true` explicit.
- Keys are `randomUUID()`. No need to hash the payload. Duplicate encodes of the same payload should still be one key once encoding is deduped. TTL does not fix duplicate writes by itself.

## Test

A fake stash records the third argument. `stashCodec(stash, { ttlSec: 60 })` calls `set` with `{ ttlSec: 60 }`. `get` of a missing key still throws the existing not-found error.
