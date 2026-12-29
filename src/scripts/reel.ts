// Pinned home page scenes, own code, no library. On a wide screen the sections
// share one pinned view: the page scrolls, the view stays, and each section
// fades and drifts into the next. The scroll position is eased, so a mouse
// wheel moves as evenly as a trackpad. Small screens, touch screens, reduced motion and text
// that does not fit keep the normal page, which also works without JavaScript.
// Copyright The CypherCoin Developers. MIT OR Apache-2.0.

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/** Time constant of the scroll easing, in milliseconds. */
const EASE_MS = 110;
/** How far a section drifts between hidden and centred, in CSS px. */
const DRIFT = 80;

export interface Reel {
  /** True while the sections are pinned. */
  on(): boolean;
  /** Eased position: 0 is the first section, 1 the second, and so on. */
  pos(): number;
  /** Called after every change of the position or the mode. */
  onMove(cb: () => void): void;
}

export function startReel(onLive: (section: HTMLElement) => void): Reel | null {
  const reel = document.querySelector<HTMLElement>("[data-reel]");
  const parts = reel ? Array.from(reel.querySelectorAll<HTMLElement>("[data-scene]")) : [];
  if (!reel || parts.length < 2) return null;
  const root = document.documentElement;
  const roomy = matchMedia("(min-width: 901px) and (min-height: 600px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const inner = parts.map((p) => p.querySelector<HTMLElement>("[data-calm]"));
  const last = parts.length - 1;
  reel.style.setProperty("--scenes", String(parts.length));

  let on = false, pos = 0, live = -1, raf = 0, before = 0, top = 0, span = 1;
  const moved: (() => void)[] = [];
  const styled: string[] = [];

  const target = () => clamp((scrollY - top) / span, 0, 1) * last;
  const place = (i: number) => top + (span * i) / last;

  function paint() {
    parts.forEach((p, i) => {
      const a = pos - i, el = inner[i];
      if (el) {
        const show = (1 - smooth(0.16, 0.44, Math.abs(a))).toFixed(3), drift = `${(-DRIFT * clamp(a, -1, 1)).toFixed(1)}px`;
        // Only the two sections in motion change; the others keep their style.
        if (styled[i] === show + drift) return;
        styled[i] = show + drift;
        el.style.setProperty("--show", show);
        el.style.setProperty("--drift", drift);
      }
    });
    const now = Math.round(pos);
    if (now !== live) {
      live = now;
      parts.forEach((p, i) => p.toggleAttribute("data-live", i === now));
      onLive(parts[now]);
    }
    // The header needs its glass only when the footer slides under it.
    root.toggleAttribute("data-pinned", scrollY <= top + span + 2);
    moved.forEach((cb) => cb());
  }

  function step(t: number) {
    raf = 0;
    if (!on) return;
    const dt = before ? Math.min(64, t - before) : 16;
    before = t;
    const to = target(), gap = to - pos;
    pos = Math.abs(gap) < 0.0005 ? to : pos + gap * (1 - Math.exp(-dt / EASE_MS));
    paint();
    if (pos !== to) raf = requestAnimationFrame(step);
    else before = 0;
  }
  const wake = () => { if (on && !raf) raf = requestAnimationFrame(step); };

  function layout() {
    const was = on, keep = was ? Math.round(pos) : -1;
    on = roomy.matches;
    reel!.toggleAttribute("data-film", on);
    if (on) {
      const room = innerHeight - (parseFloat(getComputedStyle(root).getPropertyValue("--hdr")) || 68) - 24;
      if (inner.some((el) => !!el && el.offsetHeight > room)) { on = false; reel!.removeAttribute("data-film"); }
    }
    if (on) {
      top = reel!.getBoundingClientRect().top + scrollY;
      span = Math.max(1, reel!.offsetHeight - innerHeight);
      // A resize keeps the section that was in view.
      if (was && scrollY <= top + span) scrollTo({ top: place(keep), behavior: "instant" });
      pos = target();
      live = -1;
      paint();
    } else {
      root.removeAttribute("data-pinned");
      parts.forEach((p) => p.removeAttribute("data-live"));
      moved.forEach((cb) => cb());
    }
  }

  const go = (hash: string, behavior: ScrollBehavior): boolean => {
    const i = hash.length > 1 ? parts.findIndex((p) => `#${p.id}` === hash) : -1;
    if (!on || i < 0) return false;
    scrollTo({ top: place(i), behavior });
    return true;
  };

  addEventListener("scroll", wake, { passive: true });
  let width = innerWidth, height = innerHeight, timer = 0;
  addEventListener("resize", () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (innerWidth === width && innerHeight === height) return;
      width = innerWidth; height = innerHeight;
      layout();
    }, 120);
  });
  // Pinned sections overlap, so a link to one scrolls to its place in the reel.
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest?.<HTMLAnchorElement>("a[href*='#']");
    if (!a || a.origin !== location.origin || a.pathname !== location.pathname) return;
    if (go(a.hash, "smooth")) { e.preventDefault(); if (a.hash !== location.hash) history.pushState(null, "", a.hash); }
  });
  addEventListener("popstate", () => { go(location.hash, "instant"); });
  // Keyboard focus in a hidden section brings that section into view.
  reel.addEventListener("focusin", (e) => {
    const i = parts.findIndex((p) => p.contains(e.target as Node));
    if (on && i >= 0 && i !== Math.round(target())) scrollTo({ top: place(i), behavior: "instant" });
  });

  layout();
  const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (!entry || entry.type === "navigate") {
    // After the browser's own jump to the hash.
    requestAnimationFrame(() => { if (go(location.hash, "instant")) { pos = target(); paint(); } });
  }
  // Late fonts can change the text height.
  (document as Document & { fonts?: FontFaceSet }).fonts?.ready.then(() => {
    const room = innerHeight - 92;
    if (on && inner.some((el) => !!el && el.offsetHeight > room)) layout();
  });

  return { on: () => on, pos: () => pos, onMove: (cb) => { moved.push(cb); } };
}
