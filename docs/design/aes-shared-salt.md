# AES keys share one public salt

**Kind:** Design issue
**Status:** Open. Key derivation once per process is the right shape. The salt is not.

## Summary

`createAesCodec` derives a 32-byte key with scrypt (`N = 2^15`) and caches it on the codec. The salt is the UTF-8 bytes of `kysely-cursor-aes-v2` for every caller of the package. The minimum secret length is 16 characters.

## What goes wrong

A fixed salt makes the key stable, which is why v2 dropped the per-token salt. The same salt for every deployment means scrypt work against a guessable secret is reusable across apps that depend on this library. Sixteen characters is documented as "high entropy" in the changelog and enforced only as a length. `passwordpassword` is accepted.

The codec emits standard base64. Tokens contain `+`, `/`, and `=` unless `base64UrlCodec` wraps the AES codec. The README encrypt example does wrap it. Using `createAesCodec` as the outermost codec puts those characters in a URL.

There is no rotation story. Changing the secret invalidates every outstanding token, which is acceptable for page handles and worth one sentence in the AES section. A second argument for a per-app salt, or a raw 32-byte key that skips scrypt, matches how secrets are stored (a random 32 bytes in KMS, not a passphrase).

Decrypt still checks the GCM tag, so a wrong secret fails closed. This is not a bypass. It is an offline guessing cost that does not have to be shared.

## Direction

```ts
createAesCodec(secret, { salt?: Buffer | string })
createAesCodec(rawKey: Uint8Array) // 32 bytes, no scrypt
```

Defaulting the salt to the current constant keeps existing v2 tokens valid. Passing a per-app salt should be what the README example does when the secret is a passphrase. When the secret is already 32 random bytes, skip scrypt.
