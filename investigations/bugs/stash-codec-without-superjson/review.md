# Review: stash-codec-without-superjson

- Verdict: confirmed
- Recommendation stands: yes

## What holds

stashCodec.encode passes its input to Stash.set unchanged (stash.ts:12,27). resolveCursor returns {v,sig,k}; resolvePageTokens encodes it (cursor.ts:105,160). paginator.ts:73-75 wraps that as Failed to paginate / UNEXPECTED_ERROR. README.md:193-196 is still commented bare stashCodec. cursorCodec is Codec<any, string> (types.ts:60). Vitest exit 1: TypeError 'stash received object' at test:197 via stash.ts:27 and cursor.ts:105.

## What fails

Not recorded.

## Evidence gaps

pipe.test.ts is superjson→base64→aes→stash, not codecPipe(superJsonCodec, stashCodec(stash)), and its set does not reject objects. The two-stage pipe is still the right example: superJsonCodec.encode returns a string.

## Revised recommendation

Not recorded.
