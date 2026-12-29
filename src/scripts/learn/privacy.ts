// Private: the words of a payment turn into dust, and the dust becomes one
// line, the proof. A viewing key brings the received payment back. A smaller
// drawing shows the way through the network.
// Copyright The CypherCoin Developers. MIT OR Apache-2.0.
import { act, clamp, GREEN, mix, PALE, rnd, startPage, step, still, TAU, type Board } from "./stage";

interface Dust { x: number; y: number; row: number; a: number; b: number; c: number; d: number }

const pay = document.getElementById("payments");
if (pay) {
  const canvas = pay.querySelector<HTMLCanvasElement>("canvas[data-board]");
  const rows = Array.from(pay.querySelectorAll<HTMLElement>("[data-row]"));
  const values = rows.map((r) => r.querySelector<HTMLElement>("[data-dust]"));
  const marks = rows.map((r) => r.querySelector<HTMLElement>("[data-mark]"));
  const proof = pay.querySelector<HTMLElement>("[data-proof]");
  const button = pay.querySelector<HTMLButtonElement>("[data-key]");
  const text = pay.querySelector<HTMLElement>("[data-key-text]");
  // The key opens what the receiver got: the receiver and the amount.
  const opens = rows.map((r) => r.dataset.row !== "sender");
  const small = matchMedia("(max-width: 700px)").matches;
  let dust: Dust[] = [], made = "", line = { x: 0, y: 0, w: 0 }, open = 0, asked = false, last = 0;

  // Reads the pixels of each value once for each size of the page.
  const make = (b: Board) => {
    const c = canvas!.getBoundingClientRect(), l = proof!.getBoundingClientRect();
    line = { x: l.left - c.left, y: l.top - c.top + 1, w: l.width };
    const boxes = values.map((v) => v!.getBoundingClientRect());
    const key = [b.w, b.h, ...boxes.map((r) => `${Math.round(r.left)},${Math.round(r.top - c.top)},${Math.round(r.width)}`), Math.round(line.y)].join();
    if (key === made) return;
    made = key; dust = [];
    const off = document.createElement("canvas"), o = off.getContext("2d", { willReadFrequently: true });
    if (!o) return;
    const gap = small ? 1 : 1.45;
    boxes.forEach((r, row) => {
      const s = getComputedStyle(values[row]!), scale = 2;
      off.width = Math.max(1, Math.ceil(r.width * scale)); off.height = Math.max(1, Math.ceil(r.height * scale));
      o.scale(scale, scale);
      o.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      if ("letterSpacing" in o) (o as unknown as { letterSpacing: string }).letterSpacing = s.letterSpacing;
      o.textBaseline = "middle"; o.fillStyle = "#fff";
      o.fillText(values[row]!.textContent ?? "", 0, r.height / 2);
      const px = o.getImageData(0, 0, off.width, off.height).data;
      for (let y = 0; y < r.height; y += gap) for (let x = 0; x < r.width; x += gap) {
        if (px[(Math.floor(y * scale) * off.width + Math.floor(x * scale)) * 4 + 3] < 110) continue;
        const n = dust.length;
        dust.push({ x: r.left - c.left + x, y: r.top - c.top + y, row, a: rnd(n), b: rnd(n + 0.31), c: rnd(n + 0.62), d: rnd(n + 0.87) });
      }
    });
  };

  const show = () => {
    rows.forEach((r, i) => {
      const on = asked && opens[i];
      r.toggleAttribute("data-open", on);
      values[i]!.toggleAttribute("aria-hidden", !on);
      if (!on) values[i]!.setAttribute("aria-hidden", "true");
      marks[i]!.textContent = on ? "open" : "hidden";
    });
    button!.setAttribute("aria-pressed", String(asked));
    text!.textContent = asked ? "The key shows this received payment. The sender stays hidden." : "";
  };
  if (button && text && values.every(Boolean) && marks.every(Boolean)) {
    button.hidden = false;
    button.addEventListener("click", () => { asked = !asked; show(); });
  }

  if (!still && canvas && proof) act(pay, (part, t, b) => {
    if (!b) return;
    const p = 0.1 + 0.7 * part;
    make(b);
    open += (Number(asked) - open) * (1 - Math.exp(-Math.min(0.064, Math.max(0, t - last)) / 0.32));
    last = t;
    const size = small ? 1 : 1.35, ctx = b.ctx;
    values.forEach((v, i) => {
      const gone = step(0.14 + i * 0.05, 0.2 + i * 0.05, p) * (opens[i] ? 1 - step(0.86, 1, open) : 1);
      v!.style.opacity = (1 - gone).toFixed(3);
      marks[i]!.style.opacity = step(0.4 + i * 0.05, 0.5 + i * 0.05, p).toFixed(3);
    });
    proof.style.opacity = step(0.5, 0.72, p).toFixed(3);
    proof.style.transform = `scaleX(${step(0.46, 0.74, p).toFixed(3)})`;
    ctx.globalCompositeOperation = "lighter";
    for (const g of dust) {
      const back = opens[g.row] ? clamp(open * 1.5 - g.a * 0.5) : 0, keep = 1 - back * back * (3 - 2 * back);
      const from = 0.14 + g.row * 0.05 + g.a * 0.1;
      const loose = step(from, from + 0.2, p) * keep, home = step(0.42 + g.b * 0.16, 0.6 + g.b * 0.16, p) * keep;
      if (loose <= 0.001) continue;
      // First a cloud without order, then one straight line.
      const far = b.h * 0.13, turn = g.c * TAU + t * (0.3 + g.d * 0.5);
      const cx = g.x + (g.b - 0.5) * far * 2.2 * loose + Math.cos(turn) * 9 * loose, cy = g.y + (g.c - 0.5) * far * 1.6 * loose + Math.sin(turn * 1.3) * 9 * loose;
      const flow = (g.a + t * 0.02 * (0.5 + g.d)) % 1;
      const x = mix(cx, line.x + flow * line.w, home), y = mix(cy, line.y + (g.d - 0.5) * 7 * (1 - g.c), home);
      const light = clamp((1 - loose) * 1 + 0.75) * mix(0.8, 0.3, home) * (keep < 1 && open > 0.97 ? 0 : 1);
      ctx.fillStyle = `rgba(${g.d > 0.75 ? PALE : GREEN},${light.toFixed(2)})`;
      ctx.fillRect(x, y, size, size);
    }
  }, 6, true);
}

