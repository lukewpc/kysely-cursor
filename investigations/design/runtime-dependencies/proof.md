# Proof: runtime-dependencies

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Read package.json and grepped src for zod and superjson. No test suite. /tmp/runtime-dependencies-proof.mjs imports dist/index.js and paginates with a stub query and no cursorCodec, showing the default token is SuperJSON and that the one Zod schema keeps a Map and a nested object.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && node -e 'const p=require("./package.json"); console.log(JSON.stringify({dependencies:p.dependencies,peers:p.peerDependencies}))'
```

- Exit code: 0

```
{"dependencies":{"superjson":"^2.2.6","zod":"^4.4.3"},"peers":{"kysely":">=0.28.6"}}
```

### Command 2

```
cd /home/luke/projects/open_source/kysely-cursor && rg -n -e 'zod|superjson|superJson' src -g '*.ts'
```

- Exit code: 0

```
src/cursor.ts:3:import { z } from 'zod'
src/paginator.ts:10:const DEFAULT_CURSOR_CODEC = codecPipe(superJsonCodec, base64UrlCodec)
src/codec/superJson.ts:1:import superjson from 'superjson'
src/codec/superJson.ts:11:  decode: (value) => superjson.parse(value),
```

### Command 3

```
cd /home/luke/projects/open_source/kysely-cursor && node /tmp/runtime-dependencies-proof.mjs
```

- Exit code: 0

```
dist imports superjson+zod; z.object 1; z.any 1; superjson.parse true; DEFAULT_CURSOR_CODEC true
revived created_at=Date:2020-01-01T00:00:00.000Z id=number:1 orders_count=bigint:10
forged accepted object:{"nested":true} Map:[["a",1]] bigint:5 error=null
```


## Proved

package.json dependencies are superjson ^2.2.6 and zod ^4.4.3; peers are only kysely. dist/index.js imports both, has one z.object and one z.any(), calls superjson.parse, and defaults cursorCodec. Omitting cursorCodec made nextPage a SuperJSON envelope; decode revived Date and bigint. A token with a nested object, a Map, and a bigint was accepted (exit 0).

## Disproved

Not recorded.

## Not tested

Not recorded.

## Prototype

/tmp/runtime-dependencies-proof.mjs imports dist/index.js, paginates with a stub query and no cursorCodec, prints the base64url SuperJSON envelope, then resubmits that token and a forged token whose key values are a nested object, a Map, and a bigint.
