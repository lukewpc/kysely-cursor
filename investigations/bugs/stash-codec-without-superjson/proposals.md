# Proposals: stash-codec-without-superjson

## Options

### Option 1: Correct the README stash example

- Change: Replace the commented bare stashCodec Redis block in README.md with cursorCodec: codecPipe(superJsonCodec, stashCodec(stash)). Leave stash encode and paginate's UNEXPECTED_ERROR wrap unchanged.
- Files: README.md
- Risk: Copied bare examples still fail with Failed to paginate, and the bare-codec reproduction stays red.
- Rejected because: Not recorded.

### Option 2: Leave the example and codec

- Change: Do not edit README.md or runtime. Keep the commented bare stashCodec example and the failing reproduction as they are.
- Files: Not recorded.
- Risk: The codecs section keeps teaching a cursorCodec that cannot store a page token.
- Rejected because: The later call says this example change is real; leaving the docs wrong keeps the footgun.

### Option 3: Make the bare codec succeed

- Change: Stringify inside stashCodec.encode or accept non-strings in Stash.set so paginate with stashCodec(stash) resolves a page.
- Files: src/codec/stash.ts
- Risk: Breaks the Codec<string, string> contract and drops Date and BigInt handling that superJsonCodec provides.
- Rejected because: The reproduction wants the bare codec to succeed; the README says change the example, not the codec.


## Recommendation

Later, replace the commented README stash example with codecPipe(superJsonCodec, stashCodec(stash)); leave the codec, the error wrap, and the red reproduction unchanged.

## Why

The example is real and wrong: stashCodec is Codec<string, string>, Stash.set takes a string, and resolvePageTokens encodes { v, sig, k }, so a string store throws and paginate reports UNEXPECTED_ERROR. The working pipe is already codecPipe(superJsonCodec, stashCodec(stash)). Cost is a README correction only; changing the codec or the cursorCodec type would be a second feature.

## Out of scope

Do not make bare stashCodec round-trip a page by stringifying in encode or widening Stash.set. Do not add a non-string stash error or retype cursorCodec to Codec<CursorPayload, string> in this change.
