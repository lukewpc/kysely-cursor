# Investigation: stash-ttl

- Category: ideas
- Source: docs/ideas/stash-ttl.md
- README call: idea

- Verified: yes
- Agrees with README: yes

## Claim

stashCodec stores each payload under a new random UUID via Stash.set(key, value) and never expires it. Stash and stashCodec have no ttlSec option.

## Code path

src/codec/stash.ts

## Evidence

- `src/codec/stash.ts:19-29` — stashCodec takes only a stash. encode calls randomUUID then stash.set(key, value). decode returns the stored string or throws 'Stash key not found' when get is null or undefined.
- `README.md:192-196` — The commented Redis example is redis.set(k, v) with no EX or TTL, so keys the example stores are not given an expiry.
- `src/cursor.ts:68-74` — decodeCursorPayload wraps any codec decode throw, including the stash not-found Error, as PaginationError with code INVALID_TOKEN.
- `docs/README.md:81-93` — The Ideas table lists ideas/stash-ttl.md as expiring stash entries, a capability not filed under bugs to fix.

## Tests named

Not recorded.

## Disagreement

Not recorded.

## Unknowns

Not recorded.
