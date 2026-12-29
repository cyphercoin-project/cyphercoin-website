// Docs search, own code, no library: one same-origin JSON file of titles and
// headings, filtered in the page. Nothing is sent anywhere. Results are built
// with textContent and only links under /docs/ are used.
// Copyright The CypherCoin Developers. MIT OR Apache-2.0.

type Item = { t: string; s: string; u: string; h: { t: string; a: string }[] };

const menu = document.querySelector<HTMLDetailsElement>("[data-docs-menu]");
if (menu && matchMedia("(max-width: 900px)").matches) menu.open = false;
if (menu) menu.dataset.ready = "";

const box = document.querySelector<HTMLElement>("[data-docs-search]");
const list = document.querySelector<HTMLUListElement>("[data-docs-results]");
const input = box?.querySelector<HTMLInputElement>("input");
if (box && list && input) {
  box.hidden = false;
  let index: Item[] | null = null;
  const safe = (u: string) => u.startsWith("/docs/") && !u.includes("//") && !u.includes(":");
  const load = async () => {
    if (index) return index;
    try {
      const r = await fetch("/docs/search.json", { credentials: "omit", referrerPolicy: "no-referrer" });
      const data: unknown = await r.json();
      index = Array.isArray(data) ? (data as Item[]).filter((d) => typeof d.u === "string" && safe(d.u)) : [];
    } catch {
      index = [];
    }
    return index;
  };
  const row = (href: string, title: string, sub: string) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = href;
    const b = document.createElement("strong");
    b.textContent = title;
    const s = document.createElement("span");
    s.textContent = sub;
    a.append(b, s);
    li.append(a);
    return li;
  };
  const run = async () => {
    const q = input.value.trim().toLowerCase();
    list.replaceChildren();
    if (q.length < 2) { list.hidden = true; return; }
    const words = q.split(/\s+/);
    const hits: { score: number; el: HTMLLIElement }[] = [];
    for (const d of await load()) {
      const title = d.t.toLowerCase();
      if (words.every((w) => title.includes(w))) hits.push({ score: 0, el: row(d.u, d.t, d.s) });
      for (const h of d.h ?? []) {
        const ht = h.t.toLowerCase();
        if (words.every((w) => ht.includes(w) || title.includes(w)) && /^[\w-]+$/.test(h.a))
          hits.push({ score: 1, el: row(d.u + "#" + h.a, h.t, d.t) });
      }
    }
    hits.sort((a, b) => a.score - b.score);
    for (const h of hits.slice(0, 12)) list.append(h.el);
    if (hits.length === 0) {
      const li = document.createElement("li");
      li.className = "none";
      li.textContent = "No match.";
      list.append(li);
    }
    list.hidden = false;
  };
  input.addEventListener("input", () => void run());
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { input.value = ""; void run(); }
  });
}
