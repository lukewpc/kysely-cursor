# Spec Delta

## Purpose

States which sort columns may stand for a result field, so a qualified column on a joined query is legal only when output names that field, while a single-table qualified column stays legal.

## ADDED Requirements

### Requirement: Qualified join column needs output
On a joined query, a sort column qualified with a table name MUST be rejected for a result field unless the sort item names that result field as output.

#### Scenario: Other table column without output
- **WHEN** a sort for a posts and authors join uses the column authors.id and does not name a result field
- **THEN** the sort is not valid for a result row whose field is id

#### Scenario: Selected table column without output
- **WHEN** the result field id was selected from posts and the sort column is posts.id with no output name
- **THEN** the sort is not valid for that result field

#### Scenario: Qualified column with output
- **WHEN** a sort for that join uses a qualified column and names the result field id as output
- **THEN** the sort is valid for that result field

### Requirement: Single-table qualified column stays legal
A sort over a single table MUST accept a column qualified with that table name and no separate output name.

#### Scenario: One table qualified column
- **WHEN** the sort names only one table and the column is that table's id with a table qualifier
- **THEN** the sort is valid for the result field id without an output name

### Requirement: Unqualified join column stays legal
A sort column that is only the result field name, with no table qualifier, MUST stay valid on a joined query.

#### Scenario: Bare result field on a join
- **WHEN** a joined sort uses the column id and the result row has a field named id
- **THEN** the sort is valid without an output name

### Requirement: Seek runtime stays unchanged
Sorts that are already valid MUST keep the same keyset order, the same cursor field storage, and the same seek comparison.

#### Scenario: Existing single-table next page
- **WHEN** a previously valid single-table sort fetches the next page from a cursor
- **THEN** the order, the stored cursor fields, and the seek comparison are unchanged
