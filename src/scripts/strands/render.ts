// Strand field renderer: one WebGL2 canvas, thousands of thin lines drawn
// with additive blending, and small sparks that move along them. All
// geometry comes from the vertex shader (gl_VertexID, one index buffer): the
// points of a strand are computed for two formations, each placed in its own
// screen rectangle, and blended per strand by the scroll progress. Each piece
// of a strand is a thin quad that computes its own soft edge. The canvas then
// needs no multisampling, which costs more than all the drawing at this size,
// and slow lines move evenly instead of in steps of a quarter pixel. The same code runs in a worker (OffscreenCanvas) or on
// the main thread.
// Copyright The CypherCoin Developers. MIT OR Apache-2.0.

export interface FieldState {
  /** Formation ids (0..6) and the eased blend between them (0..1). */
  fa: number;
  fb: number;
  mix: number;
  /** Placement rectangles in CSS px: centre x, centre y, width, height. */
  ra: number[];
  rb: number[];
  /** Two calm zones (text) in CSS px: x0, y0, x1, y1 each; then the weight of each zone (0..1). */
  calm: number[];
}

export const FORMATIONS = 7;

const COMMON = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uDpr, uTime, uMix, uCount, uSegs, uGain;
uniform int uFA, uFB;
uniform vec4 uRA, uRB;
uniform vec3 uPtr;
out float vA;
out vec3 vC;
const float PI = 3.14159265;
// Tilt of the logo toward the pointer, set once per vertex.
vec2 gTilt = vec2(0.0);
float h1(float n) { return fract(sin(n * 12.9898 + 4.1414) * 43758.5453); }

// Group centre of leaf L at merge level k (32 leaves, 5 levels).
float groupY(float L, float k) {
  float g = exp2(k);
  return ((floor(L / g) + 0.5) * g / 32.0 - 0.5) * 1.7;
}

