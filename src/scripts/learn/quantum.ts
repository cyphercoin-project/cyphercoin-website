// Quantum safe: a wave searches the rings of an old lock until they open.
// Then the same wave meets a lattice, bends round it and does not get in.
// At the end both stand side by side: the open lock and the lattice that holds.
// The drawing explains the text. It is not a measurement.
// Copyright The CypherCoin Developers. MIT OR Apache-2.0.
import { act, AMBER, clamp, GREEN, mix, PALE, phone, rnd, startPage, step, TAU, type Board } from "./stage";

const STRANDS = phone ? 70 : 110, PIECES = phone ? 32 : 46;

/** A target in the drawing: its centre and its radius. */
interface Spot { x: number; y: number; r: number }

// The wave comes from the right edge of the view. reach is how far it is on its
// way (0..1), inside how far it goes in (0..1), round how far it bends past.
function wave({ ctx, w, zh }: Board, o: Spot, t: number, reach: number, inside: number, round: number, light: number) {
  if (reach <= 0 || light <= 0) return;
  const from = w + 30, wide = Math.min(zh * 0.75, o.r * 2.6) * mix(1, 0.6, inside);
  for (let i = 0; i < STRANDS; i++) {
    const lane = (rnd(i) + rnd(i + 300)) - 1, own = rnd(i + 90);
    // The end moves over the front of the target while it searches.
    const a = lane * 1.25 + 0.3 * Math.sin(t * (0.7 + own * 0.8) + own * TAU) * (1 - inside);
    const ex = mix(o.x + o.r * Math.cos(a), o.x + (own - 0.5) * o.r * 0.12, inside);
    const ey = mix(o.y - o.r * Math.sin(a), o.y - lane * o.r * 0.1, inside);
    const sy = o.y - lane * wide + Math.sin(t * 0.3 + lane * 2) * o.r * 0.18;
    const door = (from - o.x - o.r * 1.05) / (from - ex);
    const head = clamp(reach * 1.5 - own * 0.5);
    ctx.beginPath();
    for (let k = 0; k <= PIECES; k++) {
      const u = (k / PIECES) * head;
      // The strands come together before the gap and go through it in one bundle.
      const near = Math.pow(clamp(u / mix(1, door, inside)), mix(1.6, 1, inside));
      const swing = Math.sin(u * 13 - t * 2.1 + lane * 2.4) * o.r * 0.13 * (1 - near) + Math.sin(u * 31 - t * 3.3 + own * TAU) * o.r * 0.018;
      const x = mix(from, ex, u), y = mix(sy, ey - lane * o.r * 0.3 * inside * (1 - u), near * near * (3 - 2 * near)) + swing;
      if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    if (round > 0 && head > 0.98) {
      // Past the front the strand follows the outside and gets lost.
      const turn = (a >= 0 ? 1 : -1) * (0.5 + own * 1.5) * round;
      for (let k = 1; k <= 26; k++) {
        const b = a + (turn * k) / 26, r = o.r * (1 + (0.05 + 0.3 * own) * Math.pow(k / 26, 2) + 0.012 * Math.sin(k * 0.75 - t * 4 + own * 9));
        ctx.lineTo(o.x + r * Math.cos(b), o.y - r * Math.sin(b));
      }
    }
    ctx.strokeStyle = `rgba(${own > 0.9 ? PALE : own > 0.8 ? "90,240,255" : GREEN},${(0.1 + 0.3 * rnd(i + 7)) * light})`;
    ctx.lineWidth = own > 0.9 ? 1.3 : 1;
    ctx.stroke();
  }
}

// The old lock: rings with one gap each. All gaps in one line open it.
const START = [2.3, -1.9, 1.35, -2.6];
function lock({ ctx }: Board, o: Spot, t: number, turn: number, open: number, light: number) {
  if (light <= 0) return;
  START.forEach((g0, k) => {
    // The rings give way one after another, from the outside in.
    const done = step(0.12 + (3 - k) * 0.2, 0.36 + (3 - k) * 0.2, turn);
    const gap = g0 * (1 - done) + 0.05 * Math.sin(t * 1.6 + k * 2) * (1 - done);
    const r = o.r * (0.36 + k * 0.19) * (1 + open * (0.05 + k * 0.04)), half = 0.27 + open * 0.2;
    for (let j = 0; j < 7; j++) {
      const rr = r + (j - 3) * o.r * 0.011, lose = open * (0.1 + 0.5 * rnd(k * 9 + j));
      ctx.beginPath();
      ctx.arc(o.x, o.y, rr, -gap + half + lose * 0.6, -gap + TAU - half - lose * 0.4);
      ctx.strokeStyle = `rgba(${done > 0.5 ? AMBER : GREEN},${(j === 3 ? 0.95 : 0.34) * light * (1 - open * 0.45)})`;
      ctx.lineWidth = j === 3 ? 1.6 : 1;
      ctx.stroke();
    }
  });
  // What the lock keeps. It gets out through the gap.
  const glow = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r * 0.3);
  glow.addColorStop(0, `rgba(${open > 0.5 ? AMBER : PALE},${0.75 * light})`);
  glow.addColorStop(0.2, `rgba(${open > 0.5 ? AMBER : GREEN},${0.3 * light})`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(o.x - o.r * 0.3, o.y - o.r * 0.3, o.r * 0.6, o.r * 0.6);
  for (let i = 0; i < 90; i++) {
    const a0 = rnd(i + 40) * TAU, r0 = o.r * 0.13 * Math.sqrt(rnd(i + 41));
    const life = (t * (0.1 + 0.12 * rnd(i + 42)) + rnd(i + 43)) % 1, out = life * open * o.r * 1.9;
    const x = o.x + r0 * Math.cos(a0 + t * 0.4) + out, y = o.y + r0 * Math.sin(a0 + t * 0.4) * (1 + out / o.r * 0.9);
    ctx.fillStyle = `rgba(${open > 0.3 ? "255,214,130" : PALE},${0.85 * light * (1 - life * open)})`;
    ctx.fillRect(x, y, 1.6, 1.6);
  }
}

// The lattice: a turning grid. A ripple goes through it, and it holds.
const SIDE = 5, MID = (SIDE - 1) / 2;
function lattice({ ctx }: Board, o: Spot, t: number, hit: number, light: number) {
  if (light <= 0) return;
  const yaw = 0.62 + t * 0.09, pit = 0.42, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit);
  const at: [number, number, number][] = [];
  for (let i = 0; i < SIDE; i++) for (let j = 0; j < SIDE; j++) for (let k = 0; k < SIDE; k++) {
    let x = (i - MID) / MID, y = (j - MID) / MID, z = (k - MID) / MID;
    const x1 = cy * x - sy * z, z1 = sy * x + cy * z, y1 = cp * y - sp * z1, z2 = sp * y + cp * z1;
    // The ripple starts at the right, where the wave hits, and gets weak.
    const far = Math.hypot(x1 - 1.3, y1), push = 1 + hit * 0.07 * Math.sin(far * 5 - t * 3.4) * Math.exp(-far * 0.75);
    x = x1 * push; y = y1 * push; z = 3.4 + z2;
    at.push([o.x + (x * 1.95 / z) * o.r, o.y + (y * 1.95 / z) * o.r, clamp((4.9 - z) / 3)]);
  }
  const join = (a: number, b: number) => {
    const p = at[a], q = at[b], near = (p[2] + q[2]) / 2;
    ctx.strokeStyle = `rgba(${near > 0.75 ? PALE : GREEN},${(0.1 + 0.62 * near * near) * light})`;
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
  };
  ctx.lineWidth = 1.1;
  for (let n = 0; n < at.length; n++) {
    const k = n % SIDE, j = Math.floor(n / SIDE) % SIDE, i = Math.floor(n / SIDE / SIDE);
    if (k < SIDE - 1) join(n, n + 1);
    if (j < SIDE - 1) join(n, n + SIDE);
    if (i < SIDE - 1) join(n, n + SIDE * SIDE);
  }
  for (const [x, y, near] of at) {
    const s = 1 + near * 1.8;
    ctx.fillStyle = `rgba(${PALE},${(0.25 + 0.75 * near) * light})`;
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
  }
  const glow = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r * 0.26);
  glow.addColorStop(0, `rgba(255,255,255,${light})`);
  glow.addColorStop(0.16, `rgba(${PALE},${0.7 * light})`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(o.x - o.r * 0.3, o.y - o.r * 0.3, o.r * 0.6, o.r * 0.6);
}

