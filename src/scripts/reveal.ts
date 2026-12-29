// Scroll reveals: elements marked data-reveal fade/slide/draw in once when they
// enter the viewport. Own code, one IntersectionObserver, no library. The
// html.js class (set by /js-flag.js) hides them only when scripting works, and
// reduced-motion visitors see everything at once.
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Inner pages: every section reveals without per-page markup.
for (const el of document.querySelectorAll<HTMLElement>("main section:not([data-reveal]):not(.story):not([data-part])")) {
  // The first screen is on view at once, so it gets no fade.
  if (el.getBoundingClientRect().top >= innerHeight) el.dataset.reveal = "up";
}

const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));

function countUp(el: HTMLElement) {
  const end = Number(el.dataset.count);
  if (!Number.isFinite(end) || reduced) return;
  const started = performance.now();
  const text = el.textContent ?? "";
  const tick = (now: number) => {
    const t = Math.min(1, (now - started) / 1200);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = t < 1 ? String(Math.round(end * eased)) : text;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function show(el: HTMLElement) {
  el.classList.add("in");
  for (const c of el.querySelectorAll<HTMLElement>("[data-count]")) countUp(c);
  if (el.dataset.count) countUp(el);
}

if (reduced || !("IntersectionObserver" in window)) {
  for (const el of targets) el.classList.add("in");
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // A section much taller than the view never shows 18% of itself.
        if (!entry.isIntersecting || (entry.intersectionRatio < 0.18 && entry.intersectionRect.height < innerHeight * 0.25)) continue;
        show(entry.target as HTMLElement);
        io.unobserve(entry.target);
      }
    },
    { threshold: [0, 0.03, 0.06, 0.09, 0.12, 0.15, 0.18], rootMargin: "0px 0px -8% 0px" },
  );
  for (const el of targets) io.observe(el);
  // Renderers that never report intersections must still show the page.
  setTimeout(() => {
    for (const el of targets) if (!el.classList.contains("in") && el.getBoundingClientRect().top < innerHeight) show(el);
  }, 1500);
}
