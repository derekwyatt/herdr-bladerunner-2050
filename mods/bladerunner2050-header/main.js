// Blade Runner 2050 header for the `BladeRunner-2050` layout: the spinner's console, after the
// teal diagnostic HUDs Territory Studio drew for Blade Runner 2049. Teal glass, cyan hairlines,
// tick rulers, circled channel numbers; yellow and red are the only warm lights.
//   [⟋] HERDR  SPINNER CONSOLE         H E R D R - C O N F I G        WSL  [▮▮]
//   [◧ CHANNELS] (01) CLAUDE CODE ▂▅▃  (02) ZSH  (03) REVIEW △  +  |||||||||||  FILES DIFF MD  [UNITS ◨]
// A tab is a circled number and a name; the shown one sits in a cyan box. Working tabs run a
// small step signal, done ones a yellow ✓, blocked ones a pulsing yellow △ (caution).
// Behavior kept from `tabs`: drag to reorder, double-click to rename, right-click menu,
// scroll to switch, per-space side panel memory. CHANNELS and UNITS fold away the spaces and the
// agents. STACK docks them two ways: split (channels left, units right) or stacked (both in the
// left column). It also opens the wake-up diagnostic (bladerunner2050-boot) the first time this
// layout shows in an app run.

import { View, div, svg } from "gpui-kit";
import { h_flex, v_flex, ScrollHandle } from "gpui-base";
import { spaces, panes, agents, run, openOverlay, window, shared, setShared, layout, nextCommand, focused, layoutOptions } from "herdr";
import { TabDrag } from "./tabdrag.js";

const C = { void: "#020a0c", glassOn: "#082630", grid: "#0d3940", gridHi: "#17616b", dim: "#3f9aa4", cyan: "#5fe3ea",
  ice: "#d2fcff", yellow: "#f4d23c", red: "#ff3b3b", redBg: "#2a0808" };
const HEAD = "Barlow";
const MONO = "Share Tech Mono";
const PULSE = { from: 0.3, to: 1, period: 1000 };
const SIGNAL = ["▂▃▅", "▃▅▂", "▅▂▆", "▂▆▃", "▆▃▂", "▃▂▅"];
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
const two = (n) => String(n).padStart(2, "0");
const spread = (s) => [...String(s)].map((ch) => (ch === " " ? "  " : ch)).join(" ");

// A circled number, as on the HUD's readouts.
const circled = (n, color, fill = null) => div().w(18).h(18).flex_none().rounded(9).border(1).border_color(color)
  .when(Boolean(fill), (el) => el.bg(fill))
  .flex().items_center().justify_center().font_family(MONO).text_size(10).text_color(color).child(two(n));
// A tick ruler: a long tick every fifth. It fills its width and clips what doesn't fit.
const ruler = (n, color, tall = 8) => h_flex().flex_1().min_w(10).h(tall).items_end().justify_between().overflow_hidden()
  .children(Array.from({ length: n }, (_, i) => div().w(1).flex_none().h(i % 5 === 0 ? tall : Math.ceil(tall / 2)).bg(color)));

// Side panel widths: Markdown reads better wide.
const PANEL_PX = { files: 368, changes: 368, markdown: 640, "markdown-local": 640 };
// The side panel's Markdown block: the layout's "markdown" option picks md-review ("markdown", the
// standard one) or markdown-panel ("markdown-local"); the other one stays hidden, so its mod may be missing.
const mdChild = () => (layoutOptions().markdown === "markdown-panel" ? "markdown-local" : "markdown");
// Add-on keys (layout options, on unless switched off in Settings > Look).
const addOn = (key) => layoutOptions()[key] !== false;
// px: the width this space keeps for the panel (syncPanel); else the panel's usual width.
const showPanel = (id, px) => {
  run("layout.select", { stack: "panel-body", child: id });
  run("layout.resize", { id: "panel", px: px ?? PANEL_PX[id] ?? 368 });
  run("layout.show", { id: "panel" });
};
function find(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) {
    const found = find(child, id);
    if (found) return found;
  }
  return null;
}
// Docking. Split: the "sidebar" column holds CHANNELS, the "monitor" column UNITS. Stacked:
// "monitor" stays hidden and "sidebar" holds CHANNELS over "agents-docked", a second UNITS.
// The mode is kept in shared state (saved across restarts); what's shown lives in the nodes.
const DOCK = "bladerunner2050.dock";
const dockMode = () => (shared(DOCK) === "stacked" ? "stacked" : "split");
const isShown = (root, id) => { const n = find(root, id); return Boolean(n && !n.hidden); };
const shownNow = (root, mode) => (mode === "stacked"
  ? { index: isShown(root, "sidebar") && isShown(root, "spaces"), lapd: isShown(root, "sidebar") && isShown(root, "agents-docked") }
  : { index: isShown(root, "sidebar"), lapd: isShown(root, "monitor") });
