# Result: stash-codec-without-superjson

- Category: bugs
- Source: docs/bugs/stash-codec-without-superjson.md
- README call: later
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Later, replace the commented README stash example with codecPipe(superJsonCodec, stashCodec(stash)); leave the codec, the error wrap, and the red reproduction unchanged.

## Why this decision

The example is real and wrong: stashCodec is Codec<string, string>, Stash.set takes a string, and resolvePageTokens encodes { v, sig, k }, so a string store throws and paginate reports UNEXPECTED_ERROR. The working pipe is already codecPipe(superJsonCodec, stashCodec(stash)). Cost is a README correction only; changing the codec or the cursorCodec type would be a second feature.

## Proof summary

Bare stashCodec as cursorCodec does not store a page token. paginate rejects (exit 1) with PaginationError 'Failed to paginate' and code UNEXPECTED_ERROR, caused by TypeError 'stash received object' from Stash.set via stashCodec.encode (src/codec/stash.ts:27) and resolvePageTokens (src/cursor.ts:105). The reproduction that wants the bare codec to succeed stays red. README.md still shows the commented bare stashCodec example.

Disproved: The reproduction's expectation that paginate with bare stashCodec resolves a page is false.

Not tested: Not recorded.

## Review

stashCodec.encode passes its input to Stash.set unchanged (stash.ts:12,27). resolveCursor returns {v,sig,k}; resolvePageTokens encodes it (cursor.ts:105,160). paginator.ts:73-75 wraps that as Failed to paginate / UNEXPECTED_ERROR. README.md:193-196 is still commented bare stashCodec. cursorCodec is Codec<any, string> (types.ts:60). Vitest exit 1: TypeError 'stash received object' at test:197 via stash.ts:27 and cursor.ts:105.

Gaps: pipe.test.ts is superjson→base64→aes→stash, not codecPipe(superJsonCodec, stashCodec(stash)), and its set does not reject objects. The two-stage pipe is still the right example: superJsonCodec.encode returns a string.

## Follow-ups

Not recorded.

pipe.test.ts is superjson→base64→aes→stash, not codecPipe(superJsonCodec, stashCodec(stash)), and its set does not reject objects. The two-stage pipe is still the right example: superJsonCodec.encode returns a string.
