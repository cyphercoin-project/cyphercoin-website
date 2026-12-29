---
title: "RPC reference"
description: "How to start the JSON-RPC server, all methods and the errors."
section: "Developers"
order: 1
---
A node has a JSON-RPC 2.0 server over HTTP.

## Start the server

```
cyphercoin node --rpc
```

The server listens on this computer only. Each network has its own [port](/docs/run-a-node/tor-and-ports/#ports).

- For remote access, use an SSH tunnel or Tor.
- On another address, the server starts only with a [token](/docs/run-a-node/configuration/#rpc-token). Clients then send `Authorization: Bearer <token>`.
- HTTP is not encrypted. `--rpc-tls-cert` and `--rpc-tls-key` turn on HTTPS.
- Send a viewing key only to a node that you run.

## Request

Send a `POST` to `/` or `/rpc` with `Content-Type: application/json`. One request is one JSON object. The server does not take a list of requests.

```
curl -s http://127.0.0.1:17332/rpc \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"account_getBalance","params":{"address":"tcyph1q..."}}'
```

The answer has `result` or `error`.

```
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "address": "tcyph1q...",
    "balance": "2500000000",
    "balance_cyph": "2.500000000",
    "immature": "0",
    "spendable": "2500000000",
    "public_key_registered": false
  }
}
```

- An amount is a text with a whole number of base units. 1 CYPHR is 1,000,000,000 base units. `shielded_scanIncoming` and `shielded_verifyPaymentProof` give `value` as a number.
- Hashes, keys and notes are hex text.
- A parameter with a ? is optional.
- Many methods also take a list, such as `["tcyph1q..."]`. Names are safer.

## Transactions

| Method | Parameters | Answer |
|---|---|---|
| `tx_submit` | `tx`, a signed transaction object | `tx_id`, `accepted`, `status`, `broadcasted`, `broadcast_error`, `expiry_height`, `preconfirmation` |
| `tx_getByHash` | `tx_id` | The transaction with `status`, `confirmations` and `finality` |
| `tx_getReceipt` | `tx_id` | `block_height`, `block_hash`, `transaction_index`, `success` and more |
| `mempool_getTransactions` | `limit`? | The waiting transactions. The node must have an RPC token. |

`status` is `preconfirmed` when the node accepts a transaction. This is not final. You can send the same transaction again. The node gives the same answer, and it cannot pay twice.

A transaction has the fee fields `fee`, `max_fee_per_action` and `max_priority_fee_per_action` (the tip). The fee is the number of [actions](/docs/get-started/fees/#actions) multiplied by the price of one action.

`finality` is `pending`, `confirming` or `final`. A payment is `final` at 102 confirmations.

## Blocks

| Method | Parameters | Answer |
|---|---|---|
| `block_number` | none | `block_number` |
| `block_getByNumber` | `block_number`? | Facts about the block. Without a number, the newest block. |
| `block_getByHash` | `hash` | The same facts |
| `block_getLatest` | `count`?, at most 1,000 | A list of blocks. The default is 10. |
| `block_getTransactions` | `block_number`? or `hash`? | The transactions of the block. Give one or both. |

The facts are `number`, `hash`, `previous_hash`, `timestamp`, `transaction_count`, `miner_address`, `difficulty`, `version`, `body_pruned`, `price_per_action`, `new_state_bytes`, `proofs_root`, `size_bytes` and `bundles`. If `body_pruned` is true, this node removed the transactions of the block.

## Accounts

| Method | Parameters | Answer |
|---|---|---|
| `account_getKeyRecordProof` | `address` | The key record of the address, with a proof against the newest block |
| `account_getBalance` | `address` | `balance`, `immature`, `spendable`, `public_key_registered`, `key_generation`, `key_scheme` |
| `account_getHistory`, `address_getHistory` | `address`, `limit`?, `offset`?, `order`?, `cursor`? | `transactions`, `total`, `total_is_exact`, `truncated`, `next_cursor` |
| `address_getStats` | `address`, `cursor`? | `balance`, `tx_count`, first and last block, `truncated`, `next_cursor` |
| `search` | `query` | `result_type` with a transaction, a block or an address |

`limit` is at most 1,000 and `offset` at most 10,000. `order` is `newest` (the default) or `oldest`. If `truncated` is true, call again with `cursor` set to `next_cursor`.

## Chain

| Method | Parameters | Answer |
|---|---|---|
| `chain_getStats` | none | `network`, `chain_id`, `genesis_hash`, `chain_height`, `difficulty`, `total_supply`, `sync`, `fork_halt`, `history_complete_from` and more |
| `chain_getDeployments` | none | The upgrades that miners can signal, and their state |
| `chain_getHeaders` | `from_height`, `max_headers`? | At most 500 block headers |
| `chain_getBodies` | `from_height`, `max_blocks`? (at most 64), `with_position`? | The transactions of the blocks without their proofs, for a wallet that checks them |
| `fee_estimate` | `tx_type`? (`transparent` or `shielded`), `actions`? (the default is 2) | `low`, `medium`, `high`, `lowest_price_per_action`, `tx_actions`, `network_congestion` and more |

`low`, `medium` and `high` each have `price_per_action`, `priority_fee_per_action`, `max_fee_per_action` and `total_fee`. The next block refuses a payment that pays less than `lowest_price_per_action`.

Check `genesis_hash` before you trust a node. It shows which chain answers.

## Private payments

| Method | Parameters | Answer |
|---|---|---|
| `shielded_getOutputs` | `scan_from`?, `max_blocks`?, and for the next page `from_height`, `start_pos` and `prev_hash` | The encrypted notes and nullifiers of at most 1,000 blocks |
| `shielded_loadOutputs` | The same, without `max_blocks` | `page` with blocks that this node removed and loads from other nodes, or `waiting` |
| `shielded_holdNotes` | `wallet` (32 hex characters), `from_height` | `held_from`. The node keeps the blocks from this height for the wallet, if they fit its space. |
| `shielded_getFrontier` | `position` | The edge of the note tree at that size |
| `shielded_getTipProof` | none | The size and root of the note tree, with a proof |
| `shielded_getWitness` | `position` | `anchor`, `path` and `note_count`, to build a spend |
| `shielded_scanIncoming` | `view_key`, `from_height`?, `to_height`? | `notes`, `from_height`, `to_height`, `pruned_below`. At most 1,000 blocks in one call. |
| `shielded_verifyPaymentProof` | `proof`, `address`?, `view_key`? | `tx_id`, `value`, `pays_address`, `sealed_to_view_key`, `block_height`, `confirmations`, `finality` |

Only a program on the same computer as the node can call `shielded_loadOutputs` and `shielded_holdNotes`. The same is the default for `shielded_getWitness`. See `--rpc-witnesses` in the [node options](/docs/run-a-node/cli-node/#rpc-options-of-a-node). If `waiting` is `reading`, call again.

If the answer of `shielded_scanIncoming` has `pruned_below`, this node does not have the notes below that block. Ask an archive node.

`shielded_getWitness` tells the node which note you want to spend. Use your own node.

## Your own node

Only a program on the same computer as the node can call these methods. They take no parameters.

| Method | Answer |
|---|---|
| `node_getStorage` | What the node keeps on its disk, and the size of its data folder |
| `net_getCoverStatus` | The mode of the cover traffic, and how many messages the node sent and got |
| `merge_getStats` | What the merger of this node does and earned. No network merges yet. |
| `merge_stop` | Stops the merger until the node starts again |

## Swaps

| Method | Parameters | Answer |
|---|---|---|
| `swap_listOffers` | `direction`? (`maker_sells_cyph` or `maker_buys_cyph`) | The offers of swap bots |
| `swap_publishOffer` | `offer`, a signed offer in hex | `id`, `published` |
| `swap_getContract` | `contract_id` | `state`, `amount`, `claimant`, `refund_address`, `hash`, `timeout_height` and more |
| `swap_listContracts` | `address`, `cursor`?, `limit`? (at most 100) | `contracts`, `next_cursor` |

`state` is `open`, `timed_out`, `claimed` or `refunded`.

## Other names

These old names also work. `wallet_getBalance`, `wallet_getHistory`, `eth_blockNumber`, `eth_getBlockByNumber` and `estimate_fee`.

## Errors

```
{"jsonrpc":"2.0","id":1,"error":{"code":-32000,"message":"Block not found"}}
```

| Code | Meaning |
|---|---|
| -32700 | The body is not JSON. |
| -32600 | The body is not a valid request, or it is too large for its method. |
| -32601 | The method does not exist. |
| -32602 | A parameter is missing or wrong. |
| -32603 | An internal error, or the node refused the transaction. |
| -32000 | Not found, refused, or busy. If the text says busy, try again. |
| -32001 | The token is missing or wrong. |
| -32002 | This node removed the transactions of the block. Ask an archive node. |
| -32004 | This node does not have such old data. Ask an archive node. |
| -32005 | Only a program on the same computer can call this method, or the node has no connection to others. |
| -32006 | This node runs in small mode and does not have the answer. Ask a full node. |
| -32029 | Too many requests. Wait and try again. |
| -32030 | Your IP address is not allowed. |
| -32031 | The host name is not allowed. See `--rpc-allow-host`. |
| -32032 | The content type is not `application/json`. |

If the node refuses a transaction, the message gives the reason only when the reason is public. Other refusals say only `Transaction rejected`.

## Limits

| Limit | Value |
|---|---|
| Largest request | 16 MiB for `tx_submit`, 64 KiB for other methods |
| Searches and scans | 10 per second for each client, 4 at one time on the node |
| `mempool_getTransactions` | 1 per second for each client |
| All methods on a public address | 25 per second for each client. `--rpc-max-rps` changes it. |
