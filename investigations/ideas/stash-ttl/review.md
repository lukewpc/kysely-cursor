# Review: stash-ttl

- Verdict: confirmed
- Recommendation stands: yes

## What holds

stashCodec takes only a stash, encode does randomUUID() then Stash.set(key, value), and decode throws 'Stash key not found' on null or undefined. Stash.set has no ttlSec. README redis.set(k, v) has no EX. decodeCursorPayload wraps decode throws as INVALID_TOKEN. docs/README lists stash-ttl under Ideas. The proof script matches dist: length 1, set argc 2, extra {ttlSec:60} ignored, no ttl in the function source.

## What fails

Not recorded.

## Evidence gaps

Not recorded.

## Revised recommendation

Not recorded.
