# Review: edges-reencoded

- Verdict: confirmed
- Recommendation stands: yes

## What holds

resolvePageTokens encodes first and last separately and aliases nextPage to endCursor. paginateWithEdges then resolveEdges encodes every row again. AES uses a new IV; stashCodec a new UUID and stash.set. SuperJSON plus base64url is deterministic. Vitest fails both named assertions (lines 175 and 189). The script tail shows 4 and 2 AES encodes, equal decoded payloads, nextPage === endCursor, matching default strings, and 3 stash keys for 1 payload.

## What fails

Not recorded.

## Evidence gaps

Not recorded.

## Revised recommendation

Not recorded.
