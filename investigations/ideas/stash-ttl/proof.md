# Proof: stash-ttl

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Imported the built stashCodec and recorded every set call. The fake stash stores an expiry only when opts.ttlSec is a number. A second factory argument {ttlSec:60} was also passed.

## Commands

### Command 1

```
node /tmp/stash-ttl-proof.mjs
```

- Exit code: 0

```
{"stashCodecLength":1,"setArgc":[2,2,2],"setOpts":[null,null,null],"distinctKeys":true,"stillStored":true,"anyExpiry":false,"ttlOptionForwarded":false,"missing":"Stash key not found","sourceHasTtl":false}
PROVED entries do not expire and ttlSec is ignored
```


## Proved

stashCodec(stash) and stashCodec(stash, {ttlSec:60}) both call set(key, value) only (argc 2, opts null). Three writes stayed stored with expiresAt null, including two distinct UUID keys for the same payload. A missing get still throws 'Stash key not found'. The built function has length 1 and its source has no ttl, expire, or timer.

## Disproved

Not recorded.

## Not tested

Not recorded.

## Prototype

/tmp/stash-ttl-proof.mjs imports dist/index.js, records set's third argument, and treats a numeric ttlSec as an expiry. It prints JSON and exits 0 only when no expiry is recorded.
