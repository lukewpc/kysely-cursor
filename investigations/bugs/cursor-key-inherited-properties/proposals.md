# Proposals: cursor-key-inherited-properties

## Options

### Option 1: Leave the in checks

- Change: Keep `key in payload.k` and `key in decoded.k` in classifyKeyset, buildPlainOrPredicate, buildRowComparePredicate, and buildCursorPredicateRecursive. Leave the reproduction red.
- Files: src/keyset.ts, src/cursor.ts, src/paginator.ts
- Risk: A missing toString, constructor, or valueOf sort output skips INVALID_TOKEN and paginate reports UNEXPECTED_ERROR. Other missing keys still throw INVALID_TOKEN.
- Rejected because: Not recorded.

### Option 2: HasOwn on every cursor read

- Change: Replace all four `in` tests with Object.hasOwn so an omitted prototype name throws INVALID_TOKEN. Do not change encode or Object.fromEntries.
- Files: src/keyset.ts, src/cursor.ts
- Risk: Only those three output names change. A present toString value stays an own property and still seeks. The reproduction goes green.
- Rejected because: Leave forbids a runtime change to satisfy this reproduction. Object.hasOwn is the check to use only when those lines are already open.

### Option 3: HasOwn only in classifyKeyset

- Change: Switch only classifyKeyset to Object.hasOwn, which is all the reproduction calls, and leave the three predicate builders on `in`.
- Files: src/keyset.ts
- Risk: The reproduction passes, but direct predicate builders still bind the inherited function and can surface UNEXPECTED_ERROR.
- Rejected because: It still changes runtime for the test, and the note says every cursor-field read uses `in`, not only classifyKeyset.


## Recommendation

Leave the four `in` checks unchanged so an omitted prototype name does not start throwing INVALID_TOKEN.

## Why

The README call is leave. An omitted toString, constructor, or valueOf passes `key in payload.k` and `key in decoded.k`, so classifyKeyset and the three predicate builders skip INVALID_TOKEN and bind the inherited function; paginate wraps that as UNEXPECTED_ERROR. Ordinary missing keys already throw INVALID_TOKEN, and Object.fromEntries stores a present value as an own property. Object.hasOwn is correct only when those lines are already open. A red test does not promote this to a fix.

## Out of scope

Do not replace the four `in` checks with Object.hasOwn to make the reproduction throw INVALID_TOKEN, and do not change resolveCursor's Object.fromEntries. The note says a present toString is already an own property; that encode path is not the bug.
