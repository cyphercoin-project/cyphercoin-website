---
title: "CypherFold"
description: "CypherFold will merge private payment proofs. It does not run on any network yet."
section: "Mining"
order: 2
---
CypherFold does not run on any network yet. The rules of the testnet and of devnet already allow merged proofs, but no merge keys exist yet. We plan to start CypherFold with the testnet. It will merge the proofs of many private payments into one proof. A block then has room for more private payments, and nodes have fewer proofs to check.

## How it will work

1. Each private payment comes with its own STARK proof.
2. A computer will merge eight of these proofs into one group proof. Any node with Tor and enough memory will be able to do this, not only a miner.
3. Computers will merge two proofs into one, again and again. Each of the two can be a group proof or a merged proof.
4. The block miner will put the result into a block, in place of the single proofs.

Every node will check the merged proof. If it is wrong, nodes will refuse the block. A merged proof shows nothing more about a payment than its own proof.

A block will not wait for a merge. A payment can always go into a block with its own proof.

The merged proofs hide nothing, because they come from proofs that are already public. They are built for the same security level as the proof of a wallet. This is 128 bits against a quantum computer. The rules let computers merge private payments, batches and moves of public coins into the private pool.

Each merge proof names the pay record that gets its pay. Nobody can change that name without a new proof.

## Limits in the code

| Limit | Value |
|---|---|
| Merged sets in one block | 1 |
| Group proofs in one set | 64 at most |
| Size of the proofs of one set | 3,700,000 bytes at most |
| Time in which a computer can get pay under one pay record | 240 blocks |
| Wait before you can spend that pay | 240 blocks after the pay record closes |

## Who can merge

A computer with 16 GB of memory will be able to help and earn a part of the fees. It also needs Tor. You will not have to find a block.

When merging is on, you will set the share of the processor with `--merge-share`, at most 75 percent. The default is 0, which is off.

## How pay will work

The rules in the code give merging computers 25% of the fee. Until merging runs, the block miner gets the full fee. The table shows the planned split.

| Who | Part of the fee of each merged payment |
|---|---|
| Merging computers | 25%. Each full proof earns the same part. A proof with void payments can earn less. |
| The block miner | 75% |

If nobody merges a payment, the block miner will get the full fee. The sender will pay the same [fee](/docs/get-started/fees/) in both cases.
