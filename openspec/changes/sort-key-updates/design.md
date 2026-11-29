# Design

## Context

See proposal.md - Why. The seek stays strictly after the stored sort values on plain `OR`, row compare, and the null-safe emitter. An update that moves a sort key forward can repeat a seen row. An update that moves a sort key backward can skip an unseen row. A snapshot hides other sessions' commits. It does not hide an update inside the same transaction.

README Why keyset (`README.md` lines 23-25) names inserts and deletes, then says keyset pagination avoids both. That sentence stays. The FAQ heading the sentence goes under is `## FAQ` (`README.md` line 302). That section has no mutable-sort sentence. Do not attach the sentence to **Why do tokens break when I change sorts?** That item is the sort-spec hash, not a column update.

`.openspec.yaml` sets `skip_specs: true`. The specs artifact is skipped. No spec files.

## Goals / Non-Goals

**Goals:**

- One README sentence under `## FAQ`.
- Seek emitters unchanged.

**Non-Goals:**

- Do not rewrite the Why keyset "avoids both" sentence.
- Do not change seek emitters, and do not anchor seeks to row identity.
- Do not open a transaction inside `paginate`.
- Do not add a test that expects a sort-column update to be stable.
- No spec deltas.

## Decisions

### Sentence and heading

Add this sentence under `## FAQ`, as its own item, not inside Why keyset:

A mutable sort column can skip or repeat a row, and the caller owns any snapshot transaction.

Suggested item label, matching the other FAQ questions: **What if a sort column changes during a walk?** The answer is that sentence and nothing more.

The sentence stays true for an update inside the same transaction. It says a mutable sort column can skip or repeat a row. It does not say a snapshot prevents that. It names no isolation level. It does not say `paginate` opens a transaction. The caller owns any snapshot they start.

### Forbidden phrasings

Do not write either of these:

- `paginate opens the transaction`
- `REPEATABLE READ` or `SNAPSHOT` as available on every dialect (for example, "run the walk at REPEATABLE READ or SNAPSHOT")

SQLite does not use those isolation names. A snapshot also does not cover an update the walker runs in that same transaction, so those phrasings would be false here.

## Risks / Trade-offs

- [Readers treat "avoids both" as general stability] → Put the caveat in the FAQ. Do not rewrite that Why keyset sentence.
- [A caller-owned snapshot is read as a fix for the walker's own update] → The sentence must not say a snapshot stops the skip or the repeat.
- [The new sentence is filed under the sort-spec hash FAQ item] → Keep it a separate item under `## FAQ`.

## Migration Plan

Edit `README.md` only. No code deploy and no schema change. Rollback is deleting that FAQ sentence.
