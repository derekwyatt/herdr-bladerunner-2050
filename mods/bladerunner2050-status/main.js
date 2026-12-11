// Blade Runner 2050 status bar for the `BladeRunner-2050` layout: the readout strip along the
// bottom of the teal 2049 diagnostic HUD, big numerals over circled marks.
//   SIGNAL ▂▅▃▆▂▃  |  CHANNELS   UNITS    ENGAGED   CAUTION   MACHINES     CTRL+SHIFT+P  △  14:22
//                  |  03 ①     04 ②    01 ③     00 ④     02 ⑤                       24.11.2050
// The signal's steps run natively. CAUTION turns yellow and pulses above zero, and so does the
// master caution triangle. The date shows this year as 2050, the layout's conceit.

import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { spaces, agents, machines, run, window, keys, shared, layoutOptions } from "herdr";
// Local: the palette is palette-nav (Herdr's palette with ctrl+n / ctrl+p), as ctrl+shift+p opens it.
// A press while it's open dismisses it (its heartbeat is fresh): don't open it again.
const openPalette = () => {
  // The layout's "palette" option: Herdr's own palette unless palette-nav is chosen.
  if (layoutOptions().palette !== "palette-nav") { run("app.palette"); return; }
  const alive = shared("palette-nav.alive");
  if (alive && Date.now() - alive.at < 700) run("overlay.close", { id: alive.overlay });
  else run("mod.open", { name: "palette-nav" });
};


const C = { void: "#020a0c", grid: "#0d3940", gridHi: "#17616b", dim: "#3f9aa4", cyan: "#5fe3ea", ice: "#d2fcff",
  yellow: "#f4d23c", yellowDim: "#5a4f17" };
const HEAD = "Barlow";
const MONO = "Share Tech Mono";
const PULSE = { from: 0.3, to: 1, period: 1000 };
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.round(rnd(a, b));
const ahex = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, "0");
const two = (n) => String(n).padStart(2, "0");
const clock = () => { const d = new Date(); return `${two(d.getHours())}:${two(d.getMinutes())}`; };
const today = () => { const d = new Date(); return `${two(d.getDate())}.${two(d.getMonth() + 1)}.2050`; };
const circled = (n, color) => div().w(16).h(16).flex_none().rounded(8).border(1).border_color(color)
  .flex().items_center().justify_center().font_family(MONO).text_size(9).text_color(color).child(String(n));

// The signal: 16 abutting columns rising and falling at their own paces (drawn once per load).
const SIGNAL = Array.from({ length: 16 }, () => ({ from: rint(2, 6), to: rint(9, 22), period: rint(380, 1200),
  easing: Math.random() < 0.4 ? "linear" : "ease-in-out" }));
const PEAK = rint(0, 15);

export default class BladeRunner2050Status extends View {
  init(_props, cx) {
    this.time = clock();
    this.date = today();
    this.pulse = { ...PULSE, period: rint(750, 1300) };
    cx.timer.every(10000, (cx) => {
      if (window()?.visible === false) return;
      const now = clock();
      if (now !== this.time) { this.time = now; this.date = today(); cx.notify(); }
    });
  }

  // The palette key as actually bound, not a hardcoded one.
  hint() {
    const mac = window()?.platform === "macos";
    const mod = { cmd: mac ? "⌘" : "Ctrl+", ctrl: mac ? "⌃" : "Ctrl+", shift: mac ? "⇧" : "Shift+", alt: mac ? "⌥" : "Alt+", option: mac ? "⌥" : "Alt+" };
    const b = keys().find((k) => k.section === "global" && k.action === "app.palette");
    const parts = b && b.keys.endsWith("--") ? [...b.keys.slice(0, -2).split("-"), "-"] : b?.keys.split("-");
    return parts ? parts.map((p) => mod[p.toLowerCase()] ?? p.toUpperCase()).join("") : "COMMANDS";
  }

  signal() {
    return h_flex().flex_none().gap(8).items_center()
      .child(div().font_family(MONO).text_size(10).text_color(C.dim).child("SIGNAL"))
      .child(h_flex().w(96).h(24).flex_none().items_end().border_b(1).border_color(C.gridHi)
        .children(SIGNAL.map((spec, k) => div().w(6).flex_none().border_t(1).border_color(k === PEAK ? C.yellow : C.cyan)
          .bg(ahex(C.cyan, 0.16)).loop("height", spec))));
  }

  readout(i, label, n, color, pulse = false) {
    return v_flex().flex_none().gap(2)
      .when(pulse, (el) => el.loop("opacity", this.pulse))
      .child(div().font_family(MONO).text_size(9).text_color(color === C.yellow ? C.yellow : C.dim).child(label))
      .child(h_flex().gap(6).items_center()
        .child(div().font_family(MONO).text_size(22).line_height(1).text_color(color).child(two(Math.min(n, 99))))
        .child(circled(i, color === C.yellow ? C.yellow : C.gridHi)));
  }

  render() {
    const list = agents();
    const off = list.filter((a) => a.status === "blocked").length;
    const active = list.filter((a) => a.status === "working").length;
    const machineCount = (machines() ?? []).filter((m) => !m.temporary).length || 1;
    return h_flex().size_full().gap(20).items_center().whitespace_nowrap()
      .child(this.signal())
      .child(div().w(1).h(30).flex_none().bg(C.grid))
      .child(this.readout(1, "CHANNELS", spaces().length, C.cyan))
      .child(this.readout(2, "UNITS", list.length, C.cyan))
      .child(this.readout(3, "ENGAGED", active, C.ice))
      .child(this.readout(4, "CAUTION", off, off ? C.yellow : C.cyan, off > 0))
      .child(this.readout(5, "MACHINES", machineCount, C.dim))
      .child(div().flex_1())
      .child(div().id("palette").h(20).px(6).flex_none().flex().items_center().border(1).border_color(C.grid)
        .font_family(MONO).text_size(10).text_color(C.dim).cursor_pointer().hover((s) => s.border_color(C.cyan).text_color(C.ice))
        .on_click(() => openPalette()).child(this.hint()))
      // The master caution triangle, as in the HUD's bottom-right corner.
      .child(div().flex_none().text_size(20).line_height(1).text_color(off ? C.yellow : C.yellowDim)
        .when(off > 0, (el) => el.loop("opacity", this.pulse)).child("△"))
      .child(v_flex().flex_none().items_end()
        .child(div().font_family(MONO).text_size(22).line_height(1).text_color(C.ice).child(this.time))
        .child(div().font_family(MONO).text_size(10).text_color(C.dim).child(this.date)));
  }
}
