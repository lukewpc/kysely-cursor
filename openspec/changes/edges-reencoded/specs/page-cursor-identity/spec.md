# Spec Delta

## Purpose

One row on a page has one cursor string. The boundary cursor and the matching edge cursor are that string, and the page does not encode that row twice.

## ADDED Requirements

### Requirement: Boundary edge cursors match
A page that returns edges MUST give the first edge and the start cursor the same string, and the last edge and the end cursor the same string.

#### Scenario: First edge matches the start cursor
- **WHEN** a page returns one or more rows and an edge for each row
- **THEN** the first edge cursor is the same string as the start cursor

#### Scenario: Last edge matches the end cursor
- **WHEN** a page returns one or more rows and an edge for each row
- **THEN** the last edge cursor is the same string as the end cursor

### Requirement: One encode per page row
A page MUST encode each of its rows once. Every cursor it returns for that row MUST be that one string.

#### Scenario: One-row page shares one string
- **WHEN** a page contains exactly one row
- **THEN** the start cursor and the end cursor are the same string
- **AND** that row is encoded once

#### Scenario: Page tokens reuse the row string
- **WHEN** a next or previous page token is present for a boundary row
- **THEN** that token is the same string as that row's boundary cursor
- **AND** the row is not encoded again for the token