// A point of formation f for strand id at position u (0..1). Returns
// x, y in units of half the shorter rectangle side, alpha and glow.
vec4 form(int f, float id, float u, vec2 ext, float sp) {
  float r1 = h1(id), r2 = h1(id + 71.3), r3 = h1(id + 19.7), r4 = h1(id + 5.1);
  float t = uTime;
  float x, y, a = 1.0, g = 0.0;
  if (f == 0) {
    // Hero: a wide wave of strands flowing slowly.
    x = mix(-ext.x - 0.3, ext.x + 0.3, u);
    float lane = r3 - 0.5;
    y = lane * 0.62 * (0.55 + 0.45 * sin(x * 0.8 + t * 0.21 + r1 * 0.5))
      + 0.30 * sin(x * 0.95 + t * 0.23)
      + 0.13 * sin(x * 2.1 - t * 0.37 + lane * 3.0)
      + 0.035 * sin(x * 5.3 + t * 0.6 + r2 * 6.283)
      - max(0.58, ext.y * 0.6 - 0.2) + x * 0.06;
    a = 0.9;
  } else if (f == 1) {
    // Private: strands fall through a band (the proof); below it they are
    // noise, and one clean bright line continues.
    y = mix(ext.y, -ext.y, u);
    if (r4 < 0.07) {
      x = mix(-1.05, 1.05, u);
      y = (r4 < 0.035 ? 0.13 : -0.13) + (r1 - 0.5) * 0.012;
      a = 1.3;
    } else if (r4 > 0.985) {
      x = (r1 - 0.5) * 0.008;
      a = 2.6; g = 1.0;
    } else {
      float x0 = (r3 - 0.5) * 1.6;
      float above = smoothstep(0.13, ext.y, y);
      x = x0 * mix(0.82, 1.0, above) + 0.025 * sin(y * 3.0 + t * 0.4 + r1 * 6.283);
      float q = smoothstep(-0.12, -0.42, y);
      float n = sin(y * 23.0 + r2 * 40.0 + t * 1.9) * 0.6 + sin(y * 61.0 + r1 * 90.0 - t * 2.7) * 0.4;
      x = mix(x, x0 * 1.05 + n * 0.2, q);
      a = mix(1.0, 0.42, q);
    }
  } else if (f == 2) {
    // Quantum safe: a 3D lattice that holds while a ripple passes through.
    float fam = floor(r4 * 3.0);
    float gi = floor(r1 * 7.0) / 3.0 - 1.0, gj = floor(r2 * 7.0) / 3.0 - 1.0, c = u * 2.2 - 1.1;
    vec3 p = fam < 1.0 ? vec3(c, gi, gj) : (fam < 2.0 ? vec3(gi, c, gj) : vec3(gi, gj, c));
    p *= 0.6;
    float d = length(p);
    float w = sin(d * 8.0 - t * 1.5);
    p *= 1.0 + 0.045 * w * exp(-d * 0.6);
    p += (vec3(r3, h1(id + 3.3), h1(id + 9.9)) - 0.5) * 0.01;
    float yaw = 0.62 + 0.18 * sin(t * 0.07), pit = 0.42;
    p.xz = mat2(cos(yaw), -sin(yaw), sin(yaw), cos(yaw)) * p.xz;
    p.yz = mat2(cos(pit), -sin(pit), sin(pit), cos(pit)) * p.yz;
    float z = 2.6 + p.z;
    x = p.x * 2.5 / z; y = p.y * 2.5 / z;
    a = 0.55 + 0.9 * smoothstep(0.6, 1.0, w);
    g = 0.25 * smoothstep(0.8, 1.0, w);
  } else if (f == 3) {
    // Crypto agility: strands flow through a gap of narrow channels; the
    // channel pattern changes from one scheme to the next, like a key being
    // swapped, while the strands keep flowing through unbroken.
    x = mix(-ext.x - 0.3, ext.x + 0.3, u);
    // Triangular spread: dense in the middle, thinning out to the edges.
    float y0 = (r3 + r2 - 1.0) * 1.5 * min(ext.y, 1.2);
    float sw = smoothstep(-0.35, 0.35, sin(t * 0.42));
    float k = floor(r4 * 4.0);
    // Two channel patterns: four uneven slots each.
    vec4 pa = vec4(-0.52, -0.2, 0.08, 0.46), pb = vec4(-0.4, -0.02, 0.3, 0.58);
    float ya = k < 1.0 ? pa.x : k < 2.0 ? pa.y : k < 3.0 ? pa.z : pa.w;
    float yb = k < 1.0 ? pb.x : k < 2.0 ? pb.y : k < 3.0 ? pb.z : pb.w;
    float slot = mix(ya, yb, sw) + (r1 - 0.5) * 0.035;
    float pull = exp(-x * x / 0.16);
    y = mix(y0, slot, pull) + 0.02 * sin(x * 3.5 - t * 1.1 + r1 * 6.283) * (1.0 - pull);
    a = 0.8 + 0.9 * pull;
    g = 0.35 * pull * smoothstep(0.85, 1.0, abs(sin(t * 0.42)));
  } else if (f == 4) {
    // Mine and CypherFold: 32 bundles merge two by two into one beam.
    float L = floor(r3 * 32.0);
    x = mix(-ext.x - 0.3, ext.x + 0.3, u);
    float lvf = clamp((x + 1.0) / 1.7 * 5.0, 0.0, 5.0);
    float lv = floor(lvf);
    float fr = smoothstep(0.3, 1.0, lvf - lv);
    y = mix(groupY(L, lv), groupY(L, min(lv + 1.0, 5.0)), fr) + (r1 - 0.5) * 0.026 * (1.0 - lvf / 5.5);
    a = 0.75 + lvf * 0.12;
    g = smoothstep(3.0, 5.0, lvf) * 0.9;
    if (sp > 0.5 && r4 < 0.35) {
      // A mining strike: a flash at a merge point.
      float k = floor(r1 * 5.0) + 1.0;
      x = -1.0 + k * 0.34;
      y = groupY(floor(r2 * 32.0), k);
      a = 3.0 * exp(-fract(t * 0.32 + r3) * 7.0);
      g = 1.0;
    }
  } else if (f == 5) {
    // Fair and open: calm parallel lines.
    x = mix(-ext.x - 0.3, ext.x + 0.3, u);
    y = (floor(r3 * 34.0) / 33.0 - 0.5) * 1.5 + (r1 - 0.5) * 0.008;
    y += 0.012 * sin(x * 1.4 + t * 0.3 + y * 2.0);
    a = 0.32;
  } else {
    // End: the logo, a qubit sphere. It turns slowly and tilts to the pointer.
    float R = 0.84, th = (u + r1) * 2.0 * PI;
    float yaw = 0.62 + 0.16 * sin(t * 0.3) + gTilt.x * 0.9, pit = 0.34 + 0.05 * sin(t * 0.23) + gTilt.y * 0.6;
    vec2 off = vec2(0.0);
    vec3 p = vec3(0.0);
    if (r4 < 0.24) {
      // Outline, always round.
      x = (R + (r2 - 0.5) * 0.026) * cos(th); y = (R + (r2 - 0.5) * 0.026) * sin(th);
      return vec4(x, y, 0.15, 0.0);
    } else if (r4 < 0.36) {
      p = (R + (r2 - 0.5) * 0.015) * vec3(cos(th), 0.0, sin(th));
      a = 0.2;
    } else if (r4 < 0.54) {
      float ph = floor(r2 * 4.0) * 0.25 * PI;
      p = (R + (r3 - 0.5) * 0.01) * vec3(cos(th) * cos(ph), sin(th), cos(th) * sin(ph));
      a = 0.12;
    } else {
      // Three axes with arrow heads, and the bright state arrow with its dot.
      bool st = r4 > 0.8;
      float k = floor(r3 * 3.0);
      vec3 dir = st ? vec3(0.64, 0.72, 0.1) : (k < 1.0 ? vec3(0.0, 0.8, 0.0) : (k < 2.0 ? vec3(0.8, 0.0, 0.0) : vec3(0.0, 0.0, -0.8)));
      float side = r2 * 2.0 - 1.0;
      if (r1 < 0.4) {
        if (st) { p = dir * R; off = 0.05 * r2 * vec2(cos(th * 3.0), sin(th * 3.0)); a = 0.7; }
        else { p = dir * R * mix(1.0, 0.84, u); side *= u * 0.055; a = 0.5; }
      } else {
        p = dir * R * u * (st ? 1.0 : 0.88);
        side *= st ? 0.015 : 0.008;
        a = st ? 0.5 : 0.42;
      }
      if (!(st && r1 < 0.4)) off = vec2(side);
      g = st ? 0.85 : 0.0;
    }
    mat2 my = mat2(cos(yaw), -sin(yaw), sin(yaw), cos(yaw)), mp = mat2(cos(pit), -sin(pit), sin(pit), cos(pit));
    vec3 q = p;
    q.xz = my * q.xz; q.yz = mp * q.yz;
    x = q.x; y = q.y;
    if (r4 >= 0.54 && !(r4 > 0.8 && r1 < 0.4)) {
      vec2 n = length(q.xy) > 0.001 ? normalize(vec2(-q.y, q.x)) : vec2(0.0, 1.0);
      x += n.x * off.x; y += n.y * off.x;
    } else { x += off.x; y += off.y; }
    // The far side is dimmer.
    a *= mix(1.0, r4 >= 0.36 && r4 < 0.54 ? 0.0 : 0.45, smoothstep(-0.2, 0.7, q.z));
  }
  // Stage-bound formations fade into the black at every edge.
  if (f != 0 && f != 2 && f != 6) {
    a *= smoothstep(ext.x + 0.1, ext.x - 0.9, abs(x)) * smoothstep(ext.y, ext.y - 0.7, abs(y));
  }
  return vec4(x, y, a, g);
}

