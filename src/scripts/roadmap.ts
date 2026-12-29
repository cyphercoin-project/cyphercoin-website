// Roadmap motion, own code, no library: the bright line grows with the scroll
// position down to the last step in work, and the strand field of the home page
// changes form from part to part. The steps come in through data-part (film.ts).
// All text is in the HTML. Reduced-motion visitors see one still picture.
// Copyright The CypherCoin Developers. MIT OR Apache-2.0.
import { startField } from "./strands/field";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** Time constant of the line, in milliseconds. */
const EASE_MS = 130;
/** The line grows to this part of the view height. */
const REACH = 0.62;

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = document.querySelector<HTMLCanvasElement>("canvas[data-strands]");

if (reduced) {
  // One picture for the whole page: only the first scene stays.
  document.querySelectorAll<HTMLElement>("[data-scene]").forEach((el, i) => { if (i > 0) el.removeAttribute("data-scene"); });
} else {
  const fills = Array.from(document.querySelectorAll<HTMLElement>("[data-fill]"));
  const drawn: string[] = [];
  let pos = scrollY, raf = 0, before = 0;

  const paint = () => {
    // Read all places first, then write.
    const tip = innerHeight * REACH + pos - scrollY;
    const parts = fills.map((f) => {
      const step = f.parentElement as HTMLElement, top = step.getBoundingClientRect().top;
      const dot = step.querySelector<HTMLElement>(".dot");
      return { step, k: clamp((tip - top) / Math.max(1, f.offsetHeight)).toFixed(4), on: tip >= top + (dot?.offsetTop ?? 0) };
    });
    parts.forEach(({ step, k, on }, i) => {
      if (drawn[i] !== k) { drawn[i] = k; fills[i].style.setProperty("--k", k); }
      step.toggleAttribute("data-on", on);
    });
  };
  const move = (t: number) => {
    raf = 0;
    const dt = before ? Math.min(64, t - before) : 16, gap = scrollY - pos;
    before = t;
    pos = Math.abs(gap) < 0.5 ? scrollY : pos + gap * (1 - Math.exp(-dt / EASE_MS));
    paint();
    if (pos !== scrollY) raf = requestAnimationFrame(move);
    else before = 0;
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(move); };
  addEventListener("scroll", wake, { passive: true });
  addEventListener("resize", wake);
  // Late fonts can change the text height.
  (document as Document & { fonts?: FontFaceSet }).fonts?.ready.then(wake);
  paint();
}

// The field is brighter where the page has much empty space.
if (canvas && "IntersectionObserver" in window) {
  const open = new Set<Element>();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) open.add(e.target); else open.delete(e.target);
    canvas.toggleAttribute("data-open", open.size > 0);
  }, { threshold: 0.5 });
  document.querySelectorAll("[data-bright]").forEach((el) => io.observe(el));
}

startField();
