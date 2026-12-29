// Site shell motion, own code, no library: glass header after a short scroll,
// menus that close on Escape or an outside click, and section reveals
// (data-in). CSS shows everything without JavaScript.
// Copyright The CypherCoin Developers. MIT OR Apache-2.0.

const header = document.querySelector<HTMLElement>(".site-header");
if (header) {
  let queued = false;
  const update = () => {
    queued = false;
    header.toggleAttribute("data-scrolled", scrollY > 24);
  };
  addEventListener("scroll", () => {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}

const menus = Array.from(document.querySelectorAll<HTMLDetailsElement>("details[data-menu]"));
document.addEventListener("click", (e) => {
  for (const d of menus) if (d.open && !d.contains(e.target as Node)) d.open = false;
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  for (const d of menus) {
    if (!d.open) continue;
    d.open = false;
    d.querySelector("summary")?.focus();
  }
});
for (const d of menus) {
  d.addEventListener("click", (e) => {
    if ((e.target as Element).closest("a")) d.open = false;
  });
}

const parts = Array.from(document.querySelectorAll<HTMLElement>("[data-part]"));
const reveal = (el: HTMLElement) => { el.dataset.in = ""; };
if (!("IntersectionObserver" in window)) parts.forEach(reveal);
else {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      reveal(e.target as HTMLElement);
      io.unobserve(e.target);
    }
  }, { rootMargin: "0px 0px -18% 0px" });
  parts.forEach((p) => io.observe(p));
  setTimeout(() => {
    for (const p of parts) if (p.getBoundingClientRect().top < innerHeight) reveal(p);
  }, 1500);
}
