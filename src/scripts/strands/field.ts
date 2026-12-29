// Main-thread side of the strand field: measures the sections, turns the
// scroll position into "formation A, formation B, blend", and drives the
// right-edge section ticks. Rendering runs in a worker when the browser
// can hand a canvas to one, else here. Without WebGL2 the page stays plain.
// Copyright The CypherCoin Developers. MIT OR Apache-2.0.
import type { Reel } from "../reel";
import { createField, type FieldOptions, type FieldState } from "./render";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/** Starts the field after the first paint, so it never delays the text. */
export function startField(reel: Reel | null = null) {
  requestAnimationFrame(() => setTimeout(() => {
    if (typeof requestIdleCallback === "function") requestIdleCallback(() => runField(reel), { timeout: 500 });
    else runField(reel);
  }));
}

type Sink = { size(w: number, h: number, d: number): void; state(s: FieldState): void; point(x: number, y: number, on: boolean): void; run(on: boolean): void; end(): void };

/** Draws on the canvas, in a worker when the browser can. Null without WebGL2. */
function makeSink(canvas: HTMLCanvasElement, opts: FieldOptions, w: number, h: number, d: number, fail: () => void): Sink | null {
  if ("transferControlToOffscreen" in canvas && typeof Worker === "function" && typeof OffscreenCanvas === "function") {
    try {
      const off = canvas.transferControlToOffscreen();
      const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
      const stop = () => { worker.terminate(); fail(); };
      worker.onmessage = (e) => { if (e.data?.t === "ready" && e.data.ok !== true) stop(); };
      worker.onerror = stop;
      worker.postMessage({ t: "init", canvas: off, ...opts, w, h, dpr: d }, [off]);
      return {
        size: (w, h, d) => worker.postMessage({ t: "size", w, h, dpr: d }),
        state: (s) => worker.postMessage({ t: "state", s }),
        point: (x, y, on) => worker.postMessage({ t: "point", x, y, on }),
        run: (on) => worker.postMessage({ t: "run", on }),
        end: () => worker.terminate(),
      };
    } catch { /* draw on the main thread */ }
  }
  const f = createField(canvas, opts);
  if (!f.ok) { fail(); return null; }
  f.resize(w, h, d);
  return {
    size: (w, h, d) => f.resize(w, h, d),
    state: (s) => f.set(s),
    point: (x, y, on) => f.point(x, y, on),
    run: (on) => f.run(on),
    end: () => { f.run(false); canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}

/**
 * One canvas inside each figure, so that the drawing scrolls with the page
 * without any script. A canvas exists only while its figure is near the view,
 * and draws only while it is in the view.
 */
function runInFigures(fixed: HTMLCanvasElement, scenes: HTMLElement[], opts: FieldOptions, dpr: () => number) {
  fixed.classList.add("off");
  interface Figure { host: HTMLElement; scene: HTMLElement; id: number; canvas: HTMLCanvasElement | null; sink: Sink | null; seen: boolean }
  const figures = new Map<Element, Figure>();
  for (const scene of scenes) {
    // A full screen scene is faint background and belongs to no figure. It is
    // left out here, because it could only follow the scroll late.
    if ("full" in scene.dataset) continue;
    const id = Number(scene.dataset.scene) || 0;
    const host = id === 0 ? scene : scene.querySelector<HTMLElement>("[data-stage]") ?? scene;
    host.classList.add("strand-host");
    figures.set(host, { host, scene, id, canvas: null, sink: null, seen: false });
  }

  const run = (f: Figure) => f.sink?.run(f.seen && !document.hidden);
  const drop = (f: Figure) => { f.sink?.end(); f.canvas?.remove(); f.sink = null; f.canvas = null; };
  // Places are relative to the canvas, so scrolling never changes them.
  const fit = (f: Figure) => {
    const { canvas, host, scene, id, sink } = f;
    if (!canvas || !sink) return;
    const c = canvas.getBoundingClientRect(), r = host.getBoundingClientRect();
    if (c.width < 1 || c.height < 1) return;
    const rect = [r.left - c.left + r.width / 2, r.top - c.top + r.height / 2, r.width, r.height];
    // Only the first drawing has text on it, so only it needs a calm zone.
    const text = id === 0 ? scene.querySelector("[data-calm]")?.getBoundingClientRect() : undefined;
    const zone = text ? [text.left - c.left - 36, text.top - c.top - 36, text.right - c.left + 36, text.bottom - c.top + 36] : [0, 0, 0, 0];
    sink.size(c.width, c.height, dpr());
    sink.state({ fa: id, fb: id, mix: 0, ra: rect, rb: rect, calm: [...zone, 0, 0, 0, 0, text ? 1 : 0, 0] });
  };

  let failed = false;
  const resized = new ResizeObserver((entries) => {
    for (const e of entries) { const f = figures.get(e.target); if (f) fit(f); }
  });
  const near = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const f = figures.get(e.target);
      if (!f) continue;
      if (!e.isIntersecting) { drop(f); continue; }
      if (f.canvas || failed) continue;
      const canvas = document.createElement("canvas");
      canvas.className = f.id === 0 ? "strand-fig whole" : "strand-fig";
      canvas.setAttribute("aria-hidden", "true");
      f.host.prepend(canvas);
      f.canvas = canvas;
      f.sink = makeSink(canvas, opts, canvas.clientWidth, canvas.clientHeight, dpr(), fail);
      fit(f);
      run(f);
    }
  }, { rootMargin: "50% 0px" });
  const view = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const f = figures.get(e.target);
      if (f) { f.seen = e.isIntersecting; run(f); }
    }
  });
  // Without WebGL2 the page stays plain, and the logo image takes its place.
  function fail() {
    failed = true;
    fixed.classList.remove("off");
    fixed.hidden = true;
    near.disconnect(); view.disconnect(); resized.disconnect();
    figures.forEach(drop);
  }
  for (const host of figures.keys()) { view.observe(host); near.observe(host); resized.observe(host); }
  document.addEventListener("visibilitychange", () => figures.forEach(run));

  // The side ticks and the footer still follow the page.
  const ticks = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-tick]"));
  const middle = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const now = scenes.indexOf(e.target as HTMLElement);
      ticks.forEach((t, k) => { if (k === now) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current"); });
    }
  }, { rootMargin: "-50% 0px -50% 0px" });
  scenes.forEach((s) => middle.observe(s));
  const foot = document.querySelector(".site-footer");
  if (foot) new IntersectionObserver((e) => document.documentElement.toggleAttribute("data-foot", e[e.length - 1].isIntersecting), { rootMargin: "0px 0px -25% 0px" }).observe(foot);
}