vec2 place(vec4 p, vec4 R) {
  float s = 0.5 * min(R.z, R.w);
  return vec2(R.x + p.x * s, R.y - p.y * s) * uDpr;
}
vec2 extOf(vec4 R) {
  float s = 0.5 * min(R.z, R.w);
  return 0.5 * R.zw / max(s, 1.0);
}

// The point in device px; also sets its colour and strength.
vec2 point(float id, float u, float sp) {
  float r1 = h1(id);
  float m = clamp(uMix * 1.7 - r1 * 0.4 - u * 0.3, 0.0, 1.0);
  m = m * m * (3.0 - 2.0 * m);
  vec4 RL = uFB == 6 ? uRB : uRA;
  gTilt = clamp((uPtr.xy - RL.xy) / max(RL.z, 1.0), -1.0, 1.0) * uPtr.z;
  // Most of the time a point is in one formation only: work out just that one.
  vec4 A, B;
  vec2 P;
  if (m <= 0.0) { A = form(uFA, id, u, extOf(uRA), sp); B = A; P = place(A, uRA); }
  else if (m >= 1.0) { B = form(uFB, id, u, extOf(uRB), sp); A = B; P = place(B, uRB); }
  else {
    A = form(uFA, id, u, extOf(uRA), sp); B = form(uFB, id, u, extOf(uRB), sp);
    P = mix(place(A, uRA), place(B, uRB), m);
  }
  // The logo's strands also bend away from the pointer.
  float logo = (uFA == 6 ? 1.0 - m : 0.0) + (uFB == 6 ? m : 0.0);
  vec2 away = P - uPtr.xy * uDpr;
  float far = length(away) / uDpr;
  if (far > 0.01) P += away / far * min(1.0, logo) * uPtr.z * 30.0 * exp(-far * far / 6400.0);
  float a = mix(A.z, B.z, m), g = mix(A.w, B.w, m);
  vec3 green = vec3(0.0, 1.0, 0.53), cyan = vec3(0.35, 0.95, 1.0), white = vec3(0.92, 1.0, 0.96);
  vec3 c = h1(id + 33.3) > 0.92 ? cyan : green;
  vC = mix(c, white, clamp(g + (h1(id + 44.4) > 0.985 ? 0.6 : 0.0), 0.0, 1.0));
  vA = a;
  return P;
}
vec4 clip(vec2 P) { return vec4(P.x / uRes.x * 2.0 - 1.0, 1.0 - P.y / uRes.y * 2.0, 0.0, 1.0); }
`;

const LINE_VS = COMMON + `
out float vD;
flat out float vN;
void main() {
  // Four corners per piece: bit 0 is the end, bit 1 the side.
  int seg = gl_VertexID / 4, end = gl_VertexID & 1, segs = int(uSegs);
  int sid = seg / segs, k = seg - sid * segs;
  float id = float(sid), u = float(k + end) / uSegs;
  vec2 Q = point(id, float(k + 1 - end) / uSegs, 0.0), P = point(id, u, 0.0), d = abs(P - Q);
  vD = (gl_VertexID & 2) == 0 ? -1.0 : 1.0;
  vN = h1(id + 88.8);
  // Widen across the flatter axis, so each column (or row) gets one pixel of light.
  gl_Position = clip(P + (d.x >= d.y ? vec2(0.0, vD) : vec2(vD, 0.0)));
  vA *= uGain * smoothstep(0.0, 0.06, u) * smoothstep(1.0, 0.94, u);
}`;

const SPARK_VS = COMMON + `
void main() {
  float id = float(gl_VertexID * 7 % int(uCount));
  float sp = h1(id + 55.5);
  float u = fract(uTime * (0.025 + 0.05 * sp) + h1(id + 66.6));
  gl_Position = clip(point(id, u, 1.0));
  vA = min(vA, 3.0) * 0.55 * smoothstep(0.0, 0.08, u) * smoothstep(1.0, 0.9, u);
  gl_PointSize = (1.6 + 2.2 * sp + 2.0 * clamp(vA - 1.0, 0.0, 2.0)) * uDpr;
}`;

const CALM = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform vec4 uCalm0, uCalm1;
uniform vec2 uCalmW;
in float vA;
in vec3 vC;
out vec4 o;
// A soft rounded box round the text: 1 inside, fading to 0 about 70 px out.
float box(vec4 r, vec2 p) {
  vec2 c = 0.5 * (r.xy + r.zw) * uDpr, h = 0.5 * abs(r.zw - r.xy) * uDpr;
  if (h.x < 1.0 || h.y < 1.0) return 0.0;
  vec2 q = abs(p - c) / (h + 70.0 * uDpr);
  q *= q;
  return smoothstep(1.0, 0.7, sqrt(sqrt(dot(q, q))));
}
float calm() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  return 1.0 - 0.9 * max(uCalmW.x * box(uCalm0, p), uCalmW.y * box(uCalm1, p));
}
`;

