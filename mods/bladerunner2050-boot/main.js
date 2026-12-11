// Blade Runner 2050 wake-up: a full-window dialog the header opens once per app run. The
// spinner console powering up, in the teal of the 2049 diagnostic HUD. Three stages, 6.4 s:
//   1 POWER       0.0–1.6 s  a teal grid; HERDR fades up with SPINNER CONSOLE · MODEL 2050
//   2 DIAGNOSTIC  1.6–4.4 s  four channel panels: step graphs running, numerals rolling,
//                            tick rulers either side, the caution triangle blinking dark
//   3 NOMINAL     4.4–6.4 s  the checks type in, ALL SYSTEMS NOMINAL stamped
// Then it closes itself. A click or Esc skips it. Replay it: `herdr-app do mod.open --name bladerunner2050-boot`. The stage changes are one-shot timers;
// the typing, graphs and numerals are native animations.

import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { props, closeOverlay, spaces, agents } from "herdr";

const C = { void: "#020a0c", bg: "#030f12", glass: "#041419", gridLine: "#082228", grid: "#0d3940", gridHi: "#17616b",
  dim: "#3f9aa4", cyan: "#5fe3ea", ice: "#d2fcff", yellow: "#f4d23c", red: "#ff3b3b" };
const HEAD = "Barlow";
const MONO = "Share Tech Mono";
const STAGES = [1600, 4400, 6400];
const rint = (a, b) => Math.round(a + Math.random() * (b - a));
const ahex = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, "0");
const spread = (s) => [...String(s)].map((ch) => (ch === " " ? "  " : ch)).join(" ");
const two = (n) => String(n).padStart(2, "0");

// A line that types in after `wait` ms, a letter every 30 ms, then holds.
function typed(text, wait) {
  const out = Array.from({ length: Math.round(wait / 30) }, () => "");
  for (let i = 1; i <= text.length; i++) out.push(text.slice(0, i));
  for (let i = 0; i < 200; i++) out.push(text);
  return out;
}
// Numerals rolling: random two-digit readings, then settling on `final`.
const rolling = (final) => [...Array.from({ length: 24 }, () => two(rint(0, 99))), ...Array.from({ length: 60 }, () => final)];

// The graph area's height, logical px; loop heights are window px (zoom ≤ 1 keeps them inside).
const GRAPH_H = 260;
const LABELS = [["ENGINE SEC", "C-ENGINE"], ["ENGINE ALT", "THRUST"], ["GRAV LIFT", "C-ENGINE"], ["NAV ALT", "VECTOR"]];

export default class BladeRunner2050Boot extends View {
  init(_props, cx) {
    this.stage = 0;
    STAGES.forEach((ms, i) => cx.timer.after(ms, (cx) => {
      if (i === STAGES.length - 1) return this.close();
      this.stage = i + 1;
      cx.notify();
    }));
    this.handle = cx.focus_handle();
    cx.timer.after(30, () => this.handle.focus());
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    closeOverlay(props().overlay);
  }

  grid() {
    return div().absolute().top(0).left(0).size_full().overflow_hidden()
      .child(h_flex().absolute().top(0).left(0).h_full()
        .children(Array.from({ length: 120 }, () => div().w(32).h_full().flex_none().border_l(1).border_color(C.gridLine))))
      .child(v_flex().absolute().top(0).left(0).w_full()
        .children(Array.from({ length: 70 }, () => div().h(32).w_full().flex_none().border_t(1).border_color(C.gridLine))));
  }

  vruler(n) {
    return v_flex().w(12).h_full().flex_none().justify_between().overflow_hidden()
      .children(Array.from({ length: n }, (_, i) => div().h(1).flex_none().w(i % 5 === 0 ? 12 : 6).bg(i % 5 === 0 ? C.gridHi : C.grid)));
  }

  power() {
    return v_flex().size_full().items_center().justify_center().gap(16)
      .child(div().font_family(MONO).text_size(56).text_color(C.ice)
        .loop("opacity", { from: 0.2, to: 1, period: 3200, easing: "ease-out" }).child(spread("HERDR")))
      .child(div().w(320).h(0).border_t(1).border_color(C.gridHi))
      .child(div().font_family(MONO).text_size(16).text_color(C.cyan).child(spread("SPINNER CONSOLE · MODEL 2050")));
  }

