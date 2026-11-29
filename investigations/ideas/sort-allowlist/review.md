# Review: sort-allowlist

- Verdict: partial
- Recommendation stands: yes

## What holds

No defineSortAllowlist in src/index.ts or dist/index.js. applySort (base.ts 32-35) uses desc() only for exact 'desc', otherwise asc(), and does not throw. cursor.ts 193, keyset.ts 140, and row compare (185, 194) use '<' only for exact 'desc'. README files this under Ideas. The proof script's notNull DESC checks match that code.

## What fails

Null-safe seeks are not fully asc for a typo. cursor.ts 189 sets nulls only when dir === 'asc', so 'DESC' gets desc null placement while applySort emits plain asc() with no NULLS clause. Order and predicate can diverge when nulls exist. The notNull row/plain path still seeks with '>'.

## Evidence gaps

Did not re-run node /tmp/sort-allowlist-proof.mjs. The recorded tail is not the script suffix: sketch and several ORDER/SEEK lines always print before PROOF_OK. Kysely OrderByDirection is only 'asc' | 'desc', so 'DESC' is untyped at SortItem.

## Revised recommendation

Not recorded.
