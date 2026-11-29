# Proposals: stash-ttl

## Options

### Option 1: Defer optional ttlSec

- Change: Leave Stash.set(key, value) and stashCodec(stash) unchanged. Later, add only optional stashCodec(stash, { ttlSec }) that calls set(key, value, { ttlSec }) when ttlSec is set. Two-arg set stays valid. A missing get still throws 'Stash key not found'. No sliding flag.
- Files: src/codec/stash.ts, README.md, test/codec/stash.test.ts
- Risk: A Redis set copied from the README still never expires, and each encode still inserts its own key until encode-once lands.
- Rejected because: Not recorded.

### Option 2: Build the ttl forward now

- Change: Widen exported Stash.set with optional { ttlSec } and pass it from stashCodec(stash, { ttlSec }). Point the README Redis snippet at redis.set(key, value, 'EX', opts?.ttlSec ?? 3600). Assert a fake stash records { ttlSec: 60 }.
- Files: src/codec/stash.ts, src/index.ts, README.md, test/codec/stash.test.ts
- Risk: Public Stash changes before encode-once. The example's ?? 3600 expires keys even when the codec omits ttlSec, and it still shows a bare stashCodec.
- Rejected because: This is an unimplemented idea, not a bug. Callers can already expire inside set, and the example rewrite belongs with the superjson pipe, not a second feature.

### Option 3: Drop the codec option

- Change: Do not add ttlSec. Document that expiry stays in the caller-supplied set, for example redis.set(k, v, 'EX', 3600). The library keeps storing until that adapter deletes the key.
- Files: README.md
- Risk: One shared Stash cannot carry a per-codec TTL, and in-memory or filesystem adapters get no common option.
- Rejected because: A set closure only helps stores whose set already accepts a TTL, and it drops the note's explicit non-sliding codec argument.


## Recommendation

Defer stash expiry: keep two-arg set, and later add only optional stashCodec(stash, { ttlSec }) that forwards { ttlSec } with no sliding refresh and no default expiry.

## Why

docs/README calls this an idea, and the code matches: stashCodec writes randomUUID keys through Stash.set(key, value) and never expires them. A missing get already throws 'Stash key not found', which decodeCursorPayload wraps as INVALID_TOKEN. Callers own set, so Redis EX can be closed over today. Widening exported Stash should wait until encode-once, because each page still writes one key per encode, and until the README example is the superjson pipe rather than a bare stashCodec.

## Out of scope

Do not refresh TTL on get (no default sliding). Do not expire keys when ttlSec is omitted. Do not make bare stashCodec store cursor objects. Do not treat TTL as the fix for encoding a row once per token, and do not replace randomUUID with a payload hash.
