# Proposals: aes-shared-salt

## Options

### Option 1: Keep the one-argument contract

- Change: Leave createAesCodec(secret: string) unchanged. Keep the cached scrypt derivation, the public salt kysely-cursor-aes-v2, the length-only minimum of 16, standard base64, and fail-closed GCM. URL safety stays the caller's base64UrlCodec pipe, as in the README example.
- Files: src/codec/encrypt.ts, README.md
- Risk: Guessable secrets remain reusable to attack across apps that share this salt, and an unwrapped AES token can still contain +, /, and =. No caller-visible behavior changes.
- Rejected because: Not recorded.

### Option 2: Add salt and raw-key overloads

- Change: Add createAesCodec(secret, { salt }) and a 32-byte raw-key overload that skips scrypt. Default salt stays kysely-cursor-aes-v2 so current tokens decode. Point the README passphrase example at a per-app salt.
- Files: src/codec/encrypt.ts, README.md, CHANGELOG.md
- Risk: A second argument changes the factory type. A non-default salt derives a different key, so tokens do not cross salts. Tests and the example must keep the default explicit or v2 tokens look broken.
- Rejected because: Design call, not a bug. The Direction is a new API; shipping it now expands the documented one-argument contract instead of leaving it.

### Option 3: Harden salt and encoding in place

- Change: Change the built-in salt, reject low-entropy 16-character secrets, or make AES emit base64url so outermost tokens are URL-safe without a pipe.
- Files: src/codec/encrypt.ts, README.md, CHANGELOG.md
- Risk: A new salt or a stricter secret check invalidates outstanding v2 tokens and rejects secrets the changelog allows at length 16. Base64url inside AES double-encodes the README pipe.
- Rejected because: The note says the current salt must stay the default so v2 tokens remain valid, and that GCM is not a bypass. Those edits would ignore the published contract.


## Recommendation

Leave createAesCodec(secret) as specified: the shared salt, cached scrypt key, length-only check, and standard base64 stay; do not patch this design note.

## Why

docs/README.md lists this under Design, not the fix list. encrypt.ts, the README codec table, and changelog 0.2.0 agree: one string secret, salt kysely-cursor-aes-v2, one cached 32-byte scrypt key (N=2^15), standard base64, payload v2. GCM already fails closed on a wrong secret. passwordpassword is accepted because only length is checked. Changing the salt, the secret rule, or the alphabet would rewrite tokens. The note's salt and raw-key overloads are a new factory, not a broken page.

## Out of scope

Do not replace the shared salt, reject length-valid secrets such as passwordpassword, emit base64url from AES, or add rotation that keeps old tokens. Do not ship the note's optional salt or raw 32-byte key as a bugfix. GCM already fails closed; this is not a decrypt bypass.
