// Blade Runner 2050 alert for the `BladeRunner-2050` layout: the spinner console's master
// caution, floating over the work area only while an agent is blocked:
//   ▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯
//   △  M A S T E R   C A U T I O N  △
//   HERDR-CONFIG / CLAUDE CODE              [ OPEN ]
//   UNIT HALTED · AWAITING INPUT
// Teal glass with a yellow frame and caution tape; a yellow scan line rolls down it and the
// title flickers, at a new random pace each time it appears. OPEN focuses that agent's pane.

import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, run } from "herdr";

const C = { glass: "#041419", void: "#020a0c", grid: "#0d3940", dim: "#3f9aa4", cyan: "#5fe3ea", ice: "#d2fcff",
  yellow: "#f4d23c" };
const HEAD = "Barlow";
const MONO = "Share Tech Mono";
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.round(rnd(a, b));
// A new random look each time the alert appears: the scan line's speed and the title's flicker.
// Kept while it shows (a loop whose numbers changed on every redraw would restart).
const newLook = () => ({
  scan: { from: 8, to: 128, period: rint(1600, 3200), easing: Math.random() < 0.5 ? "linear" : "ease-in-out" },
  title: { from: rnd(0.35, 0.6), to: 1, period: rint(700, 1300) },
});
const spread = (s) => [...String(s)].map((ch) => (ch === " " ? "  " : ch)).join(" ");

export default class BladeRunner2050Alert extends View {
  render() {
    const blocked = agents().filter((a) => a.status === "blocked");
    if (!blocked.length) { this.look = null; return div(); }
    this.look ??= newLook();
    const look = this.look;
    const a = blocked[0];
    const n = blocked.length;
    const who = [a.space_name, a.pane_name ?? a.program?.name].filter(Boolean).join(" / ").toUpperCase();
    return div().relative().w(560).overflow_hidden().rounded(2).bg(C.glass).border(1).border_color(C.yellow)
      // Caution tape across the top.
      .child(h_flex().absolute().top(0).left(0).w_full().h(5).overflow_hidden()
        .children(Array.from({ length: 56 }, (_, i) => div().w(10).h_full().flex_none().bg(i % 2 ? C.void : C.yellow))))
      .child(div().absolute().left(0).w_full().h(1).bg(C.yellow).opacity(0.45).loop("top", look.scan))
      .child(v_flex().relative().px(18).pt(14).pb(12).gap(8)
        .child(h_flex().gap(10).items_center().justify_center()
          .child(div().text_size(13).text_color(C.yellow).child("△"))
          .child(div().font_family(MONO).text_size(13).text_color(C.yellow)
            .loop("opacity", look.title).child(spread("MASTER CAUTION")))
          .child(div().text_size(13).text_color(C.yellow).child("△")))
        .child(div().h(0).border_t(1).border_color(C.grid))
        .child(h_flex().gap(14).items_center()
          .child(div().flex_1().min_w(0).truncate().font_family(HEAD).font_weight(400).text_size(20).text_color(C.ice).child(who))
          .child(div().id("alert-open").h(26).px(16).flex_none().flex().items_center().border(1).border_color(C.yellow)
            .font_family(MONO).text_size(12).text_color(C.yellow).cursor_pointer()
            .hover((s) => s.bg(C.yellow).text_color(C.void))
            .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
            .on_click(() => run("pane.focus", { pane: a.pane }))
            .child(spread("OPEN"))))
        .child(div().font_family(MONO).text_size(10).text_color(C.dim)
          .child(n > 1 ? `${n} UNITS HALTED · OPEN GOES TO THE FIRST` : "UNIT HALTED · AWAITING INPUT")));
  }
}
