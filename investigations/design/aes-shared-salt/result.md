# Result: aes-shared-salt

- Category: design
- Source: docs/design/aes-shared-salt.md
- README call: design
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Leave createAesCodec(secret) as specified: the shared salt, cached scrypt key, length-only check, and standard base64 stay; do not patch this design note.

## Why this decision

docs/README.md lists this under Design, not the fix list. encrypt.ts, the README codec table, and changelog 0.2.0 agree: one string secret, salt kysely-cursor-aes-v2, one cached 32-byte scrypt key (N=2^15), standard base64, payload v2. GCM already fails closed on a wrong secret. passwordpassword is accepted because only length is checked. Changing the salt, the secret rule, or the alphabet would rewrite tokens. The note's salt and raw-key overloads are a new factory, not a broken page.

## Proof summary

createAesCodec('passwordpassword') is accepted and has arity 1. scrypt runs once per codec with salt kysely-cursor-aes-v2, keylen 32, N=32768, r=8, p=1; later encodes reuse that key. A {salt} second argument does not change the salt. Uint8Array(32) and a 15-character secret throw. Tokens are standard base64 and can contain +, /, and =. The same secret cross-decodes; a wrong secret fails closed on the GCM tag.

Disproved: Not recorded.

Not tested: Not recorded.

## Review

encrypt.ts caches one 32-byte scrypt key per codec (N=1<<15, r=8, p=1) with salt kysely-cursor-aes-v2. Only a string of length >= 16 is accepted. encode is standard base64; decode setAuthTag then final(). README uses one secret inside the base64Url pipe. Changelog says high-entropy >= 16; code checks length only. Proof tail: arity 1, that salt, N=32768, one scrypt per codec, ignored second arg, +/= tokens, GCM fail on a wrong secret.

Gaps: The proof imported dist/index.js, which still decodes legacy v1 with a per-token scrypt salt. Cited src/codec/encrypt.ts rejects version !== 2. The tail only exercises v2, which matches both. The command was not re-run.

## Follow-ups

Not recorded.

The proof imported dist/index.js, which still decodes legacy v1 with a per-token scrypt salt. Cited src/codec/encrypt.ts rejects version !== 2. The tail only exercises v2, which matches both. The command was not re-run.
