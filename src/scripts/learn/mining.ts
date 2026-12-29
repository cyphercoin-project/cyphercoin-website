// CypherFold and mining: many proofs come down and merge two by two into one
// bright proof, which goes into a block of the chain. Then the fee parts into
// 25% and 75%, and 240 blocks go by until a reward is free.
// Copyright The CypherCoin Developers. MIT OR Apache-2.0.
import { act, clamp, GREEN, mix, PALE, rnd, startPage, step, TAU, type Board } from "./stage";

const LEVELS = 5, LEAVES = 1 << LEVELS;
/** Place of leaf i at level k, from -1 to 1. */
const place = (i: number, k: number) => { const g = 1 << k; return ((Math.floor(i / g) + 0.5) * g / LEAVES) * 2 - 1; };
/** Place of leaf i at the free level m (0..5). */
const along = (i: number, m: number) => { const k = Math.min(LEVELS - 1, Math.floor(m)); return mix(place(i, k), place(i, k + 1), step(0.25, 0.95, m - k)); };

function glow({ ctx }: Board, x: number, y: number, r: number, light: number, colour = PALE) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,255,255,${light})`);
  g.addColorStop(0.18, `rgba(${colour},${light * 0.7})`);
  g.addColorStop(0.5, `rgba(${GREEN},${light * 0.16})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A block as a cube of thin lines. */
function cube({ ctx }: Board, x: number, y: number, s: number, light: number, full: number) {
  const d = s * 0.32, lines = [[-s, -s, s, -s], [s, -s, s, s], [s, s, -s, s], [-s, s, -s, -s], [-s + d, -s - d, s + d, -s - d], [s + d, -s - d, s + d, s - d], [-s, -s, -s + d, -s - d], [s, -s, s + d, -s - d], [s, s, s + d, s - d]];
  if (full > 0) { ctx.fillStyle = `rgba(${GREEN},${0.22 * full * light})`; ctx.fillRect(x - s, y - s, s * 2, s * 2); }
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = `rgba(${full > 0.5 ? PALE : GREEN},${light * mix(0.55, 1, full)})`;
  ctx.beginPath();
  for (const [x1, y1, x2, y2] of lines) { ctx.moveTo(x + x1, y + y1); ctx.lineTo(x + x2, y + y2); }
  ctx.stroke();
}

