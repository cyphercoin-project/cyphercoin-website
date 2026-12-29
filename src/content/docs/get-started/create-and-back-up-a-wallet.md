---
title: "Create and back up a wallet"
description: "Make a wallet and write down your 24 recovery words."
section: "Get started"
order: 3
---
You need paper, a pen and a place where nobody sees your screen.

## Create a wallet

1. In the app, choose **Create a wallet**.
2. Write the 24 recovery words on paper, in order.
3. Type the three words that the app asks for.
4. Choose a password. It encrypts the wallet on this computer.

The app then shows your balance.

> The 24 words are the only backup of your coins. If you lose them, nobody can get your coins back. A person who sees them can take your coins. Never type them into a website, a chat or a cloud file.

## Restore a wallet

1. In the app, choose **Restore a wallet**.
2. Enter the 24 words, in order.
3. Choose a new password.

The app reads your payments from the chain. This can take some time. On the command line, use `cyphercoin wallet recover`.

## Back up the wallet file

The 24 words restore your coins. They do not restore address labels, payment proofs or an open swap. To keep these, also copy the wallet file.

In the app, open **Settings**, then **Advanced**. Next to **Data folder**, press **Open folder**. The file is `wallet.json`. For the command line, see [where the file is](/docs/run-a-node/configuration/#wallet-file).

## Check your backup

On the command line, this command checks that your words open your wallet.

```
cyphercoin wallet verify-backup
```

## Next step

[Receive a payment](/docs/get-started/receive/).
