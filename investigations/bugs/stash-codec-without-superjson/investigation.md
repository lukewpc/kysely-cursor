# Investigation: stash-codec-without-superjson

- Category: bugs
- Source: docs/bugs/stash-codec-without-superjson.md
- README call: later

- Verified: yes
- Agrees with README: yes

## Claim

Bare stashCodec still cannot store a page token: encode forwards the { v, sig, k } object to Stash.set, which accepts only a string, and paginate wraps that throw as UNEXPECTED_ERROR ('Failed to paginate'). The project README example is still the bare codec. Change that example to codecPipe(superJsonCodec, stashCodec(stash)); do not make the reproduction succeed. cursorCodec remains Codec<any, string>.

## Code path

src/codec/stash.ts

## Evidence

- `README.md:192-196` — The codecs section still shows a commented cursorCodec that is stashCodec alone, with set forwarding the value straight to redis.set.
- `src/codec/stash.ts:12-28` — Stash.set is (key: string, value: string). stashCodec is Codec<string, string> and encode calls stash.set(key, value) with the encode input unchanged.
- `src/cursor.ts:105-160` — resolvePageTokens passes resolveCursor(row, sorts) to cursorCodec.encode. resolveCursor returns the object { v: CURSOR_VERSION, sig, k }, not a string.
- `src/paginator.ts:73-75` — A non-PaginationError from encode, including a string-only stash TypeError, is rethrown as message 'Failed to paginate' and code UNEXPECTED_ERROR.
- `test/reproductions/cursor-tokens.test.ts:192-210` — The fake set throws TypeError when value is not a string, but the test expects paginate with bare stashCodec(stash) to resolve a page.

## Tests named

- `test/reproductions/cursor-tokens.test.ts` — stashCodec used as cursorCodec round-trips a page
- `test/codec/pipe.test.ts` — works end-to-end with real codecs (superjson -> base64 -> aes -> stash)

## Disagreement

Not recorded.

## Unknowns

Not recorded.
