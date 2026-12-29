---
title: "Node modes"
description: "How many old blocks a node keeps, and how to change it."
section: "Run a node"
order: 2
---
Every node checks each block and each proof. Modes differ only in how many full blocks the node keeps.

| Mode | Full blocks | Use |
|---|---|---|
| Home node, the default | The last 3 days | Your wallet. |
| Miner, `cyphercoin mine` | The last 30 days | Mining. It also helps wallets that were offline. |
| Archive, `--archive` | All blocks | An explorer, or to give old blocks to other nodes. |

A full node is a node that checks each block and each proof. All three modes above are full nodes. An archive node is a full node that also keeps every block.

If a wallet was offline for longer, it loads the older blocks from other nodes. These nodes see only the block numbers. They do not see which payments are yours.

## Disk space

The chain data can use 20 GB by default. If blocks are large, the node keeps fewer days to stay in this space. It uses half of the free part for the newest blocks. The other half is for a share of the older blocks, which other nodes can load. The node always keeps the last 240 blocks, the block headers, the accounts and a record of each private output.

## Disk choice

You can choose one of three limits.

| Choice | What the node keeps |
|---|---|
| 20 GB, the default | The newest blocks that fit and a share of older ones. |
| 40 GB | The same, with more room. |
| All | Every block, as with `--archive`. |

The app asks for this choice. The command line option is `--disk-limit 20`, `--disk-limit 40` or `--disk-limit all`. You cannot use it together with `--archive` or `--prune-size-gb`.

Blocks of competing chains can use up to about 3 GB more. Blocks that the node removes do not come back, also with a larger limit later. Your wallet finds all its payments with each choice.

## Small node mode

A small node keeps a short fingerprint of the accounts and private records in place of the full data. It checks each new block with extra data from a node that serves small nodes. It runs the block with the same code as a full node. One honest node that serves it is enough. A dishonest one can only make it wait.

This mode is off by default. In this release it works only on devnet, with `--small`. The app has no setting for it. It stays off on the testnet until a long test run shows that small nodes and full nodes agree.

A full node serves small nodes only when you give `--serve-small-nodes`. It then uses up to about 2 GB more disk.

## Change the mode

In the app, open **Settings**, then **Advanced**, then **Storage**. Use **Keep all blocks** or **Space for blocks (GB)**.

On the command line, use these options.

| Option | What it does |
|---|---|
| `--disk-limit 20\|40\|all` | Sets one of the three disk choices. |
| `--prune-size-gb N` | Sets the space to N GB. 0 sets no limit. |
| `--prune-depth N` | Keeps at most the last N full blocks. 0 sets no limit. |
| `--archive` | Keeps every block. |

A node cannot get back the blocks that it removed. To make an archive from an old node, [sync it again](/docs/run-a-node/cli-node/#resync).
