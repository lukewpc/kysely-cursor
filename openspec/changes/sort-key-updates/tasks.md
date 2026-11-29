# Tasks

## 1. README FAQ sentence

- [x] 1.1 Under the `## FAQ` heading in `README.md`, add one FAQ item whose answer is exactly: "A mutable sort column can skip or repeat a row, and the caller owns any snapshot transaction." A bold question label is allowed; do not add a second sentence. Verify that sentence is present, it does not say paginate opens the transaction, it does not present REPEATABLE READ or SNAPSHOT as available on every dialect, and the Why keyset "avoids both" sentence is unchanged.
- [x] 1.2 Leave seek emitters and every other file under `src/` untouched. Verify with a diff that `src/` has no changes. Do not run `pnpm test`.
