// Blade Runner 2050 pane header for the `BladeRunner-2050` layout: a sector readout from the
// spinner console's teal HUD.
//   [⟋] CLAUDE CODE  ~/dev/herdr-config  SEC 0224·0176  |||||||||||||  ◆ ENGAGED  [SPLIT →][FULL][ENHANCE][✕]
// The sector is the pane's own, read from its id. Focused: ice title, cyan glyph and a cyan
// underline; otherwise dim teal. Blocked: yellow, pulsing (caution).
// Props from the app: { pane, terminal }. Click: focus the pane.

import { View, div, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { panes, props, run, home, shared } from "herdr";

const C = { void: "#020a0c", glassOn: "#082630", grid: "#0d3940", gridHi: "#17616b", dim: "#3f9aa4", cyan: "#5fe3ea",
  ice: "#d2fcff", yellow: "#f4d23c" };
const HEAD = "Barlow";
const MONO = "Share Tech Mono";
const WORD = { working: "ENGAGED", blocked: "△ CAUTION", done: "COMPLETE", idle: "STANDBY" };
const PULSE = { from: 0.3, to: 1, period: 1000 };
const SEEK = ["◇", "◈", "◆", "◈"];
const rint = (a, b) => Math.round(a + Math.random() * (b - a));
// Random paces: each element draws its numbers once per key and keeps them (a loop whose
// numbers changed on every redraw would restart). Keys include the status, so each new
// spell of work or wait draws again.
const drawn = new Map();
const draw = (key, make) => {
  if (!drawn.has(key)) { if (drawn.size > 400) drawn.clear(); drawn.set(key, make()); }
  return drawn.get(key);
};
const pulse = (key) => draw(`pulse:${key}`, () => ({ ...PULSE, period: rint(700, 1400) }));
const four = (n) => String(n).padStart(4, "0");

function folder(cwd) {
  if (!cwd) return "";
  const h = home();
  return cwd === h ? "~" : cwd.startsWith(h + "/") ? "~" + cwd.slice(h.length) : cwd;
}
function sector(id) {
  let h = 2166136261;
  for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  h >>>= 0;
  return `SEC ${four(h % 512)}·${four((h >>> 9) % 512)}`;
}
// A tick ruler filling the gap: a long tick every fifth, clipped where it doesn't fit.
const ruler = (color) => h_flex().flex_1().min_w(10).h(7).items_end().justify_between().overflow_hidden()
  .children(Array.from({ length: 80 }, (_, i) => div().w(1).flex_none().h(i % 5 === 0 ? 7 : 3).bg(color)));

export default class BladeRunner2050Pane extends View {
  init() { this.width = 0; }

  render() {
    const p = panes().find((x) => x.pane === props()?.pane);
    if (!p) return div();
    // A name someone gave the pane (pane.rename) comes first, as in Herdr's own pane header.
    const name = p.name || ((p.program?.agent || p.program?.shell) && p.program.name) || p.title || p.program?.name || "shell";
    const st = p.status;
    const pane = p.pane;
    const lit = p.focused;
    const roomy = this.width === 0 || this.width > 560;
    // The buttons stay until the pane is very thin; the name and folder truncate first (2026-12-09).
    const keysFit = this.width === 0 || this.width > 300;
    // FULL: the fullscreen mod's toggle (F11), for this pane: focus it first, so a split tab zooms it.
    const full = Boolean((shared("fullscreen.state") ?? {})[shared("layout")]);
    const toggleFull = () => { run("pane.focus", { pane }); run("fullscreen.toggle"); };
    const key = (id, label, command, args) => div().id(id).h(18).px(6).flex_none().flex().items_center().border(1).border_color(C.grid)
      .font_family(MONO).text_color(lit ? C.dim : C.gridHi).text_size(10).cursor_pointer()
      .hover((s) => s.border_color(C.cyan).text_color(C.ice).bg(C.glassOn))
      .on_click((_e, cx) => { cx.stop_propagation(); if (typeof command === "function") command(); else run(command, args); })
      .child(label);
    return h_flex().id(`pane-head-${pane}`).size_full().px(8).gap(10).items_center().bg(C.void)
      .border_b(1).border_color(lit ? C.cyan : C.grid)
      .on_size_change((size, cx) => { if (Math.abs(size.width - this.width) > 1) { this.width = size.width; cx.notify(); } })
      .on_click(() => run("pane.focus", { pane }))
      .child(h_flex().flex_shrink(1).min_w(0).gap(7).items_center()
        .child(svg("mods/bladerunner2050-header/glyph.svg").w(15).h(15).flex_none().text_color(lit ? C.cyan : C.gridHi))
        .child(div().min_w(0).max_w(240).truncate().font_family(HEAD).font_weight(lit ? 400 : 300).text_size(13)
          .text_color(lit ? C.ice : C.dim).child(name.toUpperCase())))
      .child(div().flex_shrink(1).min_w(0).max_w(360).truncate().font_family(MONO).text_size(11)
        .text_color(lit ? C.cyan : C.gridHi).child(folder(p.cwd)))
      .when(roomy, (el) => el.child(div().flex_none().font_family(MONO).text_size(10).text_color(lit ? C.dim : C.gridHi).child(sector(pane))))
      .child(ruler(lit ? C.gridHi : C.grid))
      .when(Boolean(WORD[st]), (el) => el.child(h_flex().flex_none().gap(6).items_center().font_family(MONO).text_size(10)
        .text_color(st === "blocked" || st === "done" ? C.yellow : lit ? C.cyan : C.dim)
        .when(st === "blocked", (e) => e.loop("opacity", pulse(pane)))
        .when(st === "working", (e) => e.child(div().frames(SEEK, draw(`seek:${pane}`, () => rint(160, 300)))))
        .child(WORD[st])))
      .when(keysFit, (el) => el
        .child(key(`ph-s-${pane}`, "SPLIT →", "pane.split", { pane, direction: "right" }))
        .child(key(`ph-f-${pane}`, full ? "EXIT FULL" : "FULL", toggleFull))
        .child(key(`ph-z-${pane}`, p.zoomed ? "PULL BACK" : "ENHANCE", "pane.zoom", { pane }))
        .child(key(`ph-x-${pane}`, "✕", "pane.close", { pane })));
  }
}
