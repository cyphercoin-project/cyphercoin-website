---
title: "CLI reference, payments and swaps"
description: "Every option of the send and swap commands."
section: "Run a node"
order: 8
---
Most commands on this page take the [common wallet and node options](/docs/run-a-node/cli-wallet/#common-options).

Amounts are in base units, if the text does not say CYPHR. 1 CYPHR is 1,000,000,000 base units.

## send

Makes a public payment.

| Option | What it does |
|---|---|
| `-t`, `--to ADDRESS` | Who gets the coins. |
| `-a`, `--amount N` | The amount in base units. |
| `--uri LINK` | Pays a `cyphercoin:` payment link. A link with a private address makes a private payment. |
| `--all` | Sends the full balance of the address. |
| `-s`, `--shielded` | Moves public coins to a private address. |
| `--queue` | Puts the payment in a queue. `wallet send-queue` sends the queue. |
| `-f`, `--from ADDRESS` | The address that pays. The default is the main address. |
| `--max-fee-per-action N` | The most that you pay for each [action](/docs/get-started/fees/#actions), in base units. |
| `--yes` | Does not ask you to confirm. |
| `--expiry-blocks N` | The payment expires after N blocks, 3 to 240. The default is 120. |
| `--force` | Sends the same payment again, although the first one can still get into a block. |
| `--tip N` | The tip to the miner for each action, in base units. It must be a step that all wallets use, such as 0, 50000, 100000 or 200000. |
| `--exact-tip` | Allows a `--tip` or a low `--max-fee-per-action` that is not a step. Such a value can show that a payment is yours. |

```
cyphercoin send --to <address> --amount 2500000000
```

This example sends 2.5 CYPHR.

## send-many

Pays 2 to 250 people in one public payment. Give `--pay ADDRESS=AMOUNT` for each person. An address can appear only once.

It also takes `--from`, `--max-fee-per-action`, `--yes`, `--expiry-blocks`, `--force`, `--tip` and `--exact-tip` from `send`.

## send-private

Pays from your private balance.

| Option | What it does |
|---|---|
| `-t`, `--to ADDRESS` | A private or a public address. With a public address, the coins leave the private balance. |
| `-a`, `--amount N` | The amount in base units. |
| `--pay ADDRESS=AMOUNT` | Repeat it 2 to 63 times to pay many private addresses in one payment. |
| `--max-fee-per-action N` | The most that you pay for each action, in base units. |
| `--yes` | Does not ask you to confirm. |
| `--force` | Sends the same payment again, although the first one can still get into a block. |

The private commands also take the [node check options](/docs/run-a-node/cli-wallet/#node-check-options).

## wallet send-csv

`cyphercoin wallet send-csv payments.csv` pays every line of a file. A line is `ADDRESS,AMOUNT` or `ADDRESS,AMOUNT,MEMO`. Here the amount is in CYPHR, such as `12.5`. A memo works only with `--private`.

The program checks all lines first. If one line is wrong, it sends nothing. If the program stops, run the same command again. It pays only the lines that are not paid.

| Option | What it does |
|---|---|
| `--private` | Pays private addresses from the private balance. |
| `--dry-run` | Shows the plan and the fee. It sends nothing. |
| `--yes` | Does not ask. |
| `--again` | Pays a file again that this wallet paid before. With `--yes`, it also starts a file while another file is paid only partly. |
| `-f`, `--from ADDRESS` | The address that pays a public file. |
| `--max-fee-per-action N` | The most that you pay for each action, in base units. |

## wallet send-queue

Sends the queue of `send --queue` as one public batch.

| Option | What it does |
|---|---|
| `--dry-run` | Shows the queue and the fee. It sends nothing. |
| `--remove ADDRESS` | Removes one payment from the queue. |
| `--clear` | Empties the queue. |
| `-f`, `--from ADDRESS` | The address that pays. |
| `--max-fee-per-action N` | The most that you pay for each action, in base units. |
| `--yes` | Does not ask. |

## wallet resubmit

`cyphercoin wallet resubmit --tx-id <id>` sends a saved public payment again without a change. It cannot pay twice.

## swap

Swaps CYPHR and Bitcoin over Lightning. For the steps, see [Swaps](/swaps/#guide). The Bitcoin side is not quantum safe. A command that changes something takes `--yes` to skip the question.

| Command | What it does |
|---|---|
| `swap offers` | Lists the offers. `--side buy` shows bots that sell CYPHR. `--side sell` shows bots that buy it. `--network` sets the network. |
| `swap buy --lightning --amount N` | Buys CYPHR. |
| `swap sell --lightning --amount N --invoice BOLT11` | Sells CYPHR. Use `--quote` first to see the amount for the invoice. `--from` sets the address that locks the coins. |
| `swap progress` | Continues all open swaps. |
| `swap status --contract ID` | Shows one lock. `--network` sets the network. |

Options of `buy`, `sell` and `progress`

| Option | What it does |
|---|---|
| `--quote` | Shows the price and stops. For `buy` and `sell`. |
| `--offer ID` | Takes this offer. Without it, the program takes the best one. For `buy` and `sell`. |
| `--tor-proxy HOST:PORT` | The Tor proxy to reach the bot. The default is `127.0.0.1:9050`. |
| `--once` | Does one step and stops. |
| `--no-auto-shield` | Leaves bought coins on the public swap address. |

### Manual locks

These commands let two people swap without a bot. Read [ATOMIC_SWAPS.md](https://github.com/cyphercoin-project/cyphercoin/blob/main/docs/ATOMIC_SWAPS.md) before you use them.

| Command | What it does |
|---|---|
| `swap new-secret` | Makes a secret, keeps it in the wallet and prints its hash. |
| `swap reveal-secret --hash H` | Prints a secret. Anyone who sees it can claim the coins. |
| `swap lock --to A --amount N --hash H` | Locks CYPHR. `--timeout-blocks N` sets the time limit. `--force` allows a second lock with the same hash. `--from` sets the address. `--hash-alg` takes only `sha256`. `--other-chain` takes only `lightning`. |
| `swap claim --contract ID` | Claims a lock. `--preimage` gives the secret. Without it, the program uses the secret in the wallet. `--force` shows that secret before the lock has 10 confirmations, and this is a risk. |
| `swap refund --contract ID` | Takes your coins back after the time limit. |
