# Review: aes-shared-salt

- Verdict: confirmed
- Recommendation stands: yes

## What holds

encrypt.ts caches one 32-byte scrypt key per codec (N=1<<15, r=8, p=1) with salt kysely-cursor-aes-v2. Only a string of length >= 16 is accepted. encode is standard base64; decode setAuthTag then final(). README uses one secret inside the base64Url pipe. Changelog says high-entropy >= 16; code checks length only. Proof tail: arity 1, that salt, N=32768, one scrypt per codec, ignored second arg, +/= tokens, GCM fail on a wrong secret.

## What fails

Not recorded.

## Evidence gaps

The proof imported dist/index.js, which still decodes legacy v1 with a per-token scrypt salt. Cited src/codec/encrypt.ts rejects version !== 2. The tail only exercises v2, which matches both. The command was not re-run.

## Revised recommendation

Not recorded.