const set = (id, on) => run(on ? "layout.show" : "layout.hide", { id });
const place = (mode, { index, lapd }) => {
  if (mode === "stacked") {
    set("monitor", false); set("spaces", index); set("agents-docked", lapd); set("sidebar", index || lapd);
  } else {
    set("agents-docked", false); set("spaces", true); set("sidebar", index); set("monitor", lapd);
  }
};
const toggleSide = (which) => {
  const mode = dockMode(), s = shownNow(layout(), mode);
  place(mode, { ...s, [which]: !s[which] });
};
const switchDock = () => {
  if (!find(layout(), "agents-docked")) return;
  const mode = dockMode(), next = mode === "split" ? "stacked" : "split";
  const s = shownNow(layout(), mode);
  setShared(DOCK, next);
  // Switching shows UNITS if it was hidden, so the switch is never invisible.
  place(next, { index: s.index, lapd: true });
};

const toggleMarkdown = () => {
  const root = layout(), panel = find(root, "panel"), body = find(root, "panel-body");
  if (panel && !panel.hidden && body?.active === mdChild()) run("layout.hide", { id: "panel" });
  else showPanel(mdChild());
};

// The Timeline (over9k-prompts) as a pane in the shown tab: the TIMELINE key lights while one is
// open, and timeline-toggle opens or closes it.
const timelineOn = () => {
  const f = focused();
  return Boolean(f?.tab && panes().some((p) => p.tab === f.tab && p.mod === "over9k-prompts"));
};
const toggleTimeline = () => run("mod.open", { name: "timeline-toggle" });

// The Questions window (the questions mod: what Claude asked in passing). Its key lights while the
// window is up and counts the open questions; the mod keeps both in shared state.
const questionsOn = () => shared("questions.shown") === true;
const questionsLabel = () => {
  const n = Number(shared("questions.open")) || 0;
  return n ? `QUESTIONS ${n}` : "QUESTIONS";
};
const toggleQuestions = () => run("mod.open", { name: "questions" });

export default class BladeRunner2050Header extends View {
  init(_props, cx) {
    this.tabdrag = new TabDrag(8); // dragging tabs to reorder them (tabdrag.js)
    this.scroll = ScrollHandle.new(); // keeps the shown tab in view as you cycle (as the shipped `tabs` does)
    this.panels = JSON.parse(localStorage.getItem("panels") ?? "{}");
    // The width each space keeps for each side panel: { space: { panel: px } }.
    try { this.sizes = JSON.parse(localStorage.getItem("panel-sizes") ?? "{}"); } catch { this.sizes = {}; }
    // Keys (keys.json, layout:BladeRunner-2050): ctrl-shift-m the Markdown panel,
    // ctrl-shift-b CHANNELS, ctrl-shift-a UNITS, ctrl-shift-d split/stacked docking.
    const COMMANDS = { markdown: toggleMarkdown, index: () => toggleSide("index"), lapd: () => toggleSide("lapd"), dock: switchDock };
    cx.spawn(async (cx) => { for (;;) { COMMANDS[await nextCommand()]?.(); cx.notify(); } });
    // The wake-up plays once per app run: the flag lives in the runtime's memory, so a file
    // save keeps it and a restart clears it.
    if (!globalThis.bladerunner2050Booted) {
      globalThis.bladerunner2050Booted = true;
      cx.timer.after(60, () => openOverlay({ mod: "bladerunner2050-boot", kind: "dialog", modal: true, frame: "none", width: 1, height: 1 }));
    }
  }

