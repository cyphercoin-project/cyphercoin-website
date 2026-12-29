---
title: "Run a node on the command line"
description: "Build the program, start a node and make a wallet."
section: "Run a node"
order: 1
---
## What you need

- The `cyphercoin` program. [Build it from source](/docs/developers/build-and-test/), then use `target/release/cyphercoin`.
- About 20 GB of free disk space.
- The address of a node to connect to, if the program finds none.

## Steps

The public testnet has not started yet. A testnet chain that you make today is not part of it. To try the program now, use [devnet](/docs/developers/build-and-test/#try-it-on-your-computer).

1. Start a node. Testnet is the default network.

```
cyphercoin node --rpc
```

2. In a second terminal, make a wallet. Write down the 24 words that it shows.

```
cyphercoin wallet new
```

3. Ask the node for your balance.

```
cyphercoin wallet balance
```

If the last command shows a balance, the node and the wallet work. If the node finds no other nodes, start it again with `--seed <host:port>`.

## Next steps

- [Open the port or use Tor](/docs/run-a-node/tor-and-ports/), so that other nodes can connect to you.
- [Choose how much data the node keeps](/docs/run-a-node/node-modes/).
- [Run the node as a service](/docs/run-a-node/service/), so that it starts with the computer.
- Read all options of the [node](/docs/run-a-node/cli-node/), the [wallet](/docs/run-a-node/cli-wallet/) and [payments](/docs/run-a-node/cli-payments/).
