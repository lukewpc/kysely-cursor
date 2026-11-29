# Investigation: aes-shared-salt

- Category: design
- Source: docs/design/aes-shared-salt.md
- README call: design

- Verified: yes
- Agrees with README: yes

## Claim

createAesCodec still derives one cached 32-byte scrypt key (N=2^15) with the shared UTF-8 salt kysely-cursor-aes-v2, accepts any string of length >= 16, and emits standard base64. There is no per-app salt or raw 32-byte key argument.

## Code path

src/codec/encrypt.ts

## Evidence

- `src/codec/encrypt.ts:5-19` — KEY_LEN is 32 and SCRYPT_N is 1<<15. scrypt derives KEY_LEN bytes with those options. The helper takes whatever salt Buffer the caller passes.
- `src/codec/encrypt.ts:31-42` — createAesCodec accepts only a string and rejects length < 16, so passwordpassword passes. The salt is always Buffer.from('kysely-cursor-aes-v2','utf8'). keyPromise caches the derived key. No salt option or raw-key overload.
- `src/codec/encrypt.ts:51-78` — encode returns Buffer.toString('base64'), so tokens can contain +, /, and =. decode calls setAuthTag before decipher.final(), so a wrong secret fails closed on the GCM tag. No rotation API.
- `README.md:183-191` — The encrypt example is createAesCodec(secret) inside codecPipe(..., base64UrlCodec). The table documents only a secret argument. No per-app salt, raw key, or rotation sentence.
- `CHANGELOG.md:16-16` — 0.2.0 calls the AES secret a high-entropy secret of at least 16 characters. encrypt.ts enforces only that length, not entropy.

## Tests named

Not recorded.

## Disagreement

Not recorded.

## Unknowns

Not recorded.
