---
title: "Fees"
description: "How the fee of a private or a public payment works."
section: "Get started"
order: 6
---
The fee is the number of actions in a payment, multiplied by the price of one action. Private and public payments pay the same price for one action. A simple private payment costs the same as a public one. A private payment to many people costs more than a public one, because it has more actions. The app shows the fee before you confirm.

## Actions

| Payment | Actions |
|---|---|
| Send, private or public | 2 |
| First public send from an address, because it includes the public key | 3 |
| Public payment to many people | 2, and 1 more for each 10 people or part of 10 |
| Private payment to many people | 16, 32 or 64, the size of the payment |

## The price

The price goes up when blocks are full. It goes down when they have space. It changes by at most 12.5% from one block to the next. A send never costs less than 0.001 CYPHR.

A payment stays valid if it pays the price of any of the last 4 blocks. A merged payment will be valid for the prices of the last 8 blocks. Thus a small change of the price does not stop your payment.

You can add a tip to a public payment to get into a block sooner. In the app, this is **Speed**.

## Who gets the fee

No developer gets a part of the fee. The block miner gets the full fee. We plan to start [CypherFold](/docs/mining/cypherfold/) with the testnet. Merging computers will then get 25% of the fee of a merged payment, and the block miner will get 75%.

## Get an estimate

Programs can call [`fee_estimate`](/docs/developers/rpc-reference/#chain).
