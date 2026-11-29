# Spec Delta

## Purpose

A page uses only the requested sorts and page size, even when the query already has an order, a limit, or an offset. A page limit applied directly does the same for a previous limit and offset on the base dialect and on SQL Server.

## ADDED Requirements

### Requirement: A page replaces a preexisting order, limit, and offset
A page request MUST replace any ORDER BY, LIMIT, and OFFSET already on the query. The returned rows MUST follow only the requested sorts and the requested page size. The request MUST succeed when those clauses were already set.

#### Scenario: Preexisting order is not part of the walk
- **WHEN** the query already orders by a column that is not one of the requested sorts
- **AND** the requested sorts are created-at descending, then id descending, with a page size of 2
- **THEN** the full walk is rows 4, 3, 2, 1

#### Scenario: Preexisting offset does not skip the first page
- **WHEN** the query already skips one row and the caller asks for the first page
- **AND** the requested sorts are created-at ascending, then id ascending, with a page size of 2
- **THEN** the first page is rows 1 and 2

### Requirement: A direct page limit on the base dialect drops a previous limit and offset
A direct page-limit application on the base dialect MUST drop a previous limit and a previous offset. The statement MUST use the newly applied limit.

#### Scenario: Base dialect statement keeps only the new limit
- **WHEN** the query already has a limit and an offset
- **AND** a page limit is applied directly on the base dialect
- **THEN** the statement uses that new limit and does not keep the previous offset

### Requirement: A direct page limit on SQL Server drops a previous limit and offset
A direct page-limit application on SQL Server MUST drop a previous limit and a previous offset. A keyset page MUST use TOP and MUST NOT include a LIMIT clause.

#### Scenario: Previous limit is absent from the SQL Server statement
- **WHEN** a keyset page limit is applied directly on SQL Server to a query that already has a limit
- **THEN** the statement contains TOP and does not contain LIMIT

#### Scenario: Previous offset is absent from the SQL Server statement
- **WHEN** a keyset page limit is applied directly on SQL Server to a query that already has an offset
- **THEN** the statement contains TOP and does not contain OFFSET
