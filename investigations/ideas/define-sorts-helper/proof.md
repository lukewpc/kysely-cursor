# Proof: define-sorts-helper

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Used the TypeScript API on an in-memory sketch importing kysely-cursor dist types. No database and no project-wide tsc. Checked a stored sort list, as const, a SortSet annotation, an inline paginate argument, and a local <const S> identity. Also typechecked test/pagination.test-d.ts.

## Commands

### Command 1

```
node /tmp/define-sorts-helper-proof.mjs
```

- Exit code: 0

```
RUNTIME_HAS_DEFINE_SORTS false
TYPES WidenedDir string; WidenedNotNull boolean; WidenedKind "array"; FrozenDir "desc"; FrozenNotNull true; FrozenKind "tuple"; HelperDir "desc"; HelperNotNull true; HasDefineSorts false
CASE_WIDENED
  L53 TS2322: Type '({ col: string; dir: string; notNull: boolean; } | { col: string; dir: string; notNull?: undefined; })[]' is not assignable to type 'SortSet<DB, "users", { id: number; name: string | null; created_at: Date; }>'. Source provides no match for required element at position 1 in target.
CASE_NULLABLE_FINAL
  L68 TS2322: Type 'readonly [{ readonly col: "users.name"; readonly dir: "asc"; }]' is not assignable to SortItem<DB, "users", Row, Sortable>.
PROOF_OK
```

### Command 2

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run --typecheck.only --typecheck.enabled --typecheck.include test/pagination.test-d.ts --typecheck.exclude 'test/reproductions/**' test/pagination.test-d.ts
```

- Exit code: 1

```
✓  TS  test/pagination.test-d.ts (11 tests)
TypeCheckError: Type 'false' does not satisfy the constraint '"Expected literal boolean false, Actual literal boolean true"'.
 ❯ test/reproductions/join-qualified-key.test-d.ts:19:40
Test Files  1 passed (1)
Tests  11 passed (11)
Type Errors  no errors
Errors  1 error
```


## Proved

A stored list widens to an array of {dir: string, notNull: boolean}, so paginate rejects it as SortSet (TS2322, no match for the required final element). as const and a SortSet annotation keep a tuple, dir "desc", and notNull true, and typecheck; an inline argument does too. A final users.name stays a type error against SortItem of non-null Sortable. defineSorts is not exported. pagination.test-d.ts passed its 11 SortSet type tests.

## Disproved

Not recorded.

## Not tested

No database was required. Vitest exit 1 is test/reproductions/join-qualified-key.test-d.ts, a different note; pagination.test-d.ts itself reported no type errors.

## Prototype

/tmp/define-sorts-helper-proof.mjs imports dist/index.js and typechecks an in-memory sketch. Its local defineSorts is only <const S>(sorts: S) => sorts, not a package export. That identity keeps dir "desc" and notNull true, and a nullable final column still errors on paginate.