  // The side panel is remembered per space, as in Herdr's tab bar.
  syncPanel(space, panel, body, enabled) {
    if (!space || !panel) return;
    const now = panel.hidden ? null : body?.active ?? null;
    if (space.id !== this.space) {
      const first = this.space === undefined;
      this.space = space.id; this.pending = null;
      if (!(first && !(space.id in this.panels))) {
        const stored = this.panels[space.id] ?? null, want = enabled.includes(stored) ? stored : null;
        this.shownNow = want;
        if (want !== now) {
          this.pending = { want, until: Date.now() + 1000, px: want ? this.sizes[space.id]?.[want] ?? PANEL_PX[want] ?? 368 : null };
          if (want) showPanel(want, this.sizes[space.id]?.[want]);
          else run("layout.hide", { id: "panel" });
          return;
        }
        // The same panel is open in both spaces: give it this space's width.
        const mine = want ? this.sizes[space.id]?.[want] : null;
        if (mine && mine !== panel.size?.px) {
          this.pending = { want, until: Date.now() + 1000, px: mine };
          run("layout.resize", { id: "panel", px: mine });
          return;
        }
      }
    }
    if (this.pending) {
      const settling = this.pending.want !== now || (this.pending.px && this.pending.px !== panel.size?.px);
      if (settling && Date.now() < this.pending.until) return;
      this.pending = null;
    }
    // A panel just opened here by something that doesn't know this space's width for it (a rail
    // key, a link, a panel key of another mod): give it that width.
    const opened = now && now !== this.shownNow;
    this.shownNow = now;
    const kept = opened ? this.sizes[space.id]?.[now] : null;
    if (kept && panel.size?.px && Math.round(panel.size.px) !== kept) {
      this.pending = { want: now, until: Date.now() + 1000, px: kept };
      run("layout.resize", { id: "panel", px: kept });
      return;
    }
    // Settled in this space: note the open panel's width whenever it changes (a drag of its edge).
    const px = now ? Math.round(panel.size?.px ?? 0) : 0;
    if (px > 0 && this.sizes[space.id]?.[now] !== px) {
      this.sizes[space.id] = { ...this.sizes[space.id], [now]: px };
      localStorage.setItem("panel-sizes", JSON.stringify(this.sizes));
    }
    if (this.panels[space.id] === now) return;
    this.panels[space.id] = now;
    localStorage.setItem("panels", JSON.stringify(this.panels));
  }

  // A console key: a hairline box, lit cyan when on.
  key(id, label, action, on = false) {
    return div().id(id).h(20).px(7).flex_none().flex().items_center().border(1).border_color(on ? C.cyan : C.grid)
      .when(on, (el) => el.bg(C.glassOn))
      .font_family(MONO).text_size(11).text_color(on ? C.ice : C.dim).cursor_pointer()
      .hover((s) => s.border_color(C.cyan).text_color(C.ice))
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(action).child(label);
  }

