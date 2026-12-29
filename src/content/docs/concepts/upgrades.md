---
title: "Upgrades and new algorithms"
description: "How the network changes its rules and its cryptography."
section: "Concepts"
order: 3
---
## How a rule changes

1. A change starts as a public proposal, a [CIP](/docs/developers/github-docs-and-cips/#cips).
2. A release adds the new rule. The rule is not active yet.
3. Miners signal that they are ready. The rule needs 90% of the blocks in one day.
4. The rule starts four weeks later. On the testnet it starts after two weeks.

An urgent fix can start sooner, without signals from miners. Each owner of a node still decides if they install it.

Update your node before the rule starts. No developer key can stop or change the network.

## New algorithms

Every signature, encrypted note and proof names its algorithm. Thus an upgrade can add a new algorithm next to the old one. SLH-DSA, a second signature algorithm, is in the software already. It is off on every network.

To give a public address a new key, you make a [re-key](/docs/run-a-node/cli-wallet/#care-of-the-wallet). Your address and your balance stay the same.

See the [crypto agility page](/crypto-agility/) and [UPGRADE_PROCESS.md](https://github.com/cyphercoin-project/cyphercoin/blob/main/docs/UPGRADE_PROCESS.md).
