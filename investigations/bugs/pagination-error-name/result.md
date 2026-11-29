# Result: pagination-error-name

- Category: bugs
- Source: docs/bugs/pagination-error-name.md
- README call: leave
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Leave PaginationError unchanged: do not assign this.name, and keep identifying thrown errors with instanceof and code.

## Why this decision

The constructor sets code and cause and never assigns name, so Node reports "Error". instanceof PaginationError still works, and the library documents failures by code. engines.node is >=20 and the build target is es2022, so the prototype is already right. README call is leave: the gap is cosmetic, and the failing name assertion does not justify a runtime change.

## Proof summary

The reproduction fails: new PaginationError({ message: 'nope', code: 'INVALID_LIMIT' }).name is "Error", not "PaginationError" (vitest exit 1). src/error.ts extends Error, sets code and cause, and never assigns this.name. README item 10 leaves this cosmetic; the red test does not promote a fix.

Disproved: Not recorded.

Not tested: Not recorded.

## Review

src/error.ts:9-15 extends Error, passes cause to super, sets this.code, and never sets this.name. cursor-tokens.test.ts:102-104 expects name PaginationError. The bug note records name Error. README item 10 leaves it cosmetic (instanceof and code). Node >=20 and es2022 target. Vitest tail: received Error, expected PaginationError, exit 1.

Gaps: Not recorded.

## Follow-ups

Not recorded.

Not recorded.
