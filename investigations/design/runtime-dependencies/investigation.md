# Investigation: runtime-dependencies

- Category: design
- Source: docs/design/runtime-dependencies.md
- README call: design

- Verified: yes
- Agrees with README: yes

## Claim

zod and superjson are still required dependencies on the default request path: dist/index.js imports both, paginate defaults to superJsonCodec, and every decoded token is superjson.parse'd then checked by one Zod schema whose key values are z.any().

## Code path

src/paginator.ts

## Evidence

- `package.json:70-73` — Runtime dependencies are superjson ^2.2.6 and zod ^4.4.3, so installing the package installs both.
- `dist/index.js:2-4` — The tsup build leaves both external: the published entry imports superjson and zod instead of inlining them.
- `src/paginator.ts:10-23` — DEFAULT_CURSOR_CODEC is codecPipe(superJsonCodec, base64UrlCodec), and paginate uses that codec when cursorCodec is omitted.
- `src/cursor.ts:20-86` — The only Zod schema is {v: literal 1, sig: string, k: record<string, any>}. decodeCursorPayload runs codec.decode and then CursorPayloadSchema.safeParse on every token.
- `src/codec/superJson.ts:1-12` — superJsonCodec is superjson.stringify/parse with no scalar allowlist. The comment says it preserves Date and BigInt.

## Tests named

Not recorded.

## Disagreement

Not recorded.

## Unknowns

Not recorded.