  render() {
    const space = spaces().find((p) => p.active);
    const shown = this.tabdrag.arrange(space?.tabs ?? []);
    // Scroll the row so the shown tab stays in view when it changes (tab.next/prev, a click, a move).
    const active = shown.findIndex((c) => c.active);
    if (shown[active]?.id !== this.selected || active !== this.selectedIndex) {
      this.selected = shown[active]?.id; this.selectedIndex = active;
      if (active >= 0) this.scroll.scroll_to_item(active);
    }
    const reveal = (_size, cx) => { if (active >= 0) { this.scroll.scroll_to_item(active); cx.notify(); } };
    const w = window();
    const ps = panes();

    const item = (c, i) => {
      const program = ps.find((p) => p.tab === c.id && p.program?.agent)?.program ?? ps.find((p) => p.tab === c.id)?.program;
      const name = /^(tb)?\d+$/.test(c.name) ? program?.name ?? "Terminal" : c.name;
      const blocked = c.status === "blocked";
      const ink = blocked ? C.yellow : c.active ? C.ice : C.dim;
      return h_flex().id(`tab-${c.id}`).h(24).pl(3).pr(8).gap(7).flex_none().items_center().border(1)
        // A rename or status mark on this or an earlier tab can push the shown one out.
        .when(i <= active, (el) => el.on_size_change(reveal))
        .border_color(c.active ? (blocked ? C.yellow : C.cyan) : C.void).when(c.active, (el) => el.bg(C.glassOn))
        .text_color(ink).text_size(13).font_family(HEAD)
        .cursor_pointer().hover((s) => s.text_color(blocked ? C.yellow : C.ice).border_color(blocked ? C.yellow : C.gridHi))
        .when(blocked, (el) => el.loop("opacity", pulse(c.id)))
        .on_mouse_down("left", (e, cx) => this.tabdrag.press(c, shown, e, cx))
        .on_window_mouse_move((e) => this.tabdrag.see(c.id, e))
        .on_mouse_down("right", (_e, cx) => { cx.stop_propagation(); openOverlay({ mod: "menu", kind: "popup", width: 200, props: { tab: "tab", target: { id: c.id, space: space.id } } }); })
        .child(circled(i + 1, blocked ? C.yellow : c.active ? C.cyan : C.gridHi))
        .child(div().max_w(220).truncate().child((c.zoomed ? `${name} (zoom)` : name).toUpperCase()))
        .when(c.status === "working", (el) => el.child(div().w(22).font_family(MONO).text_size(11).text_color(C.cyan)
          .frames(SIGNAL, draw(`signal:${c.id}`, () => rint(110, 220)))))
        .when(c.status === "done", (el) => el.child(div().text_color(C.yellow).child("✓")))
        .when(blocked, (el) => el.child(div().text_size(11).text_color(C.yellow).child("△")));
    };

    const root = layout();
    const panel = find(root, "panel"), body = find(root, "panel-body");
    const skillsgate = find(root, "skillsgate-panel");
    // Channels (left) and units (right) fold away; ctrl-shift-b / ctrl-shift-a too.
    const mode = dockMode(), sides = shownNow(root, mode);
    const side = (which, label) => this.key(`side-${which}`, label, () => toggleSide(which), sides[which]);
    const enabled = [...(shared("workspace.panels") ?? ["files", "changes"]), mdChild()];
    this.syncPanel(space, panel, body, enabled);
    const panelKey = (id, label) => {
      const on = panel && !panel.hidden && body?.active === id;
      return this.key(`panel-${id}`, label, () => (on ? run("layout.hide", { id: "panel" }) : showPanel(id, this.sizes[space?.id]?.[id])), on);
    };

    return v_flex().size_full().min_w(0).justify_between()
      .on_scroll_wheel((e) => { if (Math.abs(e.delta.y) >= 1) run(e.delta.y > 0 ? "tab.prev" : "tab.next"); })
      .child(h_flex().h(32).gap(14).items_center().min_w(0)
        .child(svg("mods/bladerunner2050-header/glyph.svg").w(24).h(24).flex_none().text_color(C.cyan))
        .child(div().flex_none().font_family(MONO).text_size(15).text_color(C.ice).child("HERDR"))
        .child(div().flex_none().font_family(MONO).text_size(11).text_color(C.dim).child("SPINNER CONSOLE · 2050"))
        .child(h_flex().flex_1().min_w(0).justify_center()
          .child(div().truncate().font_family(HEAD).font_weight(300).text_size(21).text_color(C.ice)
            .child(spread((space?.name ?? "—").toUpperCase()))))
        .child(div().flex_none().font_family(MONO).text_size(11).text_color(C.dim)
          .child((space?.machine ?? "this computer").toUpperCase()))
        .when(Boolean(w?.buttons), (el) => el
          .child(this.key("minimize", "MIN", () => run("window.minimize")))
          .child(this.key("maximize", w.maximized ? "RESTORE" : "MAX", () => run("window.maximize")))
          .child(this.key("close-window", "✕", () => run("window.close")))))
      .child(h_flex().gap(10).items_center().min_w(0)
        .child(side("index", "◧ CHANNELS"))
        // Local change: the agents key sits on the side the agents are: beside CHANNELS when
        // stacked in the left column, at the far right when split into their own column.
        .when(mode === "stacked", (el) => el.child(side("lapd", "◧ UNITS")))
        .child(h_flex().id("tab-scroll").flex_1().min_w(0).items_center().gap(8).overflow_x_scrollbar().track_scroll(this.scroll)
            .on_size_change(reveal)
          // A press on a tab starts a drag; moves and the release are followed window-wide (tabdrag.js).
          .on_window_mouse_move((e, cx) => this.tabdrag.move(e, cx))
          .on_window_mouse_up("left", (_e, cx) => this.tabdrag.release(cx))
          .children(shown.map((c, i) => this.tabdrag.place(item(c, i), c.id)))
          .child(div().id("tab-new").h(22).w(22).flex_none().flex().items_center().justify_center().border(1).border_color(C.grid)
            .text_color(C.dim).text_size(14).cursor_pointer().hover((s) => s.text_color(C.ice).border_color(C.cyan))
            .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
            .on_click(() => openOverlay({ mod: "new-menu", kind: "popup", width: 250, height: 512 })).child("+"))
          .child(ruler(60, C.gridHi)))
        .when(enabled.includes("files"), (el) => el.child(panelKey("files", "FILES")))
        .when(enabled.includes("changes"), (el) => el.child(panelKey("changes", "DIFF")))
        .child(panelKey(mdChild(), "MD"))
        .when(Boolean(skillsgate) && addOn("skillsgate"), (el) => el.child(this.key("panel-skillsgate", "SKILLS",
          () => run("layout.toggle", { id: "skillsgate-panel" }), !skillsgate.hidden)))
        .when(addOn("timeline"), (el) => el.child(this.key("panel-timeline", "TIMELINE", toggleTimeline, timelineOn())))
        .when(addOn("questions"), (el) => el.child(this.key("questions", questionsLabel(), toggleQuestions, questionsOn())))
        .when(Boolean(find(root, "agents-docked")), (el) => el.child(this.key("dock", "STACK", switchDock, mode === "stacked")))
        .when(mode === "split", (el) => el.child(side("lapd", "UNITS ◨"))));
  }
}
