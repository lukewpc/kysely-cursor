# Proposals: runtime-dependencies

## Options

### Option 1: Keep the published contract

- Change: Leave the default codec as SuperJSON then base64url, keep the Zod envelope with z.any() key values, and keep superjson and zod as required dependencies.
- Files: package.json, dist/index.js, src/paginator.ts, src/cursor.ts, src/codec/superJson.ts, README.md
- Risk: Every install still pulls both libraries, and every token still runs a general SuperJSON parse plus a schema that accepts non-scalars.
- Rejected because: Not recorded.

### Option 2: Scalar default, optional peer

- Change: Export a scalar codec as the paginate default (tagged Date and bigint only), keep superJsonCodec for opt-in callers, move superjson to an optional peer, and replace the Zod schema with a function.
- Files: src/paginator.ts, src/cursor.ts, src/codec/superJson.ts, src/index.ts, package.json, README.md
- Risk: Date and bigint tokens break unless the tags match SuperJSON, and a root superJsonCodec export still loads superjson unless it moves to a subpath.
- Rejected because: This rewrites the documented SuperJSON default and the dependency contract; it is a breaking design change, not a defect fix.

### Option 3: Optional peers, same imports

- Change: Move superjson and zod to optional peerDependencies while leaving the default codec and the Zod schema imported from the published entry.
- Files: package.json, dist/index.js
- Risk: An install that omits the peers fails as soon as dist/index.js loads, because both import statements stay.
- Rejected because: The note makes them optional only after the default path stops importing them; peers alone make the entry unloadable.


## Recommendation

Keep the published contract: the default codec stays SuperJSON then base64url, Zod stays the envelope check, and superjson and zod stay required dependencies.

## Why

The contract stays. README.md defines the default as SuperJSON then base64url, and Date and bigint round-trips depend on it. package.json requires both; tsup leaves them external, so dist/index.js imports them. paginate uses that codec, then superjson.parse and one Zod schema with z.any() keys. That is the design, not a wrong page. A scalar default and optional superjson peer would change tokens and installs and take on the untrusted-cursor allowlist.

## Out of scope

Do not replace the default SuperJSON codec, drop zod, or mark either library an optional peer while dist/index.js still imports it. Do not claim a scalar codec restores microseconds the driver dropped, or use it to accept the non-scalar cursor reproduction.
