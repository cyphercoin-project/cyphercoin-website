// Crypto agility: the address stays in the middle and does not move. Round it
// the key (the teeth) and the algorithm (the outer strands) change two
// times. Below, a light goes along the five steps of an upgrade.
// Copyright The CypherCoin Developers. MIT OR Apache-2.0.
import { act, clamp, GREEN, mix, PALE, phone, rnd, startPage, step, TAU } from "./stage";

const TEETH = 144, STRANDS = 34, PIECES = phone ? 110 : 220;
// Each algorithm has its own form: how many waves go round, how high, and how the strands turn.
// The first change is a new key only, the second is a new key and a new algorithm.
const FORMS = [
  { waves: 6, high: 0.07, turn: 0.9 },
  { waves: 6, high: 0.07, turn: 0.9 },
  { waves: 9, high: 0.085, turn: 2.4 },
];
const NAMES = ["First key, first algorithm", "New key, same algorithm", "New key, new algorithm"];
const LAST = FORMS.length - 1;
/** The length of tooth i of key k. */
const tooth = (k: number, i: number) => 0.25 + 0.75 * rnd(i * 1.7 + k * 311);

const rekey = document.getElementById("rekey");
if (rekey) {
  const name = rekey.querySelector<HTMLElement>("[data-now-key]");
  act(rekey, (p, t, b) => {
    if (!b) return;
    const { ctx } = b, R = Math.min(b.r * 0.96, b.zh / 2 - 30), x = b.x, y = b.y - 16;
    // Two changes, each goes round the circle once.
    const pos = step(0.06, 0.44, p) + step(0.54, 0.96, p), from = Math.min(LAST, Math.floor(pos)), to = Math.min(LAST, from + 1), sweep = pos - from;
    ctx.globalCompositeOperation = "lighter";
    // How far the change is at the angle u (0..1, from the top).
    const raw = (u: number) => clamp((sweep * 1.14 - u) / 0.14);
    // At the top the end of the circle goes softly over to its start.
    const at = (u: number) => mix(raw(u), raw(0), step(0.88, 1, u));

    // The key: teeth of light round the address.
    const inner = R * 0.6, reach = R * 0.15;
    for (let i = 0; i < TEETH; i++) {
      const u = i / TEETH, a = u * TAU - TAU / 4, k = at(u), edge = Math.sin(k * Math.PI);
      const long = mix(tooth(from, i), tooth(to, i), k * k * (3 - 2 * k)) * reach * (1 + edge * 0.7);
      const c = Math.cos(a), s = Math.sin(a);
      ctx.strokeStyle = `rgba(${edge > 0.25 ? PALE : GREEN},${0.6 + edge * 0.4})`;
      ctx.lineWidth = 1.4 + edge * 1.2;
      ctx.beginPath(); ctx.moveTo(x + c * inner, y + s * inner); ctx.lineTo(x + c * (inner + long), y + s * (inner + long)); ctx.stroke();
    }

    // The algorithm: strands that flow round the key.
    const ring = (f: (typeof FORMS)[number], lane: number, a: number) => 1 + f.high * Math.sin(a * f.waves + lane * f.turn * 2.2 + t * 0.5) * Math.cos(lane * 1.3) + 0.012 * Math.sin(a * f.waves * 2 - t * 0.8 + lane * 4);
    for (let j = 0; j < STRANDS; j++) {
      const lane = (j / (STRANDS - 1)) * 2 - 1;
      ctx.beginPath();
      for (let i = 0; i <= PIECES; i++) {
        const u = (i % PIECES) / PIECES, a = u * TAU - TAU / 4, k = at(u), e = k * k * (3 - 2 * k);
        const r = R * 0.87 * (mix(ring(FORMS[from], lane, a), ring(FORMS[to], lane, a), e) + Math.sin(k * Math.PI) * lane * 0.1);
        if (i) ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); else ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.strokeStyle = `rgba(${rnd(j + 3) > 0.85 ? PALE : GREEN},${0.2 + 0.36 * rnd(j)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // The light that brings the change.
    if (sweep > 0.002 && sweep < 0.998) {
      const a = sweep * TAU - TAU / 4, glow = ctx.createRadialGradient(x + Math.cos(a) * R * 0.78, y + Math.sin(a) * R * 0.78, 0, x + Math.cos(a) * R * 0.78, y + Math.sin(a) * R * 0.78, R * 0.3);
      glow.addColorStop(0, `rgba(${PALE},0.6)`); glow.addColorStop(0.3, `rgba(${GREEN},0.2)`); glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(x - R * 1.2, y - R * 1.2, R * 2.4, R * 2.4);
    }
    if (name) {
      const now = Math.min(LAST, Math.round(pos)), text = NAMES[now];
      if (name.textContent !== text) name.textContent = text;
    }
  }, 6, true);
}

const way = document.getElementById("upgrades");
if (way) {
  const stops = Array.from(way.querySelectorAll<HTMLElement>("[data-stop]"));
  const fills = stops.map((s) => s.querySelector<HTMLElement>(".way-fill"));
  act(way, (p) => {
    const go = p * stops.length;
    stops.forEach((s, i) => {
      fills[i]?.style.setProperty("--k", clamp(go - i).toFixed(4));
      s.toggleAttribute("data-on", go > i + 0.02);
    });
  }, 4);
}

startPage();
