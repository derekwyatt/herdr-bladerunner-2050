// Blade Runner 2050 agents for the `BladeRunner-2050` layout: the spinner's unit telemetry, on the
// teal glass of the 2049 diagnostic HUD, with its grid behind and a slow sweep line.
//   TELEMETRY · UNIT MONITOR                          ● LINK
//   (01) HERDR-CONFIG / CLAUDE CODE               CL6-37
//        ▂▅▃▆▂▃▅▆▃▂ (live step signal)     ENGAGED            (working: the steps run)
//   (02) NOTES / PI                                PI2-81
//        ────────────────────────────────  △ CAUTION          (blocked: yellow, pulsing)
//   UNITS 04 · ENGAGED 01 · CAUTION 01
// Each agent gets a serial read from its terminal's address.
// Words: working ENGAGED, blocked CAUTION, done COMPLETE, idle STANDBY.
// Order: caution first, then engaged, complete, standby. Click: focus its pane.
// The grid and the sweep sit behind the rows (behind, so they never take a click).

import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, run, setAgentOrder, shared } from "herdr";

const C = { void: "#020a0c", bg: "#030f12", gridLine: "#082228", grid: "#0d3940", gridHi: "#17616b", glassOn: "#082630",
  dim: "#3f9aa4", cyan: "#5fe3ea", ice: "#d2fcff", yellow: "#f4d23c", yellowBg: "#1c1a06" };
const HEAD = "Barlow";
const MONO = "Share Tech Mono";
const PULSE = { from: 0.35, to: 1, period: 1000 };
const WORD = { working: "ENGAGED", blocked: "△ CAUTION", done: "COMPLETE", idle: "STANDBY" };
const RANK = { blocked: 0, working: 1, done: 2, idle: 3 };
// Local addition: idle agents on an outdated Claude Code (claude-restart's list), the ones its
// restart takes next, carry a RETIRE tag in place of their status word (they're all idle, so
// the word says nothing more): filled, bold and square-cornered, to read at a glance.
const RETIRE = "#ff8a6a";
const retirePill = () => h_flex().flex_none().h(16).px(7).rounded(2).bg(RETIRE).items_center().justify_center()
  .child(div().font_family(HEAD).font_weight(700).text_size(11).line_height(1).text_color(C.void).child("RETIRE"));
const two = (n) => String(n).padStart(2, "0");
const ahex = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, "0");
const circled = (n, color) => div().w(18).h(18).flex_none().rounded(9).border(1).border_color(color)
  .flex().items_center().justify_center().font_family(MONO).text_size(10).text_color(color).child(two(n));

const hash = (s) => {
  let h = 2166136261;
  for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
};
// "CL6-37": the program's first letters, then three digits from the address.
const serial = (a) => {
  const h = hash(a.address);
  const tag = (a.program?.key ?? a.app ?? "XX").replace(/[^a-z]/gi, "").slice(0, 2).toUpperCase().padEnd(2, "X");
  return `${tag}${h % 10}-${(h >>> 4) % 10}${(h >>> 8) % 10}`;
};

// Random motion. Each element draws its numbers once and keeps them (a loop whose numbers
// changed on every redraw would restart), drawing again only when its key changes: a unit's
// key includes its status, so every new spell of work gets a new signal.
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.round(rnd(a, b));
const drawn = new Map();
const draw = (key, make) => {
  if (!drawn.has(key)) { if (drawn.size > 400) drawn.clear(); drawn.set(key, make()); }
  return drawn.get(key);
};
const pulse = (key, min = 700, max = 1400) => draw(`pulse:${key}`, () => ({ ...PULSE, period: rint(min, max) }));

// The signal: 20 abutting columns, a skyline of steps, each rising and falling natively at its
// own pace; one column is the yellow peak marker. Flat (a 1 px line) when the unit isn't working.
const SIG_COLS = 20, SIG_H = 16;
const signal = (key) => draw(`sig:${key}`, () => ({
  peak: rint(0, SIG_COLS - 1),
  cols: Array.from({ length: SIG_COLS }, () => ({ from: rint(2, 5), to: rint(7, SIG_H), period: rint(420, 1300), easing: Math.random() < 0.4 ? "linear" : "ease-in-out" })),
}));
const trace = (key, live, color) => {
  if (!live) return div().w(120).h(SIG_H).flex_none().border_b(1).border_color(color);
  const s = signal(key);
  return h_flex().w(120).h(SIG_H).flex_none().items_end().border_b(1).border_color(C.grid)
    .children(s.cols.map((spec, k) => div().w(6).flex_none().border_t(1).border_color(k === s.peak ? C.yellow : color)
      .bg(ahex(color, 0.16)).loop("height", spec)));
};

// The sweep: one cyan line drifting down the screen and back, slow, at a random pace per load.
const SWEEP_PERIOD = rint(16000, 26000);

