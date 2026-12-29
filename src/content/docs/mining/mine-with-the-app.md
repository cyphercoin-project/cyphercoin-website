---
title: "Mine with the app"
description: "Start mining with your processor."
section: "Mining"
order: 1
---
## What you need

- The [desktop app](/docs/get-started/install-the-app/) and a wallet.
- About 2 GB of free memory. With less memory, mining is several times slower.

## Steps

1. Open **Mining**.
2. Press **Start mining**.

The app shows **Mining** and your hash rate. If it shows **Waiting for sync** or **Waiting for other nodes**, it starts by itself when the node is ready.

When you find a block, the app shows it under **Blocks found**. You can spend the reward after 240 blocks, about two hours.

## Private rewards

By default, the app pays block rewards and fees to your private address. The block shows the amount, but not your address. Nobody sees who mined the block, and nobody can see how you spend the reward later. Other data, for example your IP address, can still show that you mine. Turn on Tor in **Settings** to hide your IP address.

To change this, stop mining. Then open **Details** and use **Private rewards**. When it is off, the rewards and fees go to your public address, and each block shows that address.

If the network pauses private rewards, the app does not mine. To mine to your public address, stop mining, turn off **Private rewards** and start again.

## Command line

```
cyphercoin wallet shielded-address --new
cyphercoin mine --network testnet --wallet-address <private address> --seed <host:port>
```

The first command makes a new private address. Use it only for mining. The second command mines to it. `--wallet-address` takes only a private address. To get public rewards, use `--public-reward <public address>` in its place. By default, the program uses all processor cores. Use `--threads` to use fewer. See [all options](/docs/run-a-node/cli-node/#mine).

## Next step

[CypherFold](/docs/mining/cypherfold/) does not run yet. We plan to start it with the testnet. Then you can also earn fees without a block of your own.
