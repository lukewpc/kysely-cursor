# Spec Delta

## Purpose

States how a sort list names each cursor field and how that name and source column enter the page token, so one alias cannot hide two columns or collapse a page.

## ADDED Requirements

### Requirement: Unique output names
Pagination MUST reject a sort list before any query when two sorts resolve to the same output name, and the error code MUST be INVALID_SORT. An output name is the explicit alias when one is set, and otherwise the last segment of the source column.

#### Scenario: Shared output name is rejected
- **WHEN** one sort aliases `author_id` as `id` and another sort uses `id` on the known link rows
- **THEN** pagination fails with INVALID_SORT and does not return the ids 10, 11, and 1

### Requirement: Signature includes the source column
When a sort sets an output alias, the signature MUST include the source column and that alias and MUST stay eight hexadecimal digits. A sort with no alias MUST keep its current signature. Sorts that share an alias but name different source columns MUST NOT share a signature.

#### Scenario: Same alias and different columns
- **WHEN** two sort lists set the same output alias and direction but name different source columns
- **THEN** their eight-digit signatures differ

#### Scenario: No alias keeps the current signature
- **WHEN** a sort list sets no output alias
- **THEN** its signature stays the eight-digit digest of source column, direction, and null placement only
