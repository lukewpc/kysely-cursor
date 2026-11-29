# Spec Delta

## Purpose

Gives callers one public way to store a sort list so direction and notNull stay literals, while paginate still rejects a nullable final column.

## ADDED Requirements

### Requirement: Stored sort lists keep literal direction and notNull

The package MUST export `defineSorts`. A sort list stored with `defineSorts` SHALL keep each written direction as the literal `asc` or `desc` and each written `notNull` as the literal `true` or `false`.

#### Scenario: Direction and notNull stay literal

- **WHEN** a caller stores a sort list with `defineSorts` using direction `desc` and `notNull` `true`
- **THEN** the stored direction SHALL be the literal `desc` and the stored `notNull` SHALL be the literal `true`

### Requirement: Paginate rejects a nullable final column

`paginate` MUST reject a sort list whose final column is nullable. `defineSorts` MUST NOT check columns. That rejection SHALL be reported on the `paginate` argument.

#### Scenario: Nullable final column

- **WHEN** a caller passes a `defineSorts` list whose final column is nullable to `paginate`
- **THEN** `paginate` SHALL reject that argument

### Requirement: README shows one sort-list spelling

README sort-list examples MUST use `defineSorts`. They MUST NOT show a second spelling for those lists.

#### Scenario: Quick start and Sorts

- **WHEN** a reader opens the README Quick start and Sorts examples
- **THEN** each stored sort list SHALL be written with `defineSorts` and SHALL NOT use another spelling
