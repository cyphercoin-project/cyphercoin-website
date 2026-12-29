// The live part of the status page. It does nothing and it makes no request
// when the page has no explorer address. All values go in with textContent.

import {
  LONG_GAP_SECS,
  OLD_ANSWER_SECS,
  REFRESH_MS,
  chooseState,
  daySummary,
  duration,
  fetchStatus,
  type Status,
} from "../lib/status-check";

const root = document.querySelector<HTMLElement>("[data-explorer]");
if (root?.dataset.explorer) start(root, root.dataset.explorer);

function start(root: HTMLElement, origin: string) {
  const part = (name: string) => root.querySelector<HTMLElement>(`[data-s="${name}"]`)!;
  const [headline, detail, figures, height, run, bars, summary, list, seeds, seedList] = [
    "headline", "detail", "figures", "height", "run", "bars", "summary", "list", "seeds", "seed-list",
  ].map(part);

  // Text is only written when it changes, so a screen reader reads it once.
  const say = (el: HTMLElement, text: string) => {
    if (el.textContent !== text) el.textContent = text;
  };
  const item = (text: string, cls = "") => {
    const li = document.createElement("li");
    li.textContent = text;
    li.className = cls;
    return li;
  };

  let status: Status | null | undefined;
  let answeredAt = 0;
  let askedAt = -REFRESH_MS;
  let next: number | undefined;
  let tick: number | undefined;
  let request: AbortController | undefined;

  const DAY_TEXT = { normal: "normal", slow: "slow", long: "long time without blocks" };

  function drawData(s: Status) {
    say(height, s.height.toLocaleString("en-US"));
    bars.replaceChildren(
      ...s.days.map((d) => {
        const bar = document.createElement("span");
        bar.className = `status-bar ${d.kind}`;
        bar.title = `${d.date} ${DAY_TEXT[d.kind]}`;
        return bar;
      }),
    );
    const text = daySummary(s.days);
    bars.setAttribute("aria-label", text);
    say(summary, text);
    list.replaceChildren(...s.days.map((d) => item(`${d.date} ${DAY_TEXT[d.kind]}`)));
    say(
      seeds,
      s.seedCount === 0
        ? s.seedsPending ? "The check of the seed nodes runs now." : "CypherScan has no seed node to check."
        : `${s.seedsUp.length} of ${s.seedCount} seed nodes answer.`,
    );
    seedList.replaceChildren(...s.seedsUp.map((address) => item(address)));
  }

  function drawTime() {
    // The larger of two clocks, because one of them can stop while the computer sleeps.
    const elapsed = Math.floor(Math.max(0, Date.now() - answeredAt) / 1000);
    const state = chooseState(status, elapsed);
    root.dataset.state = state;
    figures.hidden = state !== "running" && state !== "slow";
    if (state === "loading") {
      say(headline, "Checking the network");
      say(detail, "We ask CypherScan.");
    } else if (state === "unknown") {
      say(headline, "We cannot check the network now");
      say(detail, "This does not tell you if the network runs. We try again soon.");
    } else {
      const age = status!.ageSecs + elapsed;
      say(headline, state === "running" ? "The network is running" : "Blocks are slow");
      // The age changes each second. It is not in the live region.
      say(
        detail,
        age > LONG_GAP_SECS
          ? `No new block for ${duration(age)}. This is a long time without blocks.`
          : `The newest block is ${duration(age)} old.`,
      );
      say(run, duration(status!.runSecs + elapsed));
    }
  }

  async function refresh() {
    askedAt = Date.now();
    const mine = new AbortController();
    request = mine;
    const answer = await fetchStatus(origin, undefined, mine.signal);
    if (mine.signal.aborted) return;
    request = undefined;
    status = answer;
    answeredAt = Date.now();
    if (answer) drawData(answer);
    drawTime();
    next = window.setTimeout(refresh, REFRESH_MS);
  }

  function stop() {
    window.clearTimeout(next);
    window.clearInterval(tick);
    request?.abort();
    request = undefined;
  }

  function resume() {
    stop();
    if (document.hidden) return;
    // An old answer says nothing now. Show the check again, not the old figures.
    if (Date.now() - answeredAt > OLD_ANSWER_SECS * 1000) status = undefined;
    drawTime();
    tick = window.setInterval(drawTime, 1000);
    // Never more than one request in each 30 seconds.
    next = window.setTimeout(refresh, Math.max(0, askedAt + REFRESH_MS - Date.now()));
  }

  document.addEventListener("visibilitychange", resume);
  resume();
}
