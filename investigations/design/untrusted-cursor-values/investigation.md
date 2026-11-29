# Investigation: untrusted-cursor-values

- Category: design
- Source: docs/design/untrusted-cursor-values.md
- README call: design

- Verified: yes
- Agrees with README: yes

## Claim

Default tokens are SuperJSON then base64url. Zod still allows any k value via z.any(), including nested objects and revived Map, Set, NaN, and Infinity, and nothing caps token length or offset. maxLimit stays optional and unlimited; a non-positive maxLimit is INVALID_LIMIT from assertLimitSorts, and createPaginator does not validate it. decodeCursor still prefers nextPage over offset.

## Code path

src/cursor.ts; src/paginator.ts

## Evidence

- `/home/luke/projects/open_source/kysely-cursor/src/cursor.ts:20-24` — CursorPayloadSchema checks v and sig, then k as z.record(z.string(), z.any()). A nested object such as created_at: { nested: true } passes; there is no scalar allowlist.
- `/home/luke/projects/open_source/kysely-cursor/src/cursor.ts:48-86` — decodeCursor returns nextPage when that key is present, so offset is ignored. Offset is rejected only when it is not an integer or is negative. decodeCursorPayload decodes the whole token and safeParses it, with no length cap.
- `/home/luke/projects/open_source/kysely-cursor/src/paginator.ts:12-15` — createPaginator only spreads options into paginate and paginateWithEdges. It never reads maxLimit, so maxLimit: 0 does not throw at construction.
- `/home/luke/projects/open_source/kysely-cursor/src/paginator.ts:98-109` — assertLimitSorts throws INVALID_LIMIT for a non-positive limit and, only when maxLimit is defined, for a non-positive maxLimit or limit above it. Unset maxLimit means no cap. The same client code covers both.
- `/home/luke/projects/open_source/kysely-cursor/node_modules/superjson/dist/transformer.js:47-62` — Default SuperJSON simpleRules revive Set, Map, and non-finite numbers (NaN, Infinity, -Infinity). superJsonCodec.parse uses SuperJSON.parse, so those values can land in k.

## Tests named

- `test/reproductions/cursor-tokens.test.ts` — rejects a cursor value that is not a scalar
- `test/reproductions/cursor-tokens.test.ts` — createPaginator rejects a non-positive maxLimit

## Disagreement

Not recorded.

## Unknowns

Not recorded.
