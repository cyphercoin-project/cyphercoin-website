---
title: "Run the node as a service"
description: "Start the node with the computer on Linux."
section: "Run a node"
order: 5
---
These steps are for Linux with systemd.

## What you need

- The `cyphercoin` program in `/usr/local/bin`. See [Run a node on the command line](/docs/run-a-node/command-line/).
- A user for the service. The example uses `cyphercoin`. This user must own the data folder `/var/lib/cyphercoin`.

## Steps

1. Save this file as `/etc/systemd/system/cyphercoin.service`. Use your own user and paths.

```
[Unit]
Description=CypherCoin node
After=network-online.target
Wants=network-online.target

[Service]
User=cyphercoin
ExecStart=/usr/local/bin/cyphercoin node --network testnet --rpc --data-dir /var/lib/cyphercoin
Restart=on-failure
LimitNOFILE=8192

[Install]
WantedBy=multi-user.target
```

2. Start the service. It then also starts with the computer.

```
sudo systemctl daemon-reload
sudo systemctl enable --now cyphercoin
```

3. Read the log. New blocks show that the node works.

```
journalctl -u cyphercoin -f
```

If the node stops on a deep fork, see [Troubleshooting](/docs/run-a-node/troubleshooting/).
