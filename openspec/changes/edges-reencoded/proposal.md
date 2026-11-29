# Proposal

## Why

The same page row is encoded once for its boundary token and again for its edge, and a one-row page encodes that row twice for the start and end tokens. Codecs that draw a fresh value on each encode therefore return different strings for one row and write a duplicate stash entry. Callers that treat the first edge cursor as the start cursor fail. The default codec hides the inequality because its encoding is deterministic.

## What Changes

- Encode each page row once and reuse that string for the start cursor, the end cursor, the next page token, the previous page token, and that row's edge cursor.
- Keep whatever randomness one encode already draws. Do not make initialization vectors or stash keys deterministic except by reusing that one string.
- Add one README sentence that boundary edge cursors are those shared strings.
- Do not add a connection API, a page info object, or before/after cursors.

## Capabilities

### New Capabilities

- `page-cursor-identity`: One page row has one cursor string, shared by its boundary token and its matching edge, from a single encode.

### Modified Capabilities

None. `openspec/specs/` has no existing capabilities.

## Impact

- `src/paginator.ts` and `src/cursor.ts`: one encode per page row; returned tokens reuse that string.
- `README.md`: one sentence on the boundary-edge equality.
- `test/reproductions/cursor-tokens.test.ts`: cursor equality, plus one stash write for a one-row edges page.
- Unchanged: `src/codec/encrypt.ts`, `src/codec/stash.ts`, and any connection-shaped API.