function runField(reel: Reel | null) {
  const canvas = document.querySelector<HTMLCanvasElement>("canvas[data-strands]");
  const scenes = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
  const ticks = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-tick]"));
  if (!canvas || scenes.length === 0) return;

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phone = matchMedia("(max-width: 700px), (pointer: coarse)").matches;
  const nav = navigator as Navigator & { deviceMemory?: number };
  let count = phone ? 500 : 2400;
  if ((nav.hardwareConcurrency ?? 8) <= 4) count *= 0.65;
  if ((nav.deviceMemory ?? 8) <= 4) count *= 0.75;
  // A page can ask for a part of the strands, for a calmer field. Each strand
  // then gets more pieces, so wide curves stay smooth at the same cost.
  const share = clamp(Number(canvas.dataset.share ?? 1) || 1, 0.5, 1);
  count *= share;
  const segs = Math.round((phone ? 24 : 44) / share);
  // A phone draws the idle motion at 30 frames a second.
  const gap = phone ? 1000 / 30 : 0;
  // Lines are one canvas pixel wide, so a phone needs no more than this to look sharp.
  const dpr = () => Math.min(phone ? 1.25 : 2, devicePixelRatio || 1);

  // The canvas box: on touch screens it does not change when the browser bar moves.
  const high = () => canvas.clientHeight || innerHeight;

  const opts = { count, segs, still, gap };
  // On a touch screen the page scrolls before a script can follow it, so a
  // drawing that belongs to a figure must be part of that figure.
  const touch = matchMedia("(pointer: coarse)").matches;
  const figured = scenes.some((s) => !!s.querySelector("[data-stage]"));
  if (figured && touch && "IntersectionObserver" in window && "ResizeObserver" in window) {
    runInFigures(canvas, scenes, opts, dpr);
    return;
  }

  const fail = () => { canvas.hidden = true; sink = null; };
  let sink: Sink | null = null;
  sink = makeSink(canvas, opts, innerWidth, high(), dpr(), fail);
  if (!sink) return;

  const box = (el: Element | null, pad: number) => {
    if (!el) return [0, 0, 0, 0];
    const r = el.getBoundingClientRect();
    return [r.left - pad, r.top - pad, r.right + pad, r.bottom + pad];
  };
  let lastKey = "", active = -1, logo = false;
  const foot = document.querySelector(".site-footer");

  function measure() {
    if (!sink) return;
    const vw = innerWidth, vh = innerHeight, mid = vh * 0.5, wide = vw > 900;
    const pinned = !!reel?.on();
    const centres = scenes.map((s) => { const r = s.getBoundingClientRect(); return r.top + r.height / 2; });
    let i = 0;
    if (pinned) i = clamp(Math.floor(reel!.pos()), 0, scenes.length - 1);
    else while (i < scenes.length - 1 && centres[i + 1] <= mid) i++;
    const j = Math.min(i + 1, scenes.length - 1);
    // Hold each formation while its section is centred, then morph.
    let mix = j === i ? 0 : smooth(0.22, 0.78, pinned ? reel!.pos() - i : (mid - centres[i]) / (centres[j] - centres[i]));
    if (still) mix = Math.round(mix);
    const rect = (k: number) => {
      const s = scenes[k];
      const id = Number(s.dataset.scene);
      // On touch a place that follows the scroll would trail the page.
      if (touch || id === 0 || "full" in s.dataset) return [vw / 2, high() / 2, vw, high()];
      const st = s.querySelector("[data-stage]") ?? s;
      const r = st.getBoundingClientRect();
      let cy = r.top + r.height / 2;
      // Wide screens keep the formation near the middle of the view; the
      // stage column never holds text, so it cannot cover the copy.
      if (wide && id !== 6) cy = clamp(cy, vh * 0.38, vh * 0.62);
      return [r.left + r.width / 2, cy, r.width, r.height];
    };
    const calm = [...box(scenes[i].querySelector("[data-calm]"), 36), ...box(scenes[j].querySelector("[data-calm]"), 36),
      // Pinned sections share the view, so each calm zone fades with its text.
      // The logo scene has no strands behind its text, so it needs none.
      ...[i, j].map((k, n) => (scenes[k].dataset.scene === "6" ? 0 : !pinned ? 1 : n === 0 ? 1 - mix : j === i ? 0 : mix))];
    const s: FieldState = { fa: Number(scenes[i].dataset.scene) || 0, fb: Number(scenes[j].dataset.scene) || 0, mix, ra: rect(i), rb: rect(j), calm };
    logo = s.fa === 6 || (s.fb === 6 && s.mix > 0);
    const key = JSON.stringify(s);
    if (key !== lastKey) { lastKey = key; sink.state(s); }
    const now = mix < 0.5 ? i : j;
    if (now !== active) {
      active = now;
      ticks.forEach((t, k) => { if (k === now) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current"); });
    }
    // The ticks step aside when the footer comes up.
    document.documentElement.toggleAttribute("data-foot", !!foot && foot.getBoundingClientRect().top < vh * 0.75);
  }

  // The logo at the end follows a mouse; touch and still mode leave it alone.
  if (!still) {
    let px = 0, py = 0, sent = false, wait = false;
    const send = () => { wait = false; if (logo) { sent = true; sink?.point(px, py, true); } else if (sent) { sent = false; sink?.point(0, 0, false); } };
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      px = e.clientX; py = e.clientY;
      if (!wait) { wait = true; requestAnimationFrame(send); }
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { if (sent) { sent = false; sink?.point(0, 0, false); } });
  }

  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; measure(); }); } };
  // Pinned sections report every scroll step through the reel, so measure once.
  addEventListener("scroll", () => { if (!reel?.on()) queue(); }, { passive: true });
  reel?.onMove(() => measure());
  let sizeT = 0, size = [innerWidth, high(), dpr()].join();
  addEventListener("resize", () => {
    clearTimeout(sizeT);
    sizeT = window.setTimeout(() => {
      // A new size clears the canvas, so send only a real change.
      const now = [innerWidth, high(), dpr()].join();
      if (now !== size) { size = now; sink?.size(innerWidth, high(), dpr()); }
      measure();
    }, 120);
    queue();
  });
  // Layout can change after load (fonts, images); re-measure now and then.
  setInterval(queue, 700);
  document.addEventListener("visibilitychange", () => sink?.run(!document.hidden));
  measure();
  sink?.run(!document.hidden);
}
