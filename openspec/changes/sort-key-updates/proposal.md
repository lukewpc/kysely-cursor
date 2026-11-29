# Proposal

## Why

The strict-after keyset seek can skip or repeat a row when a sort column changes, but the README FAQ never says so. Why keyset only names inserts and deletes. Document that caveat and leave the seek alone.

## What Changes

- Keep the strict-after keyset seek. Do not change seek emitters.
- Add one sentence under the README `## FAQ` heading: a mutable sort column can skip or repeat a row, and the caller owns any snapshot transaction.
- Leave the Why keyset sentence that says keyset pagination avoids both unchanged. That sentence names inserts and deletes only.
- Do not open a transaction inside paginate, and do not add a test that expects a sort-column update to be stable.

## Capabilities

### New Capabilities

None. `.openspec.yaml` already sets `skip_specs: true`. No spec-level behavior changes. `openspec/specs/` has no capabilities to extend.

### Modified Capabilities

None.

## Impact

- `README.md` only: one FAQ sentence under `## FAQ`.
- No changes under `src/`, `test/`, or the dialect seek emitters.
- The library still starts no transaction.
