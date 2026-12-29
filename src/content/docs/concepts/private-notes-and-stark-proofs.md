---
title: "Private notes and STARK proofs"
description: "How a private payment hides the sender, the receiver and the amount."
section: "Concepts"
order: 1
---
## Notes

A private coin is a note. A note is an encrypted record of an amount, and only its owner can open it. The chain keeps a commitment to the note. The commitment does not show the owner or the amount.

## Spend a note

Your wallet makes a zero-knowledge STARK proof. The proof shows three facts.

- The sender owns the notes.
- The amounts are correct.
- No note is spent twice.

Nodes check the proof. They do not learn the sender, the receiver or the amount. The fee is public, because miners must collect it.

## Why STARK proofs

STARK proofs need no trusted setup. A trusted setup makes a secret, and a person who keeps that secret can make false coins. STARK proofs are made to resist quantum computers.

## More

- [CypherFold](/docs/mining/cypherfold/) will merge many proofs into one. It does not run yet. We plan to start it with the testnet.
- [Specifications](/docs/concepts/specifications/) lists the algorithms and their strength.
- [STARK_DESIGN.md](https://github.com/cyphercoin-project/cyphercoin/blob/main/docs/STARK_DESIGN.md) describes the proof system in detail.
