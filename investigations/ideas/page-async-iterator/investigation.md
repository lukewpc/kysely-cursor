# Investigation: page-async-iterator

- Category: ideas
- Source: docs/ideas/page-async-iterator.md
- README call: idea

- Verified: yes
- Agrees with README: yes

## Claim

There is still no pages() async iterator. Paginator only exposes paginate and paginateWithEdges. The postgres full-walk demo and bench walkCursor both re-call paginate and stop when nextPage is absent. paginate re-reads the passed query on each call. for-await with AbortSignal and maxPages remains an unimplemented idea.

## Code path

src/paginator.ts

## Evidence

- `docs/README.md:12-92` — Ideas are capabilities not in the library yet. page-async-iterator is listed only as a proposal for for-await over pages.
- `src/types.ts:90-97` — Paginator declares paginate and paginateWithEdges only. No pages method or async iterable type is present.
- `src/paginator.ts:12-48` — createPaginator returns those two methods. paginate accepts query each call and passes it to dialect.applySort before execute.
- `examples/postgres/demos.ts:206-223` — demoWalkAll loops paginator.paginate with the same query and sorts, then breaks when hasNextPage or nextPage is missing.
- `bench/src/scenarios/helpers.ts:75-96` — walkCursor paginates query() each page, follows nextPage, and breaks when that token is absent. A page cap is the loop bound.

## Tests named

Not recorded.

## Disagreement

Not recorded.

## Unknowns

Not recorded.
