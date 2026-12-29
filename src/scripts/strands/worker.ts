// Runs the strand field on an OffscreenCanvas, off the main thread.
// Every message is checked before use.
// Copyright The CypherCoin Developers. MIT OR Apache-2.0.
import { cleanState, createField } from "./render";

let field: ReturnType<typeof createField> | null = null;
const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);

self.onmessage = (e: MessageEvent) => {
  const m = e.data as Record<string, unknown> | null;
  if (!m || typeof m !== "object") return;
  if (m.t === "init" && !field && m.canvas instanceof OffscreenCanvas) {
    field = createField(m.canvas, { count: num(m.count, 1200), segs: num(m.segs, 40), still: m.still === true, gap: num(m.gap, 0) });
    (self as unknown as Worker).postMessage({ t: "ready", ok: field.ok });
    if (!field.ok) { field = null; return; }
    field.resize(num(m.w, 800), num(m.h, 600), num(m.dpr, 1));
  } else if (!field) {
    return;
  } else if (m.t === "size") {
    field.resize(num(m.w, 800), num(m.h, 600), num(m.dpr, 1));
  } else if (m.t === "state") {
    const s = cleanState(m.s);
    if (s) field.set(s);
  } else if (m.t === "point") {
    field.point(num(m.x, 0), num(m.y, 0), m.on === true);
  } else if (m.t === "run") {
    field.run(m.on === true);
  } else if (m.t === "show") {
    field.show(m.on === true);
  }
};