const LINE_FS = CALM + `
in float vD;
flat in float vN;
void main() {
  // The soft edge gives values below one 8 bit step: ordered noise rounds
  // them up or down so that faint strands keep their mean brightness.
  float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + vN);
  vec3 c = vC * (vA * (1.0 - abs(vD)) * calm());
  o = vec4(floor(c * 255.0 + n) / 255.0, 1.0);
}`;

const SPARK_FS = CALM + `
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float d = dot(q, q);
  if (d > 1.0) discard;
  float k = exp(-d * 5.0) + 0.6 * exp(-d * 40.0);
  o = vec4(vC * vA * k * calm(), 1.0);
}`;

type GL = WebGL2RenderingContext;
interface Prog { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null>; }
const UNIFORMS = ["uRes", "uDpr", "uTime", "uMix", "uCount", "uSegs", "uGain", "uFA", "uFB", "uRA", "uRB", "uCalm0", "uCalm1", "uCalmW", "uPtr"];

function program(gl: GL, vs: string, fs: string): Prog {
  const p = gl.createProgram();
  if (!p) throw new Error("no program");
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(type);
    if (!s) throw new Error("no shader");
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
  const u: Prog["u"] = {};
  for (const n of UNIFORMS) u[n] = gl.getUniformLocation(p, n);
  return { p, u };
}

