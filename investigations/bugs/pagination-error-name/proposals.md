# Proposals: pagination-error-name

## Options

### Option 1: Leave name as Error

- Change: Do not assign this.name or otherwise change PaginationError. Callers keep using instanceof and code. The reproduction stays red.
- Files: src/error.ts
- Risk: Logs and error.name stay "Error". No page, token, or throw-path change.
- Rejected because: Not recorded.

### Option 2: Set this.name

- Change: Assign this.name = 'PaginationError' in the constructor so the reproduction expects a class name.
- Files: src/error.ts
- Risk: Cosmetic public error-shape change that greens a leave-list test without fixing a wrong page or token.
- Rejected because: README item 10 says instanceof and code already identify the error, and setting this.name is cosmetic. A red reproduction does not promote leave to fix.

### Option 3: setPrototypeOf plus name

- Change: Set this.name and Object.setPrototypeOf(this, new.target.prototype) as a down-level extends Error fix.
- Files: src/error.ts
- Risk: Extra prototype patch on Node 20, plus the same cosmetic name change the leave call forbids.
- Rejected because: engines.node is >=20 and tsconfig.build.json targets es2022, so the prototype is already correct. The note itself limits setPrototypeOf to an older target.


## Recommendation

Leave PaginationError unchanged: do not assign this.name, and keep identifying thrown errors with instanceof and code.

## Why

The constructor sets code and cause and never assigns name, so Node reports "Error". instanceof PaginationError still works, and the library documents failures by code. engines.node is >=20 and the build target is es2022, so the prototype is already right. README call is leave: the gap is cosmetic, and the failing name assertion does not justify a runtime change.

## Out of scope

Do not set this.name = 'PaginationError' or Object.setPrototypeOf to turn the reproduction green. That constructor assignment is the change the README leaves undone.
