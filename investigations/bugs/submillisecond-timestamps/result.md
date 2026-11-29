# Result: submillisecond-timestamps

- Category: bugs
- Source: docs/bugs/submillisecond-timestamps.md
- README call: fix
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Document the microsecond trap and a caller full-precision string (or timestamp(3)) snippet next to the quick-start Date sort, and leave the Date seek unchanged.

## Why this decision

resolveCursor stores the driver Date, SuperJSON round-trips it, and the seek binds that value with eb or sql.val. The quick start sorts created_at as Date with no precision warning. Digits the driver dropped cannot be recovered, so the fix is the README trap plus a caller full-precision string (or timestamp(3)), not a codec change. The Date reproduction's [1, 2] expectation stays red until that projection exists.

## Proof summary

JS Date and pg timestamptz parsing collapse 000123/000600 and 000100/000200 to 2023-01-01T00:00:00.000Z. SuperJSON round-trips that Date and cannot restore dropped digits. Compiled seek binds it via row compare ($1,$2) and plain OR created_at > $1 OR created_at = $2, with no ::text. SQLite text is copied unchanged and pages [1,2]. Postgres Date walk returns [1,1,1,1], so expect [1,2] stays red. README still sorts created_at as Date with no precision warning.

Disproved: Not recorded.

Not tested: Not recorded.

## Review

resolveCursor copies item[getSortOutput] with no cast (cursor.ts:150-160). Seek binds that value via eb(col, cmp/=, value) or sql.val (keyset.ts:148-193); src has no text cast. Default codec is superJsonCodec (paginator.ts:10), documented to keep Date. README.md:47-62 sorts created_at as Date with no precision warning. The reproduction expects both ...000Z Dates and ids [1, 2]. Tails show JS/pg collapse, Date params, no ::text, and walk [1,1,1,1].

Gaps: The command tail does not print a SuperJSON payload; Date round-trip is the codec comment plus the default pipe. Plain-OR SQL text is absent from the tail and is taken from keyset.ts.

## Follow-ups

The Docker Postgres walk was not run, so the live page id sequence was not observed. Source still stores and seeks the driver Date.

The command tail does not print a SuperJSON payload; Date round-trip is the codec comment plus the default pipe. Plain-OR SQL text is absent from the tail and is taken from keyset.ts.
