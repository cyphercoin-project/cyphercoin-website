---
title: "CLI reference, node and tools"
description: "Every option of the node, miner and tool commands."
section: "Run a node"
order: 6
---
For other commands, see [wallet](/docs/run-a-node/cli-wallet/) and [payments and swaps](/docs/run-a-node/cli-payments/).

Every command takes `--help`. `cyphercoin --version` shows the version. Commands that talk to a node take `--rpc-auth-token-file PATH`. See [Configuration](/docs/run-a-node/configuration/#rpc-token).

## node

Runs a full node.

| Option | What it does |
|---|---|
| `--network` | The network. The default is `testnet`. |
| `--data-dir PATH` | The folder for the chain data. |
| `--bind ADDRESS` | The address for connections from other nodes. The default is `0.0.0.0`. |
| `-p`, `--port PORT` | The port for other nodes. |
| `--seed HOST:PORT` | A node to connect to at the start. You can repeat it. |
| `--max-inbound N` | The most inbound connections, 1 to 400. The default is 100. |
| `--no-announce` | Does not tell other nodes the address of this node. |
| `--tor auto\|on\|off` | How the node uses Tor. The default is `auto`. |
| `--tor-proxy HOST:PORT` | The Tor proxy. The default is `127.0.0.1:9050`. |
| `--onion-address NAME.onion:PORT` | The onion address of this node. |
| `--node-key FILE` | The identity key of this node. The program makes the file if it does not exist. A seed node uses it. |
| `--archive` | Keeps every block. See [Node modes](/docs/run-a-node/node-modes/). |
| `--disk-limit 20\|40\|all` | The disk space for the chain data. It is 20 GB, 40 GB or all blocks. You cannot use it with `--archive` or `--prune-size-gb`. |
| `--prune-size-gb N` | The space for the chain data in GB. The default is 20. 0 sets no limit. |
| `--prune-depth N` | Keeps at most the last N full blocks. The default is 8,640 (3 days). 0 sets no limit. The node always keeps 240. |
| `--fast-sync` | A new node checks the headers and a state snapshot, not every block. If the release does not support this on the network, the node syncs in full. |
| `--no-assume-valid` | Checks every signature and proof during the first sync, also in old blocks that the release already trusts. The sync is slower. |
| `--halt-at-end-of-service` | Stops at the last block that this release supports. Without it, the node warns and continues. |
| `--merge-share PERCENT` | Also merges the proofs of private payments with this share of the processor, at most 75. The default is 0, which is off. Give `--merge-address` with it. No network merges yet. See [CypherFold](/docs/mining/cypherfold/). |
| `--merge-address ADDRESS` | The private address that gets the pay for merging. |
| `--cover-traffic normal\|strong\|off` | Hides when this node sends a payment. `normal` is the default. It sends empty messages at random times, about 0.9 GB a month, and a payment leaves at once as one more message. `strong` uses about 3.3 GB a month, and each payment waits for the next empty message. `off` sends none. |
| `--light-lane` | Saves data on a slow line. While the proofs of private payments use more than 512 KB a second, the node loads only some of them before it passes the payments on. The default is off. The node still checks every block in full. |
| `--serve-small-nodes` | Sends small nodes the data that they need to check blocks. It uses up to about 2 GB more disk. The default is off. See [Node modes](/docs/run-a-node/node-modes/#small-node-mode). |
| `--small` | Runs as a small node. It works only on devnet in this release. The default is off. |

### RPC options of a node

| Option | What it does |
|---|---|
| `--rpc` | Starts the RPC server on the port of the network. |
| `--rpc-port PORT` | Starts the RPC server on this port. |
| `--rpc-bind ADDRESS` | The address of the RPC server. The default is `127.0.0.1`. |
| `--rpc-tls-cert PATH`, `--rpc-tls-key PATH` | A PEM certificate and its key. The RPC server then uses HTTPS. Give both. |
| `--rpc-max-rps N` | The most requests per second for each client. The default is no limit on this computer and 25 on other addresses. |
| `--rpc-max-concurrency N` | The most requests at one time. The default is no limit on this computer and 64 on other addresses. |
| `--rpc-allow-ip IP`, `--rpc-allow-cidr RANGE` | Only these addresses can use the RPC. You can repeat them. |
| `--rpc-trusted-proxy-ip IP`, `--rpc-trusted-proxy-cidr RANGE` | The address of your own reverse proxy. The node then reads the client address from `X-Forwarded-For`. |
| `--rpc-allow-host NAME` | A host name that requests can use. IP addresses and `localhost` always work. |
| `--rpc-witnesses local\|all` | Who can ask this node for the place of a private note. Such a request names the note that a wallet will spend. With `local`, the default, only programs on this computer can ask. The wallet of this release keeps these places itself and never asks. |

## mine

Runs a miner. A miner is also a node.

| Option | What it does |
|---|---|
| `-w`, `--wallet-address ADDRESS` | The private address that gets the block reward and the fees. It starts with `ztcyph1` on the testnet. `cyphercoin wallet shielded-address` shows it. Give this option or `--public-reward`. The miner does not accept a public address here. |
| `--public-reward ADDRESS` | Pays the block reward and the fees to this public address. Each block then shows the address. With `--wallet-address` too, the miner uses this address only when the network takes no private rewards. |
| `--threads N` | The number of threads, 1 to 1,024. The default is all processor cores. |
| `--port PORT` | The port for other nodes. The default is the port of the network plus 100. |
| `-m`, `--mode` | Only `pow` exists. |
| `--devnet-block-interval SECS` | On devnet only. The mean time between blocks, 0 to 3,600 seconds. |
| `--merge-share PERCENT` | As for `node`. The pay goes to `--wallet-address`, which you must give. While the miner makes a proof, it mines with fewer threads. |

Merging needs Tor, 16 GB of memory and a network with merge keys. No network has merge keys yet. `cyphercoin merge status` shows what the merger does, and `cyphercoin merge stop` stops it. Both take `--network` and `--rpc-url`.

With `--wallet-address`, each block pays a new private note. The block does not show your address, and nobody can see that two blocks pay the same miner. The amount is public. Give mining an address of its own with `cyphercoin wallet shielded-address --new`. Then you can show your mining income without your other payments.

Other data can still show who mines. Examples are the IP address that sends a block first, the upgrade signals in the block and the times when you mine. Use `--tor on` to hide the IP address. If the network takes no private rewards and you gave no `--public-reward`, the miner waits.

The default of `--prune-depth` is 86,400 (30 days). `mine` also takes these options of `node`. They are `--network`, `--data-dir`, `--seed`, `--max-inbound`, `--no-announce`, `--tor`, `--tor-proxy`, `--onion-address`, `--archive`, `--disk-limit`, `--prune-depth`, `--prune-size-gb`, `--no-assume-valid`, `--halt-at-end-of-service` and `--cover-traffic`.

## storage

`cyphercoin storage` shows which blocks your node keeps and the size of its data folder. It takes `--network` and `--rpc-url`.

## resync

Moves the chain data of a stopped node into a new folder. The node then syncs again. Your wallets and settings stay.

| Option | What it does |
|---|---|
| `--network` | The network of the node. |
| `--data-dir PATH` | The data folder of the node. |
| `--yes` | Does not ask. |

## genesis

`cyphercoin genesis --network testnet` prints the first block values of a network.

## faucet

Pays test coins to people who do a small proof of work. It works on testnet and devnet only. The guide is [FAUCET.md](https://github.com/cyphercoin-project/cyphercoin/blob/main/docs/FAUCET.md).

| Option | What it does |
|---|---|
| `--network` | `testnet` or `devnet`. |
| `--wallet PATH` | The wallet that pays. |
| `--password-file PATH` | A file with the wallet password. |
| `--from ADDRESS` | The address that pays. |
| `--rpc-url URL` | The node to use. |
| `--listen ADDRESS:PORT` | Where the faucet answers, on this computer only. The default is `127.0.0.1:8470`. |
| `--data-dir PATH` | The folder of the faucet. |
| `--amount N` | CYPHR for each claim, 1 to 100. The default is 10. |
| `--daily-cap N` | The most CYPHR per day. The default is 1,000. |
| `--per-address-per-day N` | Claims per address per day, 1 to 10. The default is 1. |
| `--hourly-claims N` | The most claims per hour. The default is 30. |
| `--pow-bits N` | The work for each claim, 8 to 32 bits. The default is 24. |
| `--challenge-ttl-secs N` | How long a challenge is valid, 60 to 3,600 seconds. The default is 600. |

## Release tools

Most users need only `verify-release`. See [Download](/download/#verify).

| Command | What it does |
|---|---|
| `verify-release --signers FILE [--threshold N] <checksums> <signatures>` | Checks the ML-DSA-87 signatures of a release. The default threshold is 2 builders. |
| `sign-release --key FILE <checksums>` | Signs a checksum file. |
| `release-key new --out FILE` | Makes a release key. |
| `release-key show --key FILE` | Shows the public fingerprint of a release key. |
| `node-key show --key FILE` | Shows the fingerprint of a node identity key. |
| `release-pins [--network] [--rpc-url URL] [--depth N] [--check]` | Prints the chain values that a release contains, or checks them with `--check`. |

## Developer tools

These commands read saved chain data from `--data-dir`. The default is `./data/dev`.

| Command | What it does |
|---|---|
| `receipts show --height N` | Shows the receipts of a saved block. |
| `receipts block --height N` | Prints a saved block as JSON. |
| `proof balance --address A [--state-root R]` | Makes a proof of a balance. |
| `proof nullifier --nullifier-hex H [--state-root R]` | Makes a proof that a nullifier exists or does not exist. |
| `export state-root` | Prints the state root. |
| `export snapshot --chunk-index N [--chunk-size N] [--include-proofs]` | Exports one part of the state. |
| `export block --height N` | Exports a saved block as JSON. |
