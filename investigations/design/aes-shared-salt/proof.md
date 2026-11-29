# Proof: aes-shared-salt

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Hooked crypto.scrypt, imported dist createAesCodec, and checked the recorded salt, 32-byte key, N=2^15, one-call cache, length-only secret check, ignored second argument, raw Uint8Array rejection, standard base64 +/=, and that an independent scrypt with that salt decrypts the token.

## Commands

### Command 1

```
node /tmp/aes-shared-salt-proof.mjs
```

- Exit code: 0

```
{"arity":1,"salt":"kysely-cursor-aes-v2","keylen":32,"dkLen":32,"N":32768,"r":8,"p":1,"scryptCallsForManyEncodes":1,"scryptCallsTotal":3,"salts":["kysely-cursor-aes-v2"],"accepted":"passwordpassword","shortRejected":"AES secret must be a string of at least 16 characters","raw32Rejected":"AES secret must be a string of at least 16 characters","secondArgIgnored":true,"token1":"Ajez5VkKultzl+Wt5B9lc1AXx96eWvKccOIw5/V3x5g=","tokenHasPlus":true,"tokenHasSlash":true,"sample":"Ah1VUK/bAvrv380J+LXKEoabLbvzQl6P1MA6ya9WerQ=","manualPlain":"abc","cross":"abc","wrongSecret":"Unsupported state or unable to authenticate data"}
```


## Proved

createAesCodec('passwordpassword') is accepted and has arity 1. scrypt runs once per codec with salt kysely-cursor-aes-v2, keylen 32, N=32768, r=8, p=1; later encodes reuse that key. A {salt} second argument does not change the salt. Uint8Array(32) and a 15-character secret throw. Tokens are standard base64 and can contain +, /, and =. The same secret cross-decodes; a wrong secret fails closed on the GCM tag.

## Disproved

Not recorded.

## Not tested

Not recorded.

## Prototype

/tmp/aes-shared-salt-proof.mjs imports dist/index.js, patches crypto.scrypt before the import, and prints the KDF arguments plus a standard-base64 token. It does not change the library.
