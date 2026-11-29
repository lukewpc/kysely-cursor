# Proposal

## Why

The README codecs section still comments a bare `stashCodec({ get, set })` as a `cursorCodec`. `paginate` encodes `{ v, sig, k }`, `Stash.set` accepts only a string, and the throw becomes `UNEXPECTED_ERROR` instead of a page token. The example should be the pipe that already works.

## What Changes

- Replace the commented bare `stashCodec` block in `README.md` (the Redis alternative at lines 193–196) with `cursorCodec: codecPipe(superJsonCodec, stashCodec(stash))`.
- Leave `stashCodec`, `Stash.set`, and `paginate`'s `UNEXPECTED_ERROR` wrap unchanged. Do not stringify inside `stashCodec`.
- Leave the red reproduction `stashCodec used as cursorCodec round-trips a page` unchanged. Do not make it pass.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Codec behavior does not change. This change keeps `skip_specs: true` in `.openspec.yaml`.

## Impact

- `README.md` codecs example only.
- No API, dependency, or runtime change.
- `src/codec/stash.ts`, `src/paginator.ts`, and `test/reproductions/cursor-tokens.test.ts` stay untouched.
