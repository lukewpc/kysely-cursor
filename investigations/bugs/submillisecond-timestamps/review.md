# Review: submillisecond-timestamps

- Verdict: confirmed
- Recommendation stands: yes

## What holds

resolveCursor copies item[getSortOutput] with no cast (cursor.ts:150-160). Seek binds that value via eb(col, cmp/=, value) or sql.val (keyset.ts:148-193); src has no text cast. Default codec is superJsonCodec (paginator.ts:10), documented to keep Date. README.md:47-62 sorts created_at as Date with no precision warning. The reproduction expects both ...000Z Dates and ids [1, 2]. Tails show JS/pg collapse, Date params, no ::text, and walk [1,1,1,1].

## What fails

Not recorded.

## Evidence gaps

The command tail does not print a SuperJSON payload; Date round-trip is the codec comment plus the default pipe. Plain-OR SQL text is absent from the tail and is taken from keyset.ts.

## Revised recommendation

Not recorded.