  panel(i) {
    const cols = Array.from({ length: 30 }, () => ({ from: rint(20, 90), to: rint(110, 200), period: rint(500, 1700) }));
    const peak = rint(0, 29);
    const [a, b] = LABELS[i];
    return v_flex().flex_1().min_w(0).border(1).border_color(C.gridHi).bg(ahex(C.glass, 0.85))
      .child(h_flex().px(10).py(6).justify_between().font_family(MONO).text_size(11).text_color(C.dim)
        .child(`TVE ${two(i + 1)}`).child(div().text_color(C.cyan).child(a)))
      .child(div().relative().h(GRAPH_H).flex_none().overflow_hidden().border_t(1).border_b(1).border_color(C.grid)
        .children([0.25, 0.5, 0.75].map((f) => div().absolute().left(0).w_full().h(0).border_t(1).border_color(C.gridLine).top(Math.round(f * GRAPH_H))))
        .child(h_flex().absolute().left(0).bottom(0).size_full().items_end()
          .children(cols.map((spec, k) => div().flex_1().border_t(1).border_color(k === peak ? C.yellow : C.cyan)
            .bg(ahex(C.cyan, 0.12)).loop("height", spec)))))
      .child(h_flex().px(10).py(8).gap(10).items_center()
        .child(div().font_family(MONO).text_size(34).line_height(1).text_color(C.ice).frames(rolling(two(rint(10, 99))), 60))
        .child(div().w(22).h(22).rounded(11).border(1).border_color(C.yellow).flex().items_center().justify_center()
          .font_family(MONO).text_size(11).text_color(C.yellow).child(String(i + 1)))
        .child(v_flex().font_family(MONO).text_size(10).text_color(C.dim)
          .child(b).child(div().text_color(C.cyan).frames(rolling(String(rint(20000, 29999))), 60))));
  }

  diagnostic() {
    return v_flex().size_full().px(48).py(40).gap(18).justify_center()
      .child(h_flex().justify_between().items_center()
        .child(h_flex().gap(12).items_center()
          .child(div().w(22).h(22).border(1).border_color(C.cyan))
          .child(div().font_family(MONO).text_size(16).text_color(C.cyan).child("SYSTEM DIAGNOSTIC")))
        .child(div().w(40).h(16).border(1).border_color(C.red).bg(C.red).loop("opacity", { from: 0.25, to: 1, period: 600 })))
      .child(h_flex().h(GRAPH_H + 90).flex_none().gap(10)
        .child(this.vruler(41))
        .children([0, 1, 2, 3].map((i) => this.panel(i)))
        .child(this.vruler(41)))
      .child(h_flex().justify_between().items_center()
        .child(div().font_family(MONO).text_size(12).text_color(C.dim).frames(typed("CALIBRATING CHANNELS · TELEMETRY LINK · SPINNER SYS", 200), 30))
        .child(div().text_size(26).text_color(C.yellow).loop("opacity", { from: 0.15, to: 1, period: 500 }).child("△")));
  }

  nominal() {
    const sp = spaces().length, ag = agents().length;
    const check = (label, wait) => div().h(24).font_family(MONO).text_size(16).text_color(C.cyan).frames(typed(label, wait), 30);
    return v_flex().size_full().items_center().justify_center().gap(28)
      .child(v_flex().w(560).gap(6)
        .child(check(`CHANNELS ${two(sp)} ............................ OK`, 0))
        .child(check(`UNITS ${two(ag)} ............................... OK`, 350))
        .child(check("TELEMETRY LINK ........................... OK", 700))
        .child(check("CAUTION SYSTEM ........................... OK", 1050)))
      .child(div().px(22).py(8).border(2).border_color(C.cyan).bg(ahex(C.cyan, 0.08)).font_family(MONO).text_size(24).text_color(C.ice)
        .child(spread("ALL SYSTEMS NOMINAL")))
      .child(div().font_family(MONO).text_size(12).text_color(C.dim).loop("opacity", { from: 0.2, to: 1, period: 700 })
        .child("▸ OPENING LAYOUT BLADE RUNNER 2050"));
  }

  render() {
    const screen = [() => this.power(), () => this.diagnostic(), () => this.nominal()][this.stage]();
    return div().id("bladerunner2050-boot").relative().size_full().bg(C.bg).cursor_pointer()
      .track_focus(this.handle)
      .on_key_down((e) => { if (e.key === "escape") this.close(); })
      .on_click(() => this.close())
      .child(this.grid())
      .child(div().absolute().top(0).left(0).size_full().child(screen));
  }
}
