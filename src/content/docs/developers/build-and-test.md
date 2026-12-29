---
title: "Build and test"
description: "Build the program and the desktop app, and run the tests."
section: "Developers"
order: 2
---
## What you need

- Rust from [rustup](https://rustup.rs). The repository sets the version (1.93), and rustup installs it for you.
- `git`, `cmake` and a C++ compiler. On macOS, use `brew install cmake` and the Xcode command line tools. On Debian or Ubuntu, use `apt install cmake build-essential`.
- Node.js and pnpm, for the desktop app only.

## Build

```
git clone https://github.com/cyphercoin-project/cyphercoin
cd cyphercoin
cargo build --release
```

The program is `target/release/cyphercoin`.

## Try it on your computer

Devnet is a chain on your own computer. First start a node.

```
./target/release/cyphercoin node --network devnet --data-dir /tmp/n --rpc
```

In a second terminal, make a wallet, show its private address and start a miner. Use the private address that the second command shows.

```
./target/release/cyphercoin wallet new --network devnet --wallet /tmp/dev-wallet.dat
./target/release/cyphercoin wallet shielded-address --wallet /tmp/dev-wallet.dat
./target/release/cyphercoin mine --network devnet --wallet-address <zdcyph1...> \
  --data-dir /tmp/m --seed 127.0.0.1:28444 --devnet-block-interval 10
```

The miner now finds a block about every 10 seconds. It pays each reward to the private address. `--wallet-address` takes only a private address. To get public rewards, use `--public-reward <public address>` in its place. `cyphercoin wallet shielded-balance --wallet /tmp/dev-wallet.dat` shows the private balance. You can spend a reward after 240 blocks.

## Test

```
cargo clippy --workspace --all-targets
cargo test --lib <module>::
cargo test --workspace -- --test-threads=2
```

- Clippy must print nothing.
- Run the tests of the module that you changed. The full run takes a long time.
- Proof and RandomX tests use much memory. Use two test threads at most.
- Some tests compare fixed values, such as keys. Never change such a value to make a test pass.

## Desktop app

```
cd desktop
pnpm install
pnpm tauri dev
pnpm test
```

## Fuzz tests

The `fuzz/` folder has targets for data from strangers. See [FUZZING.md](https://github.com/cyphercoin-project/cyphercoin/blob/main/docs/FUZZING.md).

## Check a release build

You can build a release on your own computer and compare it. See [REPRODUCIBLE_BUILDS.md](https://github.com/cyphercoin-project/cyphercoin/blob/main/docs/REPRODUCIBLE_BUILDS.md).

## Send a change

Read [CONTRIBUTING.md](https://github.com/cyphercoin-project/cyphercoin/blob/main/CONTRIBUTING.md). A change of a consensus rule starts as a [CIP](/docs/developers/github-docs-and-cips/).
