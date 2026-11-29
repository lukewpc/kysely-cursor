# Tasks

## 1. README stash example

- [ ] 1.1 In `README.md`, replace the commented bare `stashCodec({ get, set })` block (lines 193–196) with a still-commented `cursorCodec: codecPipe(superJsonCodec, stashCodec(stash))` alternative to the encrypt line. Leave the encrypt example as the only active `cursorCodec` key. Do not edit `src/codec/stash.ts`, `src/paginator.ts`, or `test/reproductions/cursor-tokens.test.ts`. Do not stringify inside `stashCodec`. Do not run `pnpm test`. Do not make `stashCodec used as cursorCodec round-trips a page` pass.
- [ ] 1.2 Verify `README.md` shows `codecPipe(superJsonCodec, stashCodec(stash))` and does not show bare `stashCodec` as a working `cursorCodec` example (the export table row for `stashCodec(stash)` may remain). Verify `git diff` does not touch `src/codec/stash.ts`. Not `pnpm test`.
