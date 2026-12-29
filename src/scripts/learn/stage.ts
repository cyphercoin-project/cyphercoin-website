// Shared motion of the Learn pages, own code, no library. An act is a section
// with a drawing. The drawing plays one time when it comes into the view, from
// 0 to 1 in a few seconds, and then stays as a complete picture. When a visitor
// goes past it, it is complete at once. No text waits for the drawing.
// Reduced-motion visitors get the complete picture from the start.
// Copyright The CypherCoin Developers. MIT OR Apache-2.0.
import { startField } from "../strands/field";

export const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
/** A phone or other touch screen: fewer lines and 30 frames a second. */
export const phone = matchMedia("(max-width: 700px), (pointer: coarse)").matches;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** Soft step from 0 at a to 1 at b. */
export const step = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** A fixed random number from 0 to 1 for each n. */
export const rnd = (n: number) => { const s = Math.sin(n * 12.9898 + 4.1414) * 43758.5453; return s - Math.floor(s); };
export const TAU = Math.PI * 2;
export const GREEN = "0,255,136", PALE = "200,255,226", AMBER = "216,162,58";

export interface Board {
  ctx: CanvasRenderingContext2D;
  /** Size in CSS px. */
  w: number;
  h: number;
  /** The free place for the drawing (data-zone): centre and half of the shorter side. */
  x: number;
  y: number;
  r: number;
  /** Width and height of that place. */
  zw: number;
  zh: number;
}

/**
 * Runs one act. draw gets the progress, the time in seconds and the board.
 * Without a canvas in the section the board is null. seconds is how long the
 * drawing plays. With moves the picture has a quiet movement also after that.
 */
export function act(el: HTMLElement, draw: (p: number, t: number, b: Board | null) => void, seconds: number, moves = false) {
  const canvas = el.querySelector<HTMLCanvasElement>("canvas[data-board]");
  const zone = el.querySelector<HTMLElement>("[data-zone]");
  const again = el.querySelector<HTMLButtonElement>("[data-again]");
  const ctx = canvas?.getContext("2d") ?? null;
  const board: Board | null = ctx ? { ctx, w: 0, h: 0, x: 0, y: 0, r: 0, zw: 0, zh: 0 } : null;
  const plays = !still && "IntersectionObserver" in window;
  let most = phone ? 1.5 : 2;
  let raf = 0, before = 0, drawn = 0, time = 0, pos = plays ? 0 : 1, begun = false, seen = false, slow = 0;

  function size() {
    if (!canvas || !board) return;
    const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(most, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
    }
    board.ctx.setTransform(d, 0, 0, d, 0, 0);
    const c = canvas.getBoundingClientRect(), z = (zone ?? canvas).getBoundingClientRect();
    board.w = w; board.h = h; board.zw = z.width; board.zh = z.height;
    board.x = z.left - c.left + z.width / 2; board.y = z.top - c.top + z.height / 2;
    board.r = Math.min(z.width, z.height) / 2;
  }

  function paint() {
    if (board) { board.ctx.globalCompositeOperation = "source-over"; board.ctx.clearRect(0, 0, board.w, board.h); }
    draw(pos, time, board);
    if (again && plays && pos === 1) again.hidden = false;
  }

  function frame(now: number) {
    raf = 0;
    if (!seen || document.hidden) { before = 0; return; }
    const dt = before ? now - before : 16;
    before = now;
    // A weak computer draws fewer pixels.
    slow = Math.max(0, slow + (dt > 30 ? 1 : -0.2));
    if (slow > 24 && most > 0.8) { most *= 0.75; slow = 0; size(); }
    if (!begun) {
      const r = (zone ?? canvas ?? el).getBoundingClientRect();
      begun = r.top + r.height * 0.4 < innerHeight && r.bottom > 0;
    }
    time += Math.min(dt, 64) / 1000;
    if (begun) pos = Math.min(1, pos + Math.min(dt, 64) / 1000 / seconds);
    // A phone paints every second frame; the last frame of a drawing always.
    if (!phone || now - drawn >= 29 || (!moves && pos === 1)) { drawn = now; paint(); }
    if (moves || (begun && pos < 1)) raf = requestAnimationFrame(frame); else before = 0;
  }
  const wake = () => { if (!raf && seen && plays && (moves || pos < 1)) raf = requestAnimationFrame(frame); };

  const fresh = () => { size(); paint(); wake(); };
  if ("ResizeObserver" in window) new ResizeObserver(fresh).observe(canvas ?? el); else addEventListener("resize", fresh);
  if (plays) {
    new IntersectionObserver((e) => {
      seen = e[e.length - 1].isIntersecting;
      el.toggleAttribute("data-run", seen);
      if (!seen && begun && pos < 1) { pos = 1; paint(); }
      wake();
    }, { rootMargin: "80px" }).observe(el);
    addEventListener("scroll", wake, { passive: true });
    document.addEventListener("visibilitychange", wake);
    again?.addEventListener("click", () => { pos = 0; begun = true; before = 0; paint(); wake(); });
  }
  fresh();
}

// Sets an attribute on the strand canvas while a marked element fills half of
// the view. The style sheet then makes the field brighter or darker.
function watchLight(canvas: HTMLCanvasElement | null, marked: string, attribute: string) {
  if (!canvas || !("IntersectionObserver" in window)) return;
  const open = new Set<Element>();
  // A tall element fills the view long before half of itself is in it.
  const full = (e: IntersectionObserverEntry) => e.isIntersecting && (e.intersectionRatio >= 0.5 || e.intersectionRect.height >= innerHeight * 0.5);
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (full(e)) open.add(e.target); else open.delete(e.target);
    canvas.toggleAttribute(attribute, open.size > 0);
  }, { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5] });
  document.querySelectorAll(marked).forEach((el) => io.observe(el));
}

/** The moving strands behind the page. */
export function startPage() {
  const canvas = document.querySelector<HTMLCanvasElement>("canvas[data-strands]");
  watchLight(canvas, "[data-bright]", "data-open");
  watchLight(canvas, "[data-act], [data-quiet]", "data-dim");
  startField();
}
