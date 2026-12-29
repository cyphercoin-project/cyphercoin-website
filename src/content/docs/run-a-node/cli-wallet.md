---
title: "CLI reference, wallet"
description: "Every wallet command and its options."
section: "Run a node"
order: 7
---
All commands on this page start with `cyphercoin wallet`. To pay, see [payments and swaps](/docs/run-a-node/cli-payments/).

## Common options

Most wallet commands take the wallet options. Commands that ask a node also take the node options.

| Option | What it does |
|---|---|
| `--wallet PATH` | The wallet file. |
| `--wallet-backend file\|keyring` | Where the wallet is. The default is `file`. |
| `--wallet-id NAME` | The name of the entry in the key store of the system. |
| `--rpc-url URL` | The node to ask. The default is the node on this computer. |
| `--rpc-auth-token-file PATH` | The file with the RPC token. |
| `--rpc-tor-proxy HOST:PORT` | Asks nodes on other computers through this Tor proxy. The node then does not see your IP address. |
| `--submit-url URL` | Gives the finished payment to this node, not to the node of `--rpc-url`. Only for commands that pay. |

### Node check options

The commands that read private payments check the answers of the node. These options change the check.

| Option | What it does |
|---|---|
| `--trust-node` | Does not check the node. Use it only for a node that you run. |
| `--headers-file PATH` | Where the program keeps the checked block headers. Give each wallet its own file. |
| `--resync-headers` | Checks all headers again from the first block. |
| `--rescan-notes` | Reads all private outputs again. Use it after the network started again. |

## Make and restore

| Command | Options | What it does |
|---|---|---|
| `new` | `--network`, `--scan-from HEIGHT` | Makes a wallet and shows its 24 words. It never replaces a wallet that exists. With `--scan-from`, it reads private payments only from that block. |
| `recover` | `--network`, `--mnemonic-file`, `--passphrase-file`, `--made-in YYYY-MM` | Restores a wallet from its 24 words. Without a file, it asks for them. `--made-in` gives the month when you made the wallet, so that it reads fewer blocks. A month that is too late can hide payments, so leave it out if you are not sure. The node must run on this computer. |
| `discover-addresses` | node options | Finds the addresses that a restored wallet used before. |
| `verify-backup` | `--backup-file`, `--mnemonic-file`, `--passphrase-file` | Checks a backup. It does not change the wallet. |
| `show-mnemonic` | | Shows the 24 words. |
| `change-password` | | Changes the password. |

The passphrase is an optional extra word. If you set one, you need it to restore the wallet.

## Look

| Command | Options | What it does |
|---|---|---|
| `info` | | Shows facts about the wallet. |
| `list` | | Lists the public addresses. |
| `balance` | `-a`, `--address`, `--watch` | Shows a public balance. With `--watch --address A` it needs no wallet. |
| `shielded-balance` | node check options | Shows the private balance. Your keys do not leave your computer. |
| `tx-status` | `--tx-id`, `--network` | Shows the status of one transaction. |
| `history` | see below | Lists the payments. |

Options of `history`

| Option | What it does |
|---|---|
| `-a`, `--address ADDRESS` | One address only. |
| `--filter all\|incoming\|outgoing` | The direction. |
| `-l`, `--limit N` | How many to show. The default is 50. |
| `--offset N` | How many to skip. |
| `--oldest-first` | Shows the oldest first. |
| `--cursor HEIGHT` | Continues a long scan from the height that the last answer gave. |
| `--export none\|csv\|json` | The format. |
| `-o`, `--output PATH` | Writes the export to a file. |

## Addresses and requests

| Command | Options | What it does |
|---|---|---|
| `new-address` | `--scheme` | Makes a new public address. Use the default scheme 0. No network allows scheme 1 yet. |
| `label` | `-a`, `--address`, `-l`, `--label` | Names an address. Without `--label`, it removes the name. |
| `shielded-address` | `--index`, `--new` | Shows a private address. Index 0 is the main one. `--new` makes the next private address and shows it. Nobody can see that two private addresses are in one wallet. |
| `viewing-key` | `--index` | Shows a [viewing key](/docs/get-started/viewing-keys/). |
| `request` | see below | Makes a payment link. |

Options of `request`

| Option | What it does |
|---|---|
| `--amount CYPHR` | The amount, such as `12.5`. Without it, the sender decides. |
| `--label TEXT` | Your name for the sender, at most 100 characters. |
| `--private` | Asks for a private payment. |
| `--index N` | Which private address. Use it with `--private`. |
| `--memo TEXT` | A text for the private payment, at most 128 bytes. Use it with `--private`. |
| `--address ADDRESS` | Which public address of the wallet. |

## Payment proofs

| Command | Options | What it does |
|---|---|---|
| `payment-proof` | `--tx-id` | Shows the [proofs](/docs/get-started/payment-proofs/) of a private payment that you made. |
| `verify-payment-proof` | `--proof` or `--proof-file`, `--address`, `--wallet`, `--network`, node check options | Checks a proof. With `--wallet`, it also checks that this wallet can find the coins. |

## Care of the wallet

| Command | Options | What it does |
|---|---|---|
| `merge-private` | `--max-merges`, `--max-fee-per-action`, `--yes`, node check options | Joins private notes in pairs, at most 8 pairs in one run. Each pair pays the fee of a send. Use it when a payment needs more than two notes. |
| `rekey` | `--address`, `--mode signed\|backup`, `--new-scheme`, `--max-fee-per-action`, `--yes` | Gives a public address a new key. With `--mode signed`, the address must have sent a payment before. |
| `recover-private` | `--dry-run`, `--max-claims`, `--max-fee-per-action`, `--yes`, node check options | Moves private notes out of a frozen private pool. It does nothing unless an emergency upgrade opens it. |

With `--mode signed`, your current key signs the re-key. With `--mode backup`, a proof of the backup secret replaces the signature. Use this if the current key is no longer safe.
