# Review: runtime-dependencies

- Verdict: partial
- Recommendation stands: yes

## What holds

package.json lists superjson ^2.2.6 and zod ^4.4.3 as dependencies and only kysely as a peer; the first command tail matches. dist/index.js:2-4 imports both. paginate defaults to codecPipe(superJsonCodec, base64UrlCodec). decodeCursorPayload then runs codec.decode and the only Zod schema, k: z.record(z.string(), z.any()). superJsonCodec.decode is superjson.parse with no allowlist. README.md still documents that default.

## What fails

Not every decoded cursor is superjson.parse'd: an offset cursor returns before codec.decode and Zod. superjson.parse runs for keyset tokens only when that codec is in the pipe. The cited node tail is not /tmp/runtime-dependencies-proof.mjs stdout (it JSON.stringifies a report), so Date revival and the forged Map were not shown.

## Evidence gaps

Did not re-run the script. The rg tail also drops other src hits, including the index.ts re-export, the paginator import, and superjson.stringify.

## Revised recommendation

Not recorded.
