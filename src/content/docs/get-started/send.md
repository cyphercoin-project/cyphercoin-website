---
title: "Send"
description: "Make a private or a public payment."
section: "Get started"
order: 5
---
You need coins in your wallet and the address of the receiver.

## Send a private payment

1. Open **Wallet** and press **Send**. The app selects your private balance.
2. Paste a private address.
3. Enter the amount. You can add a memo that only the receiver can read.
4. Press **Review**. Check the amount and the fee.
5. Press **Send now**.

Your computer makes a proof, and this takes a short time. The chain hides the sender, the receiver and the amount.

If you pay a public address from your private balance, everyone can see the amount and the receiver.

## Send a public payment

Choose the public balance before you enter the address. Everyone can see the sender, the receiver and the amount.

## Pay many people

One payment can pay many people.

| Payment | People | What the chain shows |
|---|---|---|
| Private | 2 to 63 | A size of 16, 32 or 64 outputs. It does not show how many people you paid. |
| Public | 2 to 250 | Every address and amount. |

In **Send**, press **Add a recipient**. For a public payment, first open **Speed and more recipients**. To pay a list, open **Other ways to pay** and use **Pay from a file**.

## Check a payment

Open the payment in **Activity**. It is final after 102 confirmations, about 51 minutes. These are the block with the payment and 101 more blocks. The network cannot undo a final payment.

If no block includes the payment, it expires after about one hour. You can then use the coins again.

To show another person that you paid, use a [payment proof](/docs/get-started/payment-proofs/).

## If the app says that your coins are in many parts

One private payment can use only two private coins. Press **Join private coins** and wait for a block. Each join pays one fee.

## Command line

| Command | What it does |
|---|---|
| `cyphercoin send-private` | Pays from your private balance. |
| `cyphercoin send` | Makes a public payment. With `--shielded`, it moves coins into a private balance. |
| `cyphercoin send-many` | Pays many people in one public payment. |
| `cyphercoin wallet tx-status` | Shows the status of a payment. |

See the [payments reference](/docs/run-a-node/cli-payments/) for all options.