// The payment goes along one path of nodes, then to all of them.
const network = document.getElementById("network");
if (network) {
  const COUNT = 120, HOPS = 6;
  const nodes = Array.from({ length: COUNT }, (_, i) => {
    // Points in a sunflower order fill the circle evenly.
    const r = Math.sqrt((i + 0.6) / COUNT), a = i * 2.39996 + rnd(i) * 0.5;
    return [r * Math.cos(a), r * Math.sin(a)] as const;
  });
  const dist = (a: number, b: number) => Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]);
  const links: [number, number][] = [];
  nodes.forEach((_, i) => nodes.map((__, j) => j).filter((j) => j !== i).sort((x, y) => dist(i, x) - dist(i, y)).slice(0, 3).forEach((j) => { if (i < j || !links.some(([x, y]) => x === j && y === i)) links.push([i, j]); }));
  // Each hop goes to a node that is a middle way from the last one.
  const path = [nodes.reduce((best, n, i) => (n[0] - n[1] * 0.4 < nodes[best][0] - nodes[best][1] * 0.4 ? i : best), 0)];
  while (path.length <= HOPS) {
    const at = path[path.length - 1], n = path.length;
    const next = nodes.map((_, i) => i).filter((i) => !path.includes(i) && dist(at, i) > 0.3 && dist(at, i) < 0.62 && Math.hypot(...nodes[i]) < 0.85);
    next.sort((x, y) => nodes[y][0] * 0.5 + rnd(y + n) - nodes[x][0] * 0.5 - rnd(x + n));
    path.push(next[0] ?? (at + 7) % COUNT);
  }
  const end = path[HOPS];
  act(network, (p, t, b) => {
    if (!b) return;
    const { ctx } = b, R = b.r * 0.95, wide = Math.min(1.25, b.zw / 2 / R);
    const at = (i: number) => [b.x + (nodes[i][0] + 0.008 * Math.sin(t * 0.8 + i)) * R * wide, b.y + (nodes[i][1] + 0.008 * Math.cos(t * 0.7 + i * 2)) * R] as const;
    const walk = clamp(p / 0.5) * HOPS, wave = step(0.5, 1, p) * 2.4;
    ctx.globalCompositeOperation = "lighter";
    ctx.lineWidth = 1;
    for (const [i, j] of links) {
      const on = clamp((wave - Math.max(dist(end, i), dist(end, j))) * 4);
      const [x1, y1] = at(i), [x2, y2] = at(j);
      ctx.strokeStyle = `rgba(${GREEN},${0.1 + on * 0.38})`;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    nodes.forEach((_, i) => {
      const on = clamp((wave - dist(end, i)) * 5), flash = on * (1 - clamp((wave - dist(end, i)) * 2 - 0.4));
      const [x, y] = at(i), s = 2 + on * 1.4 + flash * 2.6;
      ctx.fillStyle = `rgba(${flash > 0.3 ? PALE : GREEN},${0.35 + on * 0.6})`;
      ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
    });
    for (let h = 0; h < HOPS; h++) {
      const k = clamp(walk - h);
      if (k <= 0) break;
      const [x1, y1] = at(path[h]), [x2, y2] = at(path[h + 1]), x = mix(x1, x2, k), y = mix(y1, y2, k);
      for (const [w, a] of [[7, 0.12], [1.8, 0.95]]) {
        ctx.lineWidth = w; ctx.strokeStyle = `rgba(${PALE},${a})`;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x, y); ctx.stroke();
      }
      ctx.fillStyle = `rgb(${PALE})`;
      ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fill();
    }
  }, 5, true);
}

startPage();