const threat = document.getElementById("threat");
if (threat) {
  const names = threat.querySelector<HTMLElement>(".act-tag"), tags = Array.from(threat.querySelectorAll<HTMLElement>("[data-tag]"));
  act(threat, (p, t, b) => {
    if (!b) return;
    b.ctx.globalCompositeOperation = "lighter";
    // The name of the target stands below it. At the end the view goes back until both are in it.
    const both = step(0.8, 0.94, p), pan = step(0.42, 0.56, p), y = b.y - 30;
    const big = Math.min((b.zh - 64) / 2.5, b.zw * 0.38), r = mix(big, Math.min(b.zw * 0.2, big), both), way = b.zw * 1.15 + big;
    const old: Spot = { x: mix(b.x - pan * way * 0.8, b.x - b.zw / 4, both), y, r }, now: Spot = { x: mix(b.x + (1 - pan) * way, b.x + b.zw / 4, both), y, r };
    const open = step(0.28, 0.38, p);
    lock(b, old, t, clamp(p / 0.3), open, Math.max(1 - step(0.44, 0.54, p), both));
    lattice(b, now, t, step(0.6, 0.68, p), step(0.44, 0.56, p));
    wave(b, old, t, step(-0.16, 0.08, p), open, 0, 1 - step(0.4, 0.46, p));
    wave(b, { ...now, r: r * mix(1.15, 1, both) }, t, step(0.5, 0.64, p), 0, step(0.6, 0.74, p), mix(0.95, 0.7, both));
    names?.toggleAttribute("data-both", p > 0.87);
    tags.forEach((g) => g.toggleAttribute("data-on", p > 0.89 || (g.dataset.tag === (p < 0.5 ? "old" : "new") && (p < 0.42 || p > 0.52) && p < 0.8)));
  }, 6, true);
}

// The layers of protection light up one after another, from the coin to the outside.
const layers = document.getElementById("algorithms");
if (layers) {
  const rings = Array.from(layers.querySelectorAll<SVGElement>(".shell"));
  act(layers, (p) => rings.forEach((g, i) => {
    g.toggleAttribute("data-on", p * 5.6 > i + 0.3);
    g.toggleAttribute("data-now", p < 1 && Math.floor(p * 5.6 - 0.3) === i);
  }), 4);
}

startPage();
