# Proposals: duplicate-output-keys

## Options

### Option 1: Reject duplicate outputs and hash col

- Change: Throw INVALID_SORT from assertLimitSorts when getSortOutput names repeat, before the query. When output is set, hash col and output in sortSignature and keep the 8-hex slice; leave no-output preimages unchanged. Point the shared-output reproduction at that throw, not at [10, 11, 1]. Note duplicate outputs on the INVALID_SORT row.
- Files: src/cursor.ts, src/paginator.ts, README.md, test/reproductions/sql-clauses.test.ts
- Risk: Tokens that set output get a new signature and old ones fail INVALID_TOKEN. Sorts without output keep today's digest. Non-string expression columns still are not spelled. No CURSOR_VERSION bump.
- Rejected because: Not recorded.

### Option 2: Return every shared-output row

- Change: Store both cursor values under distinct keys so the author_id and id walk returns [10, 11, 1], and leave duplicate output names legal.
- Files: src/cursor.ts, src/keyset.ts
- Risk: The predicate still reads row.id for both sorts, so a green walk drops or repeats rows once those ids differ.
- Rejected because: README says making the colliding walk succeed is the wrong fix: both keys read row.id and the cursor never sees author_id.

### Option 3: Store the full signature

- Change: Reject duplicate names and replace the 8-hex sig with the full sha256 or the raw preimage, as the note's Direction also asks.
- Files: src/cursor.ts, src/paginator.ts
- Risk: Every token's sig changes, including sorts that already hash col, and the payload contract may need a version bump.
- Rejected because: The README fix is to put col in the existing hash. Lengthening the digest is a second token-format change and does not by itself reject duplicate names.


## Recommendation

Throw INVALID_SORT from assertLimitSorts when two sorts share an output name, and include col in sortSignature when output is set, still sliced to eight hex digits.

## Why

resolveCursor's Object.fromEntries keeps a single id, and the seek binds both columns to that value, so page size 1 returns [10] and then nothing. sortSignature ignores col once output is set, so a created_at token is accepted for an updated_at sort with the same alias. Reject the list and put col in the existing hash. The walk reproduction wants [10, 11, 1], which is the wrong fix. README says c463e5b1 is the two-key digest, not the note's one-key examples.

## Out of scope

Do not make the shared-output walk return [10, 11, 1]. Both sorts read row.id, so the cursor never sees author_id. Do not store the full hash or the raw preimage, and do not add notNull to the signature.
