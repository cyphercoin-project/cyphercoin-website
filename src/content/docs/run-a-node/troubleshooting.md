---
title: "Troubleshooting"
description: "Common problems and what to do."
section: "Run a node"
order: 9
---
## The node finds no other nodes

- Check the network. A testnet node connects only to testnet nodes.
- Add a node by hand with `--seed host:port`.
- An onion address needs Tor. On the command line, start Tor first. See [Tor and ports](/docs/run-a-node/tor-and-ports/).

## Other nodes cannot connect to me

Open the P2P port in your firewall and router. Or use an onion address, which needs no open port.

## A wallet command cannot connect to the node

- Start the node with `--rpc`. Without it, the RPC server is off.
- Use the same network for the node and the wallet.
- If the node has another port or address, give `--rpc-url`.
- If the answer is `unauthorized`, give `--rpc-auth-token-file`.

## The node does not start the RPC server on a public address

A public address needs a token of at least 32 characters. See [Configuration](/docs/run-a-node/configuration/#rpc-token).

## The program refuses mainnet

This release runs testnet and devnet only. Use `--network testnet`.

## A wallet file already exists

The program never replaces a wallet. Move the old file, or give another path with `--wallet`.

## The program refuses my secret file

The file must be yours, with mode 600. It must not be a link. On macOS and Linux, use `chmod 600 <file>`.

## I forgot my password

Nobody can reset it. [Restore the wallet](/docs/get-started/create-and-back-up-a-wallet/#restore-a-wallet) from the 24 words and set a new password.

## My private balance is too small

The app says when it has not read all private payments. Keep the app open. It loads older blocks from other nodes, and this can take some time. If no node has the blocks, connect to an [archive node](/docs/run-a-node/node-modes/). In **Settings**, open **Advanced** and use **Connect first to**.

## The app asks me to read my payments again

The network started again, so the old payments do not exist now. Press **Read again**. On the command line, use this command.

```
cyphercoin wallet shielded-balance --rescan-notes
```

## A restored wallet does not show all public addresses

Wait until the node is at the newest block. Then run `cyphercoin wallet discover-addresses`. It finds the public addresses that you used before.

## My payment does not get into a block

The payment expires after about one hour. Then you can send it again. Do not use `--force` before that, because you can pay twice. `cyphercoin wallet resubmit --tx-id <id>` sends a saved public payment again and cannot pay twice.

## I cannot send my full private balance

One private payment can use only two notes. In the app, press **Join private coins**. On the command line, use `cyphercoin wallet merge-private`. Each join pays the fee of a send.

## I cannot spend my mining reward

A reward is locked for 240 blocks, about two hours. By default, a reward goes to your private balance. On the command line, `cyphercoin wallet shielded-balance` shows it.

## The node stopped on a deep fork

Another chain has more work, and it left your chain more than 100 blocks ago. The node does not choose for you. Your wallet and keys are safe. Stop the node, then run `cyphercoin resync` with the same `--network` and `--data-dir`.

## The disk is full

Set a smaller space with `--prune-size-gb`. See [Node modes](/docs/run-a-node/node-modes/).

## More help

Ask in the [GitHub discussions](https://github.com/cyphercoin-project/cyphercoin/discussions). Report a security problem only on the [private report page](/security/).
