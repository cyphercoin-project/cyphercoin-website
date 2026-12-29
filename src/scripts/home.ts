// Home page motion, own code, no library: numbers count up, and one fixed strand field (./strands) changes form
// from section to section as the page scrolls. All text is in the HTML; the
// field is decoration (aria-hidden). Reduced-motion visitors see still frames.
// Copyright The CypherCoin Developers. MIT OR Apache-2.0.
import { startReel } from "./reel";
import { startField } from "./strands/field";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

// Numbers that count up once, when their block comes into view.
const counted = new WeakSet<Element>();
function count(el: HTMLElement) {
  if (reduced || counted.has(el)) return;
  counted.add(el);
  const end = Number(el.dataset.countTo), suffix = el.dataset.suffix ?? "";
  const final = el.textContent ?? "";
  if (!Number.isFinite(end)) return;
  const t0 = performance.now();
  const tick = (now: number) => {
    const k = clamp((now - t0) / 1600);
    el.textContent = k < 1 ? Math.round(end * ease(k)) + suffix : final;
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const numbers = (root: ParentNode) => Array.from(root.querySelectorAll<HTMLElement>("[data-count-to]"));

const reel = startReel((section) => numbers(section).forEach(count));
if (!reduced && "IntersectionObserver" in window) {
  // Pinned sections are always inside the view; the reel starts those.
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting && !reel?.on()) { io.unobserve(e.target); count(e.target as HTMLElement); }
  }, { threshold: 0.6 });
  numbers(document).forEach((el) => io.observe(el));
}

const fontsReady = (document as Document & { fonts?: FontFaceSet }).fonts?.ready;
Promise.race([fontsReady ?? Promise.resolve(), new Promise((r) => setTimeout(r, 900))]).then(() => startField(reel), () => startField(reel));
