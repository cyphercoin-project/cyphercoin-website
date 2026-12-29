// Tokenomics: the two charts draw themselves from year 0 to year 24 when the
// chart is in the view. The complete charts are in the HTML; this file only uncovers
// them, and moves one point of light along each edge.
// Copyright The CypherCoin Developers. MIT OR Apache-2.0.
import { act, clamp, startPage, still } from "./stage";

const chart = document.getElementById("supply");
const drawn = chart?.querySelector<SVGRectElement>("[data-drawn]");
const edges = Array.from(chart?.querySelectorAll<SVGPolylineElement>(".edge") ?? []);
const tips = Array.from(chart?.querySelectorAll<HTMLElement>(".tip") ?? []);
if (chart && drawn && edges.length === 2 && tips.length === 2 && !still) {
  const WIDE = 1200, HIGH = 600;
  const points = edges.map((e) => Array.from(e.points, (q) => [q.x, q.y] as const));
  /** The height of an edge at x. At a step it is the lower side. */
  const at = (list: (readonly [number, number])[], x: number) => {
    for (let i = list.length - 1; i > 0; i--) {
      const [x1, y1] = list[i - 1], [x2, y2] = list[i];
      if (x >= x1 && x2 > x1) return y1 + (y2 - y1) * clamp((x - x1) / (x2 - x1));
    }
    return list[0][1];
  };
  act(chart, (p) => {
    const x = clamp(p) * WIDE;
    drawn.setAttribute("width", x.toFixed(1));
    tips.forEach((tip, i) => {
      tip.style.left = `${((x / WIDE) * 100).toFixed(3)}%`;
      tip.style.top = `${((at(points[i], x) / HIGH) * 100).toFixed(3)}%`;
      tip.style.opacity = x > 0 ? "1" : "0";
    });
  }, 5);
}

startPage();
