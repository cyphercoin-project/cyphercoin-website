// Checks on the answer of CypherScan, and the choice of the state to show.
// The answer is untrusted. A value that fails a check makes the whole answer
// invalid. The page then says that it cannot check the network. It never says
// "running" in that case.

/** The same limits as the status page of CypherScan. */
export const LATE_SECS = 600;
export const LONG_GAP_SECS = 1800;
export const SLOW_DAY_SECS = 600;
/** An answer older than this no longer says what the network does now. */
export const OLD_ANSWER_SECS = 90;
/** How far the time in the answer can differ from the clock of the visitor. */
export const MAX_CLOCK_DIFF_SECS = 300;

export const NETWORK = "testnet";
export const REFRESH_MS = 30_000;
export const TIMEOUT_MS = 8_000;
export const MAX_BYTES = 100_000;

export type DayClass = "normal" | "slow" | "long";
export interface Day { date: string; kind: DayClass }
export interface Status {
  height: number;
  /** Age of the newest block when the answer arrived. */
  ageSecs: number;
  /** Time since the first block when the answer arrived. */
  runSecs: number;
  days: Day[];
  seedsUp: string[];
  seedCount: number;
  seedsPending: boolean;
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const int = (v: unknown, max = 1e11): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= max;

function readDay(v: unknown): Day | null {
  if (!isObj(v)) return null;
  const { date, blocks, longestGapSecs: gap, inLongGapsSecs: inLong } = v;
  if (typeof date !== "string" || !/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(date)) return null;
  if (!int(blocks, 1e7) || !int(gap) || !int(inLong, 86_400)) return null;
  return { date, kind: inLong > 0 || gap > LONG_GAP_SECS ? "long" : gap > SLOW_DAY_SECS ? "slow" : "normal" };
}

/**
 * The figures from one answer, or null when the answer cannot say what the
 * network does now. `clock` is the time of the visitor in seconds.
 */
export function readStatus(raw: unknown, clock: number): Status | null {
  if (!isObj(raw)) return null;
  if (raw.network !== NETWORK || raw.networkMismatch !== false) return null;
  const { now, tip, uptime, seeds, nodeAnsweredSecsAgo: answered } = raw;
  if (!int(now) || Math.abs(now - clock) > MAX_CLOCK_DIFF_SECS) return null;
  if (raw.nodeReachable !== true || raw.synced === false) return null;
  if (!int(answered, OLD_ANSWER_SECS)) return null;
  if (!isObj(tip) || !isObj(uptime) || uptime.live !== true) return null;

  const { height, timestamp, ageSecs } = tip;
  if (!int(height, 1e9) || height < 1 || !int(timestamp) || !int(ageSecs)) return null;
  // A block time can be a little ahead of the clock, but not hours.
  if (timestamp > now + 7200) return null;

  const first = uptime.firstBlock;
  if (!isObj(first) || !int(first.time) || !int(first.height) || first.time > now || first.height > height) return null;

  const rows = uptime.days;
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > 90) return null;
  const days: Day[] = [];
  for (const row of rows) {
    const day = readDay(row);
    if (!day || (days.length > 0 && day.date <= days[days.length - 1].date)) return null;
    days.push(day);
  }

  if (!Array.isArray(seeds) || seeds.length > 64) return null;
  const seedsUp: string[] = [];
  for (const seed of seeds) {
    if (!isObj(seed)) return null;
    const { address, status } = seed;
    if (typeof address !== "string" || !/^[A-Za-z0-9.:\[\]-]{1,100}$/.test(address)) return null;
    if (status !== "up" && status !== "down" && status !== "unchecked") return null;
    if (status === "up") seedsUp.push(address);
  }

  return {
    height,
    // The larger of the two ages. A false "0 s" must not hide an old block.
    ageSecs: Math.max(ageSecs, now - timestamp, 0),
    runSecs: now - first.time,
    days,
    seedsUp,
    seedCount: seeds.length,
    seedsPending: raw.seedsPending === true,
  };
}

export type State = "loading" | "running" | "slow" | "unknown";

/** `status` is undefined before the first answer, and null after a failed one. */
export function chooseState(status: Status | null | undefined, elapsedSecs: number): State {
  if (status === undefined) return "loading";
  if (status === null || !(elapsedSecs >= 0 && elapsedSecs <= OLD_ANSWER_SECS)) return "unknown";
  return status.ageSecs + elapsedSecs > LATE_SECS ? "slow" : "running";
}

/** Gets one answer. Any failure gives null. */
export async function fetchStatus(origin: string, timeoutMs = TIMEOUT_MS, stop?: AbortSignal): Promise<Status | null> {
  const limit = new AbortController();
  const abort = () => limit.abort();
  const timer = setTimeout(abort, timeoutMs);
  stop?.addEventListener("abort", abort);
  try {
    const res = await fetch(`${origin}/api/${NETWORK}/status`, {
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      signal: limit.signal,
    });
    if (!res.ok || !res.body) return null;
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let text = "";
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) return null;
      text += decoder.decode(value, { stream: true });
    }
    return readStatus(JSON.parse(text + decoder.decode()), Math.floor(Date.now() / 1000));
  } catch {
    return null;
  } finally {
    // This also closes a connection that still sends a too large answer.
    limit.abort();
    clearTimeout(timer);
    stop?.removeEventListener("abort", abort);
  }
}

/** "5 s", "7 min 3 s", "2 h 5 min", "3 d 4 h". */
export function duration(secs: number): string {
  const s = Number.isFinite(secs) && secs > 0 ? Math.floor(secs) : 0;
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d} d ${h} h`;
  if (h > 0) return `${h} h ${m} min`;
  if (m > 0) return `${m} min ${s % 60} s`;
  return `${s} s`;
}

/** The text alternative of the day bars. */
export function daySummary(days: Day[]): string {
  const n = (kind: DayClass) => days.filter((d) => d.kind === kind).length;
  const count = (c: number) => `${c} ${c === 1 ? "day" : "days"}`;
  return `${count(days.length)} shown. Normal ${count(n("normal"))}. Slow ${count(n("slow"))}. A long time without blocks ${count(n("long"))}.`;
}
