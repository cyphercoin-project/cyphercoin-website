---
title: "Viewing keys"
description: "Let another person see your private payments but not spend."
section: "Get started"
order: 7
---
A viewing key shows the payments to one private address. Give it to a person who must see your income, such as an accountant.

> You cannot take a viewing key back. Give it only to a person you trust.

## What the holder sees

| The holder sees | The holder does not see |
|---|---|
| All payments to the address, past and future | Payments to your other private addresses |
| The amount and the memo of each payment | Your change, and when you spend |

The holder cannot spend.

## Get your viewing key

1. In the app, open **Wallet**, then **More**.
2. Next to **Viewing key**, press **Show**.
3. Enter your password and copy the key.

The key is for your main private address. It starts with `vcyph1` on mainnet and `vtcyph1` on testnet. On the command line, `cyphercoin wallet viewing-key --index 1` gives the key of another private address.

## Use a viewing key

The holder needs their own node, because the node sees the key. The RPC method [`shielded_scanIncoming`](/docs/developers/rpc-reference/#private-payments) lists the payments. For old payments, use an [archive node](/docs/run-a-node/node-modes/).

To show only one payment, use a [payment proof](/docs/get-started/payment-proofs/).
