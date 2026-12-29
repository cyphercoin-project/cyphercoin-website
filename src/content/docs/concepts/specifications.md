---
title: "Specifications"
description: "The algorithms, sizes and limits of the network."
section: "Concepts"
order: 4
---
## Cryptography

| Part | Algorithm | Strength |
|---|---|---|
| Signatures | ML-DSA-87 (FIPS 204) | NIST category 5 |
| Encryption of notes and connections | ML-KEM-1024 (FIPS 203) with ChaCha20-Poly1305 | NIST category 5 |
| Private proofs | Plonky3 STARK with Poseidon2-384, no trusted setup | 128 bits against a quantum computer, 192 bits against an ordinary computer |
| Block hash, transaction id and state tree | SHA3-384 | NIST category 4 against collisions, about 2¹²⁸ quantum steps |
| Public address | BLAKE3, full 256-bit hash | About 2¹²⁸ quantum steps to find another key for an address, about 2⁸⁵ to find a collision |
| Second signature algorithm, off on every network | SLH-DSA-SHAKE-256s (FIPS 205) | NIST category 5 |

## Sizes

| Part | Size |
|---|---|
| Public key | 2,592 bytes, sent once for each address |
| Signature | 4,627 bytes |
| Private send with its own proof | About 710 KB |
| Memo | At most 128 bytes |

## Blocks

| Part | Value |
|---|---|
| Proof of work | RandomX |
| Target block time | 30 seconds, about 2,880 blocks each day |
| Difficulty | Changes with every block (LWMA over 60 blocks) |
| Block space | 8 MB, shared by private and public payments |
| Limits in a block | At most 3 MB of public payments |
| Private outputs | At most 384 for each block |
| Account changes | At most 8,000 for each block |
| New account data | At most 350,000 bytes for each block |
| Final payment | 102 confirmations, its own block and 101 more blocks |
| Largest reorg | 100 blocks |
| Mining reward lock | 240 blocks, about two hours |

## Payments

| Part | Value |
|---|---|
| Fee | Actions multiplied by the price of one action. See [Fees](/docs/get-started/fees/). |
| Valid prices | The price of any of the last 4 blocks. Planned for a merged payment, any of the last 8 blocks. |
| Fee split of a merged payment | Planned at 25% to merging computers and 75% to the block miner. Until merging runs, the block miner gets the full fee. |
| Notes in one private payment | At most 2 |
| People in one payment | Public 2 to 250, private 2 to 63 |
| Expiry | 120 blocks by default, at most 240 |
| Swap lock | SHA-256, 120 to 86,400 blocks |

## Supply

| Part | Value |
|---|---|
| Maximum supply | 27,000,000 CYPHR |
| Premine, developer fund, sale | None |
| Block reward | 3.21428571 CYPHR. It rises from near zero in the first 30 days. |
| Halving | Every 4,200,000 blocks, about 4 years |
| Base units | 1 CYPHR is 1,000,000,000 base units |

See [Tokenomics](/tokenomics/) for a chart of the supply.

## Addresses

| Type | Mainnet | Testnet | Devnet |
|---|---|---|---|
| Public address (Bech32m) | `cyph1q` | `tcyph1q` | `dcyph1q` |
| Private address | `zcyph1` | `ztcyph1` | `zdcyph1` |
| Viewing key | `vcyph1` | `vtcyph1` | `vdcyph1` |
| Payment proof | `pcyph1` | `ptcyph1` | `pdcyph1` |

## Network

| Part | Value |
|---|---|
| Peer protocol | Version 15. The oldest accepted is version 12. |
| Relay of payments | Dandelion++ |
| Ports | See [Tor and ports](/docs/run-a-node/tor-and-ports/#ports). |