/** gap: least time in ms between two frames of the idle motion (0 = every frame). */
export interface FieldOptions { count: number; segs: number; still: boolean; gap?: number; }
/** A frame may come this many ms early, because screens do not tick exactly. */
const EARLY_MS = 4;

/** Validates a state message: finite numbers, ids in range, mix in 0..1. */
export function cleanState(s: unknown): FieldState | null {
  if (!s || typeof s !== "object") return null;
  const o = s as Record<string, unknown>;
  const num = (v: unknown) => typeof v === "number" && Number.isFinite(v);
  const arr = (v: unknown, n: number) => Array.isArray(v) && v.length === n && v.every((x) => num(x) && Math.abs(x as number) < 1e6);
  if (!num(o.fa) || !num(o.fb) || !num(o.mix) || !arr(o.ra, 4) || !arr(o.rb, 4) || !arr(o.calm, 10)) return null;
  const id = (v: number) => Math.min(FORMATIONS - 1, Math.max(0, Math.round(v)));
  return { fa: id(o.fa as number), fb: id(o.fb as number), mix: Math.min(1, Math.max(0, o.mix as number)), ra: o.ra as number[], rb: o.rb as number[], calm: o.calm as number[] };
}

export function createField(canvas: HTMLCanvasElement | OffscreenCanvas, opts: FieldOptions) {
  let count = Math.max(200, Math.min(6000, Math.round(opts.count)));
  const segs = Math.max(8, Math.min(96, Math.round(opts.segs)));
  let gl: GL | null = null, line: Prog | null = null, spark: Prog | null = null;
  let w = 1, h = 1, dpr = 1;
  let state: FieldState = { fa: 0, fb: 0, mix: 0, ra: [400, 300, 800, 600], rb: [400, 300, 800, 600], calm: [0, 0, 0, 0, 0, 0, 0, 0, 1, 1] };
  let running = false, visible = true, raf = 0, dirty = true, lost = false;
  const t0 = performance.now();
  const gap = Math.max(0, Math.min(100, opts.gap ?? 0));
  // When the last frame was drawn, and whether the formation moved since.
  let drawn = 0, moved = false;
  // Pointer in CSS px and its strength (0..1): where it is, and the eased value drawn.
  const aim = [0, 0, 0], ptr = [0, 0, 0];
  let slow = 0, frames = 0, since = 0, last = 0;
  // The largest pixel ratio this device can draw in time.
  let most = 2;
  function size() {
    dpr = Math.min(dpr, most);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  }
  const raF: (cb: (t: number) => void) => number =
    typeof requestAnimationFrame === "function" ? requestAnimationFrame : (cb) => setTimeout(() => cb(performance.now()), 16) as unknown as number;
  const caF: (id: number) => void = typeof cancelAnimationFrame === "function" ? cancelAnimationFrame : (id) => clearTimeout(id);

  function init(): boolean {
    gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: "high-performance" }) as GL | null;
    if (!gl) return false;
    try {
      line = program(gl, LINE_VS, LINE_FS);
      spark = program(gl, SPARK_VS, SPARK_FS);
    } catch {
      gl = null;
      return false;
    }
    gl.bindVertexArray(gl.createVertexArray());
    // Two triangles per piece share its four corners.
    const index = new Uint32Array(count * segs * 6);
    for (let q = 0; q < count * segs; q++) index.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4 + 2, q * 4 + 1, q * 4 + 3], q * 6);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    dirty = true;
    return true;
  }

  function uniforms(pr: Prog, time: number) {
    const g = gl as GL, u = pr.u, s = state;
    g.useProgram(pr.p);
    g.uniform2f(u.uRes, w * dpr, h * dpr);
    g.uniform1f(u.uDpr, dpr);
    g.uniform1f(u.uTime, time);
    g.uniform1f(u.uMix, s.mix);
    g.uniform1f(u.uCount, count);
    g.uniform1f(u.uSegs, segs);
    // Fewer strands each draw a little brighter, so phones look as full.
    g.uniform1f(u.uGain, 0.04 * Math.sqrt(2400 / count) * Math.min(1.25, Math.max(0.8, 1.5 / dpr)));
    g.uniform1i(u.uFA, s.fa);
    g.uniform1i(u.uFB, s.fb);
    g.uniform4f(u.uRA, s.ra[0], s.ra[1], s.ra[2], s.ra[3]);
    g.uniform4f(u.uRB, s.rb[0], s.rb[1], s.rb[2], s.rb[3]);
    g.uniform4f(u.uCalm0, s.calm[0], s.calm[1], s.calm[2], s.calm[3]);
    g.uniform4f(u.uCalm1, s.calm[4], s.calm[5], s.calm[6], s.calm[7]);
    g.uniform3f(u.uPtr, ptr[0], ptr[1], ptr[2]);
    g.uniform2f(u.uCalmW, s.calm[8], s.calm[9]);
  }

  function draw(now: number) {
    if (!gl || !line || !spark || lost) return;
    // Still mode shows one fixed moment of each formation.
    const time = opts.still ? 20 : (now - t0) / 1000;
    gl.viewport(0, 0, Math.round(w * dpr), Math.round(h * dpr));
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    uniforms(line, time);
    gl.drawElements(gl.TRIANGLES, count * segs * 6, gl.UNSIGNED_INT, 0);
    uniforms(spark, time);
    gl.drawArrays(gl.POINTS, 0, Math.round(count / 5));
  }

  function loop(now: number) {
    raf = 0;
    if (!running || !visible) return;
    // Weak GPU: if frames stay slow, draw fewer strands on fewer pixels.
    if (last) {
      const dt = now - last;
      frames++; since += dt;
      if ((frames > 40 || since > 1500) && dt > 26) slow += Math.min(6, dt / 26);
      else if (slow > 0) slow -= 0.25;
      if (slow > 30 && count > 250) {
        count = Math.round(count * 0.66); most = Math.max(0.75, dpr * 0.8);
        slow = 0; frames = 0; since = 0;
        size();
      }
    }
    const k = 1 - Math.exp(-(last ? Math.min(64, now - last) : 16) / 140);
    for (let i = 0; i < 3; i++) ptr[i] += (aim[i] - ptr[i]) * k;
    last = now;
    if (!opts.still) raf = raF(loop);
    // A formation that follows the scroll may draw at up to 60 frames a
    // second, so it does not trail the page. The idle motion keeps the gap.
    if (gap && now - drawn < (moved ? Math.min(gap, 16) : gap) - EARLY_MS) return;
    drawn = now; moved = false;
    draw(now);
  }

  function kick() {
    if (opts.still) { if (dirty) { dirty = false; draw(performance.now()); } return; }
    if (!raf && running && visible) { last = 0; raf = raF(loop); }
  }

  if ("addEventListener" in canvas) {
    (canvas as EventTarget).addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; if (raf) caF(raf); raf = 0; }, false);
    (canvas as EventTarget).addEventListener("webglcontextrestored", () => { lost = false; if (init()) { dirty = true; kick(); } }, false);
  }

  return {
    ok: init(),
    resize(nw: number, nh: number, ndpr: number) {
      w = Math.max(1, Math.min(8192, nw)); h = Math.max(1, Math.min(8192, nh)); dpr = Math.max(0.5, Math.min(2, ndpr));
      size();
      // A new size clears the canvas, so the next frame draws at once.
      drawn = 0; dirty = true; kick();
    },
    set(s: FieldState) { state = s; moved = true; dirty = true; kick(); },
    /** Moves the pointer; it starts at the new place when it was away. */
    point(x: number, y: number, on: boolean) {
      if (on) {
        aim[0] = Math.max(-1e4, Math.min(1e4, x)); aim[1] = Math.max(-1e4, Math.min(1e4, y));
        if (ptr[2] < 0.02) { ptr[0] = aim[0]; ptr[1] = aim[1]; }
      }
      aim[2] = on ? 1 : 0;
    },
    run(on: boolean) { running = on; if (!on && raf) { caF(raf); raf = 0; } dirty = true; kick(); },
    show(on: boolean) { visible = on; if (!on && raf) { caF(raf); raf = 0; } kick(); },
  };
}
