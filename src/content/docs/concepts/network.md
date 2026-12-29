---
title: "Network"
description: "How nodes protect your connection and hide the source of a payment."
section: "Concepts"
order: 2
---
## Encrypted connections

Every connection between nodes is encrypted. A person who records the traffic cannot read it. The encryption is made to resist quantum computers.

A normal connection does not prove who is on the other side. An attacker in the middle can read it, but cannot make a false block or payment.

## Tor

Tor hides your IP address. An onion address is also a key, so Tor proves who is on the other side. See [how to use Tor](/docs/run-a-node/tor-and-ports/).

## Dandelion++

Your payment first moves along a random path of nodes. Then it goes to the full network. It is then difficult to find the node that sent it.

## One chain

A node connects only to nodes on the same chain. A testnet node and a mainnet node cannot connect.
