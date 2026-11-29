# Spec Delta

## Purpose

Places nulls first or last when a caller asks for it on a dialect that has no NULLS directive, without putting a boolean into the page token, and leaves native NULLS SQL and omitted placement unchanged.

## ADDED Requirements

### Requirement: Explicit null placement without a NULLS directive
The system MUST order nulls first or last as requested when a sort names that placement and the dialect cannot emit a NULLS FIRST or NULLS LAST clause. A previous page MUST reverse that placement together with the sort direction so the rows are the reverse of the forward order, including across a null boundary. The system MUST NOT reject that request as unsupported null placement.

#### Scenario: Nulls last on an ascending sort
- **WHEN** a sort is ascending and requests nulls last on a dialect with no NULLS directive
- **THEN** null values sort after non-null values for that column and the request is not rejected

#### Scenario: Nulls first on a descending sort
- **WHEN** a sort is descending and requests nulls first on a dialect with no NULLS directive
- **THEN** null values sort before non-null values for that column and the request is not rejected

#### Scenario: Previous page crosses a null boundary
- **WHEN** a forward ordering requested nulls last and the caller asks for the previous page
- **THEN** the returned rows are the reverse of that forward order across the null boundary and the request is not rejected

### Requirement: Page token omits a null-indicator boolean
The system MUST keep page-token sort values limited to the requested sort columns. It MUST NOT add a boolean key that marks whether a sorted value was null.

#### Scenario: Token keys match the sort columns
- **WHEN** a page token is issued for a sort that requests null placement on a dialect with no NULLS directive
- **THEN** the token's sort values contain only those sort columns and no boolean null indicator

### Requirement: Native NULLS FIRST and LAST stay in SQL
The system MUST keep emitting NULLS FIRST or NULLS LAST when a sort names null placement on a dialect that already supports that clause. It MUST NOT replace that clause with a leading boolean expression.

#### Scenario: Supported dialect keeps the clause
- **WHEN** a sort requests nulls last on a dialect that supports NULLS FIRST and NULLS LAST
- **THEN** the order clause contains NULLS LAST and does not lead with a boolean null expression

### Requirement: Omitted null placement stays on the engine default
When a sort omits null placement, the system MUST leave null order on that engine's default. It MUST NOT add a null-indicator expression or a NULLS FIRST or NULLS LAST clause.

#### Scenario: No explicit placement
- **WHEN** a sort omits null placement
- **THEN** the order clause has neither a leading null-indicator expression nor a NULLS FIRST or NULLS LAST clause
