# Proposals: page-async-iterator

## Options

### Option 1: Defer pages()

- Change: Leave Paginator as paginate and paginateWithEdges only. Callers keep re-calling paginate with the same query and sorts and stop when nextPage is absent, as demoWalkAll and walkCursor already do.
- Files: src/paginator.ts, src/types.ts
- Risk: Full walks stay hand-rolled. A loop with no cap still spins on a timestamp cursor that replays the boundary row.
- Rejected because: Not recorded.

### Option 2: Add a capped pages()

- Change: Add Paginator.pages as an async generator that re-calls paginate on the same query and sorts, yields PaginatedResult, stops when the page token is absent, checks AbortSignal before the next query, and requires a finite maxPages. Direction defaults to next. No prefetch.
- Files: src/types.ts, src/paginator.ts, README.md, test/pagination.test.ts
- Risk: New public method and a maxPages policy. A high cap still replays timestamp rows until a string projection exists.
- Rejected because: This is an idea, not a defect. The loop is already short, and a library walker makes the timestamp replay a supported infinite walk.

### Option 3: Drop the proposal

- Change: Remove the idea note and do not plan a pages() method. Full walks stay application code.
- Files: docs/ideas/page-async-iterator.md, docs/README.md
- Risk: The repeated loop and the maxPages, abort, and no-prefetch constraints are lost and would be redesigned later.
- Rejected because: The postgres demo and the bench walker repeat the same nextPage loop, so the proposal should stay on file.


## Recommendation

Defer pages(); if built later, add only an async generator that re-calls paginate with a required finite maxPages and an optional AbortSignal, and do not prefetch.

## Why

The README calls this an unimplemented idea, not a bug. Paginator only has paginate and paginateWithEdges; demoWalkAll and walkCursor already follow nextPage and stop when it is absent, and paginate re-reads the query each call. The missing piece is a public maxPages and abort policy, which is a new API. An uncapped walker still loops on the timestamp replay until a string projection exists.

## Out of scope

Do not add prefetch, do not walk backward unless direction is prev, and do not make the default Date path return each timestamp row once. A page cap is not that projection, and the note forbids prefetch unless a caller asks.
