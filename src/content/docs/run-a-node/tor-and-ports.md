---
title: "Tor and ports"
description: "Let other nodes connect to you, and hide your IP address."
section: "Run a node"
order: 3
---
## Ports

| Network | P2P port | RPC port |
|---|---|---|
| Mainnet | 7333 | 7332 |
| Testnet | 17333 | 17332 |
| Devnet | 28444 | 28443 |

To accept other nodes, open the P2P port in your firewall and router. Do not open the RPC port to the internet.

A node accepts 100 inbound connections. Use `--max-inbound` to change this, up to 400. If you increase it, also increase the open file limit. On Linux, use `ulimit -n`, or `LimitNOFILE` in a [service file](/docs/run-a-node/service/).

## Use Tor in the app

1. Open **Settings**.
2. Set **Tor** to **Always**. All connections to other nodes then go through Tor.
3. The app accepts connections over Tor by default. You do not have to open a port. If you run your own Tor program, turn on **Accept connections over Tor** yourself.
4. To stop these connections, turn off **Accept connections over Tor** in **Settings**, under **Network**.

## Use Tor on the command line

1. Install Tor and start it.
2. Start the node.

```
cyphercoin node --tor on
```

3. To let others connect to you, make an onion service in Tor for the P2P port. Then add `--onion-address <name>.onion:17333`.

| Option | What it does |
|---|---|
| `--tor auto` | The default. If you give an onion address or an onion seed and the proxy answers, all connections to other nodes go through Tor. If not, the node does not use Tor. |
| `--tor on` | All connections to other nodes go through Tor. |
| `--tor off` | The node does not use Tor. |
| `--tor-proxy HOST:PORT` | The Tor proxy. The default is `127.0.0.1:9050`. If you give this option, Tor is on. |

[Network](/docs/concepts/network/) tells you what Tor protects.
