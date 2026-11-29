# Result: page-async-iterator

- Category: ideas
- Source: docs/ideas/page-async-iterator.md
- README call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Defer pages(); if built later, add only an async generator that re-calls paginate with a required finite maxPages and an optional AbortSignal, and do not prefetch.

## Why this decision

The README calls this an unimplemented idea, not a bug. Paginator only has paginate and paginateWithEdges; demoWalkAll and walkCursor already follow nextPage and stop when it is absent, and paginate re-reads the query each call. The missing piece is a public maxPages and abort policy, which is a new API. An uncapped walker still loops on the timestamp replay until a string projection exists.

## Proof summary

dist createPaginator keys are only paginate and paginateWithEdges; pages is undefined. for-await of paginator.pages(...) throws TypeError. A limit-4 nextPage loop over sqlite ids 1-15 returns four pages, ids 1..15, and stops with hasNextPage false and nextPage null. applySort got the same query each page. A later paginate with where id > 10 compiled that predicate into the seek and returned 11-14, so each call re-reads the query. No AbortSignal or maxPages API.

Disproved: Not recorded.

Not tested: Did not run examples/postgres demoWalkAll or bench walkCursor (no Docker, no bench). Those sources were read: both re-call paginate and break when nextPage is absent.

## Review

No pages() method: Paginator (types.ts 90-97, paginator.ts 12-15, dist/index.js 450-452) is only paginate and paginateWithEdges. paginate passes query into applySort before execute (paginator.ts 33-48). demoWalkAll (demos.ts 206-221) and walkCursor (helpers.ts 85-94) re-call paginate and break when nextPage is absent. README calls for-await an idea; AbortSignal and maxPages are not in the API. Tail shows four seek SQLs, reread ids 11-14, and a pages() TypeError.

Gaps: Postgres demoWalkAll and bench walkCursor were not executed; their loops were checked in source only.

## Follow-ups

Not recorded.

Postgres demoWalkAll and bench walkCursor were not executed; their loops were checked in source only.
