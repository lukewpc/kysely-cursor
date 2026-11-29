# Result: stash-ttl

- Category: ideas
- Source: docs/ideas/stash-ttl.md
- README call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Defer stash expiry: keep two-arg set, and later add only optional stashCodec(stash, { ttlSec }) that forwards { ttlSec } with no sliding refresh and no default expiry.

## Why this decision

docs/README calls this an idea, and the code matches: stashCodec writes randomUUID keys through Stash.set(key, value) and never expires them. A missing get already throws 'Stash key not found', which decodeCursorPayload wraps as INVALID_TOKEN. Callers own set, so Redis EX can be closed over today. Widening exported Stash should wait until encode-once, because each page still writes one key per encode, and until the README example is the superjson pipe rather than a bare stashCodec.

## Proof summary

stashCodec(stash) and stashCodec(stash, {ttlSec:60}) both call set(key, value) only (argc 2, opts null). Three writes stayed stored with expiresAt null, including two distinct UUID keys for the same payload. A missing get still throws 'Stash key not found'. The built function has length 1 and its source has no ttl, expire, or timer.

Disproved: Not recorded.

Not tested: Not recorded.

## Review

stashCodec takes only a stash, encode does randomUUID() then Stash.set(key, value), and decode throws 'Stash key not found' on null or undefined. Stash.set has no ttlSec. README redis.set(k, v) has no EX. decodeCursorPayload wraps decode throws as INVALID_TOKEN. docs/README lists stash-ttl under Ideas. The proof script matches dist: length 1, set argc 2, extra {ttlSec:60} ignored, no ttl in the function source.

Gaps: Not recorded.

## Follow-ups

Not recorded.

Not recorded.
