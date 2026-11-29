# Investigation: pagination-error-name

- Category: bugs
- Source: docs/bugs/pagination-error-name.md
- README call: leave

- Verified: yes
- Agrees with README: yes

## Claim

PaginationError extends Error, sets code and cause, and never assigns this.name, so Node leaves name as "Error". The reproduction expects "PaginationError". That gap is real and still cosmetic.

## Code path

src/error.ts

## Evidence

- `src/error.ts:9-15` — PaginationError extends Error, calls super(message, { cause }), assigns this.code, and does not set this.name.
- `test/reproductions/cursor-tokens.test.ts:102-104` — The named case expects new PaginationError({ message: 'nope', code: 'INVALID_LIMIT' }).name to be 'PaginationError'.
- `docs/bugs/pagination-error-name.md:9-23` — The note says name stays "Error", instanceof still works, and the suggested change is this.name = 'PaginationError'.
- `docs/README.md:42-42` — Leave item 10: instanceof works, callers switch on code, and setting this.name is cosmetic.
- `package.json:66-68` — engines.node is >=20.0.0. tsconfig.build.json targets es2022, so native extends Error already has the right prototype.

## Tests named

- `test/reproductions/cursor-tokens.test.ts` — PaginationError.name is PaginationError

## Disagreement

Not recorded.

## Unknowns

Not recorded.
