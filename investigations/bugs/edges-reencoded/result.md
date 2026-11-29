# Result: edges-reencoded

- Category: bugs
- Source: docs/bugs/edges-reencoded.md
- README call: later
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Later, encode each distinct page row once in the paginator and reuse that string for startCursor, endCursor, nextPage, prevPage, and edges[i].cursor; add one README sentence for that equality and do not add a connection API.

## Why this decision

resolvePageTokens encodes first and last separately, then paginateWithEdges encodes every row again. nextPage already aliases endCursor. AES uses a new IV and stashCodec a new UUID plus stash.set, so the same row is a different token and an extra write. SuperJSON plus base64url hides it, and each token still seeks the same row, so this is later. The doc cost is one README sentence that boundary edge cursors are those shared strings.

## Proof summary

Both named tests fail (exit 1): AES edges[0].cursor is not startCursor, and a one-row page has startCursor !== endCursor. The script shows a 2-row paginateWithEdges encodes 4 times and a 1-row page twice. AES strings differ but decode to the same cursor. nextPage is the same string as endCursor, not startCursor. Default SuperJSON+base64url encodes 4 times but the strings match. A one-row stash page writes 3 keys for 1 payload and those tokens differ.

Disproved: Not recorded.

Not tested: Not recorded.

## Review

resolvePageTokens encodes first and last separately and aliases nextPage to endCursor. paginateWithEdges then resolveEdges encodes every row again. AES uses a new IV; stashCodec a new UUID and stash.set. SuperJSON plus base64url is deterministic. Vitest fails both named assertions (lines 175 and 189). The script tail shows 4 and 2 AES encodes, equal decoded payloads, nextPage === endCursor, matching default strings, and 3 stash keys for 1 payload.

Gaps: Not recorded.

## Follow-ups

Not recorded.

Not recorded.
