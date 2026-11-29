# Review: pagination-error-name

- Verdict: confirmed
- Recommendation stands: yes

## What holds

src/error.ts:9-15 extends Error, passes cause to super, sets this.code, and never sets this.name. cursor-tokens.test.ts:102-104 expects name PaginationError. The bug note records name Error. README item 10 leaves it cosmetic (instanceof and code). Node >=20 and es2022 target. Vitest tail: received Error, expected PaginationError, exit 1.

## What fails

Not recorded.

## Evidence gaps

Not recorded.

## Revised recommendation

Not recorded.