const fold = document.getElementById("cypherfold");
if (fold) {
  const tags = Array.from(fold.querySelectorAll<HTMLElement>("[data-tag]"));
  act(fold, (p, t, b) => {
    if (!b) return;
    const { ctx } = b, half = Math.min(b.zw * 0.47, b.zh * 0.62), top = b.y - b.zh / 2 + 14, size = clamp(b.zh * 0.055, 14, 36);
    const floor = b.y + b.zh / 2 - 56 - size, end = floor - size * 2.6;
    const m = clamp((p - 0.1) / 0.66) * LEVELS, come = step(-0.05, 0.1, p), drop = step(0.79, 0.9, p), shut = step(0.89, 0.97, p), gap = size * 4.1;
    const yOf = (k: number) => mix(top, end, k / LEVELS);
    ctx.globalCompositeOperation = "lighter";

    // The way of each proof so far. Ways that go together get brighter.
    for (let i = 0; i < LEAVES; i++) for (let s = 0; s < 5; s++) {
      const off = (rnd(i * 7 + s) - 0.5) * half * 0.022 + Math.sin(t * 0.9 + i * 2 + s) * 0.6;
      ctx.beginPath();
      ctx.moveTo(b.x + place(i, 0) * half + off * 2, top - 30);
      for (let k = 0; k <= m + 0.0001; k += 0.06) {
        // The strands stay side by side also where the way is not straight down.
        const dx = (along(i, Math.min(LEVELS, k + 0.03)) - along(i, Math.max(0, k - 0.03))) * half, dy = yOf(0.06) - yOf(0), long = Math.hypot(dx, dy) || 1;
        ctx.lineTo(b.x + along(i, k) * half + (off * dy) / long, yOf(k) - (off * dx) / long);
      }
      ctx.lineTo(b.x + along(i, m) * half + off * 0.5, yOf(m));
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${rnd(i * 3 + s) > 0.86 ? "90,240,255" : GREEN},${0.2 * come})`;
      ctx.stroke();
      // Light runs down along the way.
      if (s > 2) continue;
      const run = (t * (0.09 + 0.05 * rnd(i + s * 40)) + rnd(i * 5 + s)) % 1 * m;
      if (m > 0.2) { ctx.fillStyle = `rgba(${PALE},0.75)`; ctx.fillRect(b.x + along(i, run) * half - 0.8, yOf(run) - 0.8, 1.6, 1.6); }
    }

    // The ways come out of the dark.
    ctx.globalCompositeOperation = "destination-out";
    const dark = ctx.createLinearGradient(0, top - 32, 0, top + 24);
    dark.addColorStop(0, "rgba(0,0,0,1)"); dark.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = dark; ctx.fillRect(0, top - 40, b.w, 64);
    ctx.globalCompositeOperation = "lighter";

    // The chain: closed blocks, and one that waits for the proof.
    for (let n = -3; n <= 2; n++) {
      const x = b.x + n * gap, seen = 1 - step(half * 0.75, half * 1.25, Math.abs(x - b.x));
      const light = seen * (n > 0 ? 0.25 : 0.75);
      if (light <= 0) continue;
      if (n < 2) { ctx.strokeStyle = `rgba(${GREEN},${0.5 * light})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + size * 1.32, floor); ctx.lineTo(x + gap - size, floor); ctx.stroke(); }
      cube(b, x, floor, size, light, n < 0 ? 0.25 : n === 0 ? shut : 0);
      if (n < 0) glow(b, x, floor, size * 1.1, 0.35 * light, GREEN);
    }

    // The proofs themselves. One proof stands for each group.
    const k = Math.min(LEVELS, Math.floor(m + 0.001)), group = 1 << k;
    for (let i = 0; i < LEAVES; i += group) {
      const x = b.x + along(i, m) * half, y = mix(yOf(m) - (1 - come) * b.zh * 0.25 * (0.4 + rnd(i)), floor, drop);
      glow(b, x, y, half * (0.05 + 0.034 * m) * (1 + 0.08 * Math.sin(t * 2 + i)), come * (0.55 + 0.09 * m));
    }
    // A short flash at each merge.
    const since = m - Math.round(m);
    if (Math.round(m) > 0 && since > -0.06 && since < 0.3) {
      const g = 1 << Math.round(m), f = (1 - clamp(since / 0.3)) * (1 - drop) * (m < LEVELS ? 1 : 1 - step(0.76, 0.8, p));
      ctx.lineWidth = 1.2;
      for (let i = 0; i < LEAVES; i += g) { ctx.strokeStyle = `rgba(${PALE},${0.6 * f * f})`; ctx.beginPath(); ctx.arc(b.x + place(i, Math.round(m)) * half, yOf(m), half * (0.03 + 0.07 * (1 - f)) * (1 + Math.round(m) * 0.2), 0, TAU); ctx.stroke(); }
    }
    const now = p < 0.16 ? 0 : p < 0.8 ? 1 : 2;
    tags.forEach((g, i) => g.toggleAttribute("data-on", i === now));
  }, 6, true);
}

const pay = document.getElementById("pay");
if (pay) act(pay, (p) => pay.style.setProperty("--k", step(0, 1, p).toFixed(3)), 1.6);

// One thin line for each block that a reward waits.
const wait = document.querySelector<HTMLElement>("[data-wait]");
if (wait) {
  const BLOCKS = 240;
  act(wait, (p, _t, b) => {
    if (!b) return;
    const rows = b.w < 700 ? 4 : 1, across = BLOCKS / rows, gap = b.w / across, high = b.h / rows, gone = step(0, 1, p) * BLOCKS;
    for (let i = 0; i < BLOCKS; i++) {
      const on = clamp(gone - i), near = clamp(1 - Math.abs(gone - i) / 10), last = i === BLOCKS - 1 && on === 1;
      const tall = high * (rows > 1 ? 0.62 : 0.86) * (0.42 + 0.22 * rnd(i) + 0.36 * near) * (last ? 1.4 : 1), x = (i % across) * gap + gap / 2, y = (Math.floor(i / across) + 1) * high - 4;
      b.ctx.fillStyle = `rgba(${near > 0.3 || last ? PALE : GREEN},${on ? 0.45 + 0.4 * rnd(i + 9) + near * 0.3 : 0.16})`;
      const w = Math.min(last ? 4 : 2, gap * 0.6);
      b.ctx.fillRect(x - w / 2, y - tall, w, tall);
    }
  }, 4);
}

startPage();
