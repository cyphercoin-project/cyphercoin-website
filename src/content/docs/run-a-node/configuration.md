---
title: "Configuration"
description: "Networks, folders, the RPC token and secret files."
section: "Run a node"
order: 4
---
The program has no configuration file. You set everything with options.

## Networks

`--network` takes `testnet` (the default) or `devnet`. Devnet is a chain on your own computer for tests. This release refuses `mainnet`. For the ports, see [Tor and ports](/docs/run-a-node/tor-and-ports/#ports).

## Data folder

| Program | Default folder |
|---|---|
| `node` | `./data/<network>/node` |
| `node` with another `--port` | `./data/<network>/node-<port>` |
| `mine` | `./data/<network>/miner` |
| `faucet` | `./data/<network>/faucet` |

The path starts in the folder where you run the program. Use `--data-dir` to change it. Two programs cannot share one folder.

## Wallet file

| System | Default file |
|---|---|
| macOS | `~/Library/Application Support/CypherCoin/wallet.dat` |
| Linux | `$XDG_DATA_HOME/cyphercoin/wallet.dat`, or `~/.local/share/cyphercoin/wallet.dat` |
| Windows | `%APPDATA%\CypherCoin\wallet.dat` |

Use `--wallet` to change it. Your password encrypts the file. With `--wallet-backend keyring`, the encrypted wallet is in the key store of the system.

## RPC token

A node that listens on this computer only needs no token. If `--rpc-bind` is another address, the node starts only with a token of at least 32 characters.

1. Make a file with a token that only you can read.

```
(umask 077 && openssl rand -hex 16 > rpc-token)
```

2. Start the node with the file.

```
cyphercoin node --rpc --rpc-auth-token-file rpc-token
```

3. Use the same option for the wallet commands.

You can put the token in `CYPHERCOIN_RPC_TOKEN` instead. The program sends this value only to the node on your own computer, never to a node that you name with `--rpc-url`.

## Secret files

Options such as `--mnemonic-file` and `--rpc-auth-token-file` read a secret from a file. The file must meet these conditions.

- It is a normal file and not a symbolic link.
- You own it, and only you can read it (mode 600).
- It is not larger than 4 KiB.

## Logs

The program writes its log to the terminal. `RUST_LOG` sets the level. The default is `info`. Use `RUST_LOG=debug` to see more.