export default class BladeRunner2050Agents extends View {
  // The grid: fixed 24 px squares, more than any panel needs, clipped by the screen.
  grid() {
    return div().absolute().top(0).left(0).size_full().overflow_hidden()
      .child(h_flex().absolute().top(0).left(0).h_full()
        .children(Array.from({ length: 32 }, () => div().w(24).h_full().flex_none().border_l(1).border_color(C.gridLine))))
      .child(v_flex().absolute().top(0).left(0).w_full()
        .children(Array.from({ length: 80 }, () => div().h(24).w_full().flex_none().border_t(1).border_color(C.gridLine))));
  }

  // Loop values are window pixels, as on_size_change reports them.
  sweep() {
    const height = this.height ?? 900;
    return div().absolute().left(0).top(0).w_full().h(1).bg(ahex(C.cyan, 0.35))
      .loop("top", draw(`sweep:${height}`, () => ({ from: 0, to: height, period: SWEEP_PERIOD, easing: "linear" })));
  }

  row(a, i) {
    const st = a.status;
    const retire = st === "idle" && Boolean(this.outdated?.has(a.address));
    const hot = st === "blocked";
    const ink = hot ? C.yellow : a.focused ? C.ice : st === "idle" ? C.dim : C.cyan;
    const name = [a.space_name, a.pane_name ?? a.program?.name ?? a.tab_name].filter(Boolean).join(" / ").toUpperCase();
    return v_flex().id(`unit-${a.address}`).mx(8).px(8).py(6).gap(4).cursor_pointer().border(1)
      .border_color(hot ? C.yellow : a.focused ? C.cyan : ahex(C.void, 0))
      .bg(hot ? C.yellowBg : a.focused ? ahex(C.glassOn, 0.9) : ahex(C.bg, 0.6))
      .hover((s) => s.border_color(hot ? C.yellow : C.gridHi))
      .when(hot, (el) => el.loop("opacity", pulse(a.address)))
      .on_click(() => run("pane.focus", { pane: a.pane }))
      .child(h_flex().gap(8).items_center()
        .child(circled(i + 1, hot ? C.yellow : a.focused ? C.cyan : C.gridHi))
        .child(div().flex_1().min_w(0).truncate().font_family(HEAD).text_size(13).text_color(ink).child(name))
        .child(div().flex_none().font_family(MONO).text_size(10).text_color(hot ? C.yellow : C.dim).child(serial(a))))
      .child(h_flex().gap(10).items_center().pl(26)
        .child(trace(`${a.address}:${st}`, st === "working", hot ? C.yellow : st === "working" ? C.cyan : C.gridHi))
        .child(retire ? retirePill() : div().flex_1().min_w(0).truncate().font_family(MONO).text_size(10)
            .text_color(hot ? C.yellow : st === "done" ? C.yellow : st === "idle" ? C.dim : C.cyan).child(WORD[st] ?? "")));
  }

  render() {
    const list = [...agents()].sort((x, y) => (RANK[x.status] ?? 9) - (RANK[y.status] ?? 9));
    setAgentOrder(list.map((a) => a.address));
    this.outdated = new Set(shared("claude-restart.outdated") ?? []);
    const count = (s) => list.filter((a) => a.status === s).length;
    const off = count("blocked");
    return div().id("telemetry-screen").size_full().relative().overflow_hidden().bg(C.bg)
      .on_size_change((size, cx) => { if (Math.round(size.height) !== this.height) { this.height = Math.round(size.height); cx.notify(); } })
      .child(this.grid())
      .child(this.sweep())
      .child(v_flex().absolute().top(0).left(0).size_full().py(10).gap(8)
        .child(h_flex().flex_none().px(12).items_center().gap(8)
          .child(div().font_family(MONO).text_size(13).text_color(C.cyan).child("TELEMETRY"))
          .child(div().flex_1().font_family(MONO).text_size(10).text_color(C.dim).child("UNIT MONITOR"))
          .child(div().w(7).h(7).rounded(4).bg(off ? C.yellow : C.cyan).loop("opacity", draw(`link:${off > 0}`, () => ({ from: rnd(0.1, 0.3), to: 1, period: off ? rint(450, 750) : rint(1400, 2400) }))))
          .child(div().font_family(MONO).text_size(11).text_color(C.dim).child("LINK")))
        .child(div().flex_none().mx(12).h(0).border_t(1).border_color(C.grid))
        .child(v_flex().id("units").flex_1().min_h(0).gap(4).overflow_y_scrollbar()
          .children(list.map((a, i) => this.row(a, i)))
          .when(!list.length, (el) => el.child(div().px(12).py(8).font_family(MONO).text_size(11).text_color(C.dim).child("NO UNITS ON LINK"))))
        .child(div().flex_none().mx(12).h(0).border_t(1).border_color(C.grid))
        .child(h_flex().flex_none().px(12).gap(10).font_family(MONO).text_size(11).text_color(C.dim)
          .child(`UNITS ${two(list.length)}`)
          .child(`ENGAGED ${two(count("working"))}`)
          .child(div().text_color(off ? C.yellow : C.dim).when(off > 0, (el) => el.loop("opacity", pulse("off"))).child(`CAUTION ${two(off)}`))));
  }
}
