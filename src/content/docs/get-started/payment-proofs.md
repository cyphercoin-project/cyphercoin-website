---
title: "Payment proofs"
description: "Prove one private payment to one person."
section: "Get started"
order: 8
---
A payment proof shows that a private payment paid an amount to an address. It shows nothing else about your wallet. A person who has a copy can show it to others. It starts with `pcyph1` on mainnet and `ptcyph1` on testnet.

## Get a proof

1. In the app, open the payment in **Activity**.
2. Press **Show the proof** and copy it.

On the command line, use the id of the transaction. The program prints one proof for each receiver.

```
cyphercoin wallet payment-proof --tx-id <id>
```

Your wallet file keeps the data for your proofs. The 24 words do not restore it. Save a proof that you need later.

## Check a proof

1. In the app, open **Wallet**, then **More**, then **Check a payment proof**.
2. Paste the proof and the private address of the receiver.
3. Press **Check**.

The answer shows the amount, the address and whether the payment is final. On the command line, use this command.

```
cyphercoin wallet verify-payment-proof --proof <proof> --address <private address>
```

If you are the receiver, add `--wallet <your wallet file>`. The program then also checks that your wallet can find the coins.
