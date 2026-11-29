# Investigation: submillisecond-timestamps

- Category: bugs
- Source: docs/bugs/submillisecond-timestamps.md
- README call: fix

- Verified: yes
- Agrees with README: yes

## Claim

Date cursors still store the driver value and seek with it. resolveCursor copies item[output] unchanged, SuperJSON round-trips that Date, and the seek binds it with eb(col, cmp, value) or sql.val. Nothing projects a full-precision string, and the quick start still sorts created_at as Date with no precision warning. The library cannot recover digits the driver already dropped.

## Code path

src/cursor.ts

## Evidence

- `src/cursor.ts:150-160` — resolveCursor sets k from Object.fromEntries of [getSortOutput(s), item[key]]. The cursor stores the row field as the driver returned it, with no cast or text projection.
- `src/keyset.ts:148-193` — Plain OR compares via eb(col, cmp, value) and eb(col, '=', value). Row compare binds sql.val(payload.k[getSortOutput(s)]). The parameter is the stored cursor value, not a full-precision string.
- `src/codec/superJson.ts:7-11` — superJsonCodec stringify/parse is documented to preserve Date. paginator.ts line 10 uses it as the default codec, so a millisecond Date round-trips as a Date.
- `README.md:47-62` — The quick start types created_at as Date and sorts posts.created_at. A search of this README finds no microsecond, precision, or timestamp(3) warning next to that example.
- `test/reproductions/timestamp-precision.test.ts:52-80` — The reproduction selects created_at as Date, expects both node-pg values to be 2023-01-01T00:00:00.000Z, and expects the default paginator walk to return ids [1, 2].

## Tests named

- `test/reproductions/timestamp-precision.test.ts` — pages each timestamptz row once when values differ by microseconds

## Disagreement

Not recorded.

## Unknowns

The Docker Postgres walk was not run, so the live page id sequence was not observed. Source still stores and seeks the driver Date.
