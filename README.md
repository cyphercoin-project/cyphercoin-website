# CypherCoin website

The source of [cyphercoin.network](https://cyphercoin.network). It is a static
site made with Astro. It has no server code, no trackers and no cookies.

The testnet has not started, and the code of the node and the wallet is not
public yet. Read the
[whitepaper](https://github.com/cyphercoin-project/cyphercoin-whitepaper/blob/main/WHITEPAPER.pdf)
to learn how CypherCoin works.

## Develop

You need Node 22 or newer and pnpm.

```sh
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # static output in dist/
pnpm check      # finds broken links in dist/
```

## How a change goes online

1. Work on the `dev` branch, or on a fork.
2. Run `pnpm build` and `pnpm check`.
3. Open a pull request to `main`. GitHub runs the same two steps.
4. The maintainer reads the change and merges it.
5. The host builds `main` and puts it online.

## Contribute

- **You found a mistake?** Open an issue and give the address of the page.
- **You want to change the text?** Use short sentences and simple words. Each
  claim about the network must match the code.

Do not report a security problem in a public issue.

## Onion mirror

`ONION_BUILD=1 pnpm build` builds for a plain http onion mirror. The build
leaves out `upgrade-insecure-requests` in the page and the HSTS line in
`dist/_headers`. The file `_headers` works only on Cloudflare Pages and
Netlify. A mirror on its own web server must send the same headers from
`dist/_headers` in its server settings, without HSTS. Test the mirror in Tor
Browser before the `Onion-Location` header is turned on.

## License

The site is released under the [MIT license](LICENSE-MIT) or the
[Apache License 2.0](LICENSE-APACHE), as you prefer. The fonts have their own
licenses in `public/fonts/`. When you contribute, you agree that your change
has the same licenses.
