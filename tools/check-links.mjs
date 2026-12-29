// Checks the built site: each link, image, script and style that points into
// the site must exist in dist/, and each #anchor must exist on its page.
// Links to other sites are not opened. Run it after the build.
import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist", import.meta.url));
const ORIGIN = "https://cyphercoin.network";

const entries = await readdir(dist, { recursive: true, withFileTypes: true });
const files = new Set(
  entries.filter((e) => e.isFile()).map((e) => "/" + relative(dist, join(e.parentPath, e.name)).split(sep).join("/")),
);

// Addresses that the host forwards.
const redirects = new Set();
if (files.has("/_redirects")) {
  for (const line of (await readFile(join(dist, "_redirects"), "utf8")).split("\n")) {
    if (line.startsWith("/")) redirects.add(line.split(/\s+/)[0]);
  }
}

const decode = (s) => s.replaceAll("&amp;", "&").replaceAll("&#38;", "&");
const pages = new Map();
for (const f of files) {
  if (!f.endsWith(".html")) continue;
  const html = (await readFile(join(dist, f), "utf8")).replace(/<!--[\s\S]*?-->/g, "");
  const ids = new Set([...html.matchAll(/\sid=["']([^"']+)["']/g)].map((m) => decode(m[1])));
  const refs = [...html.matchAll(/\s(?:href|src)=["']([^"']*)["']/g)].map((m) => decode(m[1]));
  pages.set(f, { ids, refs });
}
if (pages.size === 0) {
  console.error("No pages in dist/. Run the build first.");
  process.exit(1);
}

const fileFor = (path) =>
  [path, path + "index.html", path + "/index.html", path + ".html"].find((p) => files.has(p));

const broken = [];
let checked = 0;
for (const [page, { refs }] of pages) {
  const base = ORIGIN + page.replace(/index\.html$/, "");
  for (const ref of refs) {
    if (/^(data|mailto|tel):/i.test(ref)) continue;
    let url;
    try {
      url = new URL(ref, base);
    } catch {
      broken.push([page, ref, "not a valid address"]);
      continue;
    }
    if (url.protocol === "javascript:" || url.protocol === "http:") {
      broken.push([page, ref, "address must use https"]);
      continue;
    }
    if (url.origin !== ORIGIN) continue;
    checked++;
    const path = decodeURIComponent(url.pathname);
    if (redirects.has(path)) continue;
    const target = fileFor(path);
    if (!target) {
      broken.push([page, ref, "no such page or file"]);
      continue;
    }
    const id = decodeURIComponent(url.hash.slice(1));
    if (id && pages.has(target) && !pages.get(target).ids.has(id)) broken.push([page, ref, "no such place on the page"]);
  }
}

for (const [page, ref, why] of broken) console.error(`${page}: ${ref} (${why})`);
console.log(`${pages.size} pages, ${checked} links inside the site, ${broken.length} broken`);
process.exit(broken.length ? 1 : 0);
