# Result: runtime-dependencies

- Category: design
- Source: docs/design/runtime-dependencies.md
- README call: design
- Decision: accept
- Confidence: medium
- Investigation: verified
- Review: partial
- Proof commands: 3

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Keep the published contract: the default codec stays SuperJSON then base64url, Zod stays the envelope check, and superjson and zod stay required dependencies.

## Why this decision

The contract stays. README.md defines the default as SuperJSON then base64url, and Date and bigint round-trips depend on it. package.json requires both; tsup leaves them external, so dist/index.js imports them. paginate uses that codec, then superjson.parse and one Zod schema with z.any() keys. That is the design, not a wrong page. A scalar default and optional superjson peer would change tokens and installs and take on the untrusted-cursor allowlist.

## Proof summary

package.json dependencies are superjson ^2.2.6 and zod ^4.4.3; peers are only kysely. dist/index.js imports both, has one z.object and one z.any(), calls superjson.parse, and defaults cursorCodec. Omitting cursorCodec made nextPage a SuperJSON envelope; decode revived Date and bigint. A token with a nested object, a Map, and a bigint was accepted (exit 0).

Disproved: Not recorded.

Not tested: Not recorded.

## Review

package.json lists superjson ^2.2.6 and zod ^4.4.3 as dependencies and only kysely as a peer; the first command tail matches. dist/index.js:2-4 imports both. paginate defaults to codecPipe(superJsonCodec, base64UrlCodec). decodeCursorPayload then runs codec.decode and the only Zod schema, k: z.record(z.string(), z.any()). superJsonCodec.decode is superjson.parse with no allowlist. README.md still documents that default.

Gaps: Did not re-run the script. The rg tail also drops other src hits, including the index.ts re-export, the paginator import, and superjson.stringify.

## Follow-ups

Not recorded.

Did not re-run the script. The rg tail also drops other src hits, including the index.ts re-export, the paginator import, and superjson.stringify.
