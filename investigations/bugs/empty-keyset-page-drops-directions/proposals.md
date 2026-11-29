# Proposals: empty-keyset-page-drops-directions

## Options

### Option 1: Leave both flags false

- Change: Keep resolvePageTokens returning {} when there are no rows, and keep hasPrevPage forced only for an empty offset greater than 0. An empty next or prev seek stays items empty, both flags false, and no tokens. Leave the two reproduction tests red.
- Files: src/cursor.ts, src/paginator.ts, test/reproductions/cursor-tokens.test.ts
- Risk: A Back control bound only to hasPrevPage stays off after a deleted tail or an endCursor sent as nextPage. The caller can still resubmit the cursor it already holds.
- Rejected because: Not recorded.

### Option 2: Set the came-from flag

- Change: If the page is empty and the decoded cursor is next, set hasPrevPage; if prev, set hasNextPage. Still emit no startCursor, endCursor, prevPage, or nextPage. That is the note's Direction and would turn the reproductions green.
- Files: src/paginator.ts
- Risk: A flag would be true with no token, which the public FAQ promises only for offset past the end. Clients that loop while a flag is set, or that assume a token exists, can stall.
- Rejected because: The leave call says both flags stay false. Setting one only makes keyset match offset, and a red reproduction does not promote this to a fix.

### Option 3: Echo the incoming cursor

- Change: On an empty next or prev seek, copy the incoming token into prevPage or nextPage and set the matching flag so Back has something to send.
- Files: src/paginator.ts, src/cursor.ts
- Risk: The echoed token seeks the same empty range again, so a naive Back walk loops. It also invents a keyset token the offset-past-end path deliberately does not invent.
- Rejected because: The note says there is no row to mint a token from. Echoing the cursor is a different API and still changes the runtime behavior the leave call forbids.


## Recommendation

Leave empty next and prev keyset pages with both flags false and no tokens; do not change paginate to satisfy the reproduction.

## Why

resolvePageTokens returns {} on zero rows, and hasPrevPage is forced only for an empty offset greater than 0. That offset case is already documented. An empty next or prev seek is not it: both flags stay false, no rows are wrong, and the client still holds the cursor it sent. The reproduction only wants keyset to match offset, which the README leave call refuses.

## Out of scope

Do not set hasPrevPage on an empty next seek or hasNextPage on an empty prev seek, and do not mint prevPage or nextPage from the incoming cursor when no row exists to encode.
