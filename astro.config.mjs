// @ts-check
import { defineConfig } from "astro/config";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { EXPLORER_ORIGIN } from "./src/lib/explorer.js";

// ONION_BUILD=1 makes the build for a plain http onion mirror. It leaves out
// upgrade-insecure-requests and the HSTS line, in the page and in _headers.
// The mirror server must send the same headers itself (see README).
const onion = process.env.ONION_BUILD === "1";
const onionHeaders = {
  name: "onion-headers",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      if (!onion) return;
      const path = fileURLToPath(new URL("_headers", dir));
      const text = await readFile(path, "utf8");
      const out = text
        .replace("; upgrade-insecure-requests", "")
        .split("\n")
        .filter((l) => !l.trim().startsWith("Strict-Transport-Security"))
        .join("\n");
      await writeFile(path, out);
    },
  },
};

// Adds the address of CypherScan to connect-src in dist/_headers. The same
// constant gives the CSP meta tag in Base.astro.
const explorerHeaders = {
  name: "explorer-headers",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      if (!EXPLORER_ORIGIN) return;
      const path = fileURLToPath(new URL("_headers", dir));
      const text = await readFile(path, "utf8");
      const anchor = "connect-src 'self' https://api.github.com";
      if (!text.includes(anchor)) throw new Error("connect-src not found in _headers");
      await writeFile(path, text.replace(anchor, () => `${anchor} ${EXPLORER_ORIGIN}`));
    },
  },
};

// Static export, no server needed — deploys to Cloudflare Pages / Netlify /
// GitHub Pages as plain files.
export default defineConfig({
  site: "https://cyphercoin.network",
  output: "static",
  integrations: [onionHeaders, explorerHeaders],
  // Code blocks stay plain: the highlighter writes inline styles, which the
  // strict style-src would block.
  markdown: { syntaxHighlight: false },
  build: {
    // Keep stylesheets external so the CSP in public/_headers can stay
    // strict (no 'unsafe-inline' for styles).
    inlineStylesheets: "never",
  },
  vite: {
    build: {
      // Astro inlines bundled <script>s smaller than this limit, which
      // would violate the strict CSP (script-src 'self', no inline).
      // 0 = always emit external .js files.
      assetsInlineLimit: 0,
    },
  },
});
