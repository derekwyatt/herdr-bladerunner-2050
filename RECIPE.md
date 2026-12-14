# Blade Runner 2050

Herdr as the spinner's console in *Blade Runner 2049*'s teal diagnostic screens (set in 2050): teal glass
over a near-black gradient, cyan hairlines, tick rulers, circled channel numbers and live step graphs.
Your spaces are CHANNELS, your agents are UNITS, and yellow and red are the only warm lights: yellow
means an agent needs you. Type is Barlow for names and Share Tech Mono for readouts.

![Blade Runner 2050](preview.png)

## What you see

The window has 14 px padding and 10 px gaps over a vertical gradient (`#07262d` at the top to `#010507`,
angle 180). Every panel has a 1 px border (`#0f3a42` unless said) and 2 px corners. No title bar
(`titlebar: "none"`, traffic lights moved off-screen); the header strip drags the window. `ui_font` is
Barlow; `terminal_padding` is 14, 12. Layout colours: accent `#5fe3ea`, background and canvas
`#031013`, border `#0f3a42`, chrome `#020a0c`, hover `#082a31`, input `#165560`, popover and surface
`#041419`, selected `#0a3038`. Palette in the mods: void `#020a0c`, lit glass `#082630`, grid `#0d3940`,
grid-high `#17616b`, dim `#3f9aa4`, cyan `#5fe3ea`, ice `#d2fcff`, caution yellow `#f4d23c`.

- **Top, the header (84 px, `#020a0c`, border `#0d3940`, padding 8/18)** (`bladerunner2050-header`).
  Row one (32 px): a glyph, "HERDR" (Share Tech Mono 15), "SPINNER CONSOLE · 2050", the shown space's
  name centred in spaced capitals (Barlow light, 21), the machine name ("THIS COMPUTER" if none),
  and, when the window has buttons, MIN, MAX/RESTORE and ✕. Row two: a **◧ CHANNELS** key, the tabs,
  a **+**, a tick ruler, then the keys FILES, DIFF, MD, SKILLS, TIMELINE, STACK and **UNITS ◨**.
  A tab is a circled number and an upper-case name (Barlow 13, at most 220 px); the shown tab sits in
  a cyan box on lit glass.
- **Left, CHANNELS (290 px, 200 to 480, `#031115`)** (`bladerunner2050-spaces`): "CHANNELS", "SPINNER SYS"
  and the space count; under a hairline, a tick ruler down the left edge and one card per space: a circled
  number, the name, a status mark (◆ working, ✓ done, △ blocked), a 30 px step graph (28 columns drawn from
  the name, so the same name always gives the same graph; one yellow peak on the shown card), the tab count
  in Share Tech Mono 20 over TAB or TABS and "MACHINE · branch" ("LOCAL" with none). Last, **+  NEW CHANNEL**.
  The shown card is on lit glass with a cyan border; the others are inset and dim.
- **Centre, the terminals**: each pane has a 30 px header (`bladerunner2050-pane`, always shown, on
  `#020a0c`, underlined cyan when focused and `#0d3940` otherwise): the glyph, the program (or pane) name in
  capitals, the folder (`~/...`), a sector tag such as `SEC 0224·0176` (computed from the pane id; dropped
  below 560 px), a tick ruler, the status word, and keys SPLIT →, FULL, ENHANCE and ✕ (the keys go below
  300 px). Pane border `#0c2e34`, focus border 1 px `#5fe3ea`, radius 2, gap 10, `veil` 0.3, `lone: true`.
- **Side panel (hidden until opened, 368 px, min 280, `#041319`, padding 6)**: Herdr's Files or Changes, or
  the Markdown panel (md-review, 640 px).
- **SKILLS panel (400 px, 380 to 720)**: the skillsgate mod, hidden until the SKILLS key opens it.
- **Right, UNITS (310 px, 220 to 520, `#030f12`)** (`bladerunner2050-agents`): "TELEMETRY", "UNIT MONITOR" and
  a LINK dot over a faint 24 px grid with one cyan sweep line drifting down it (16 to 26 s a pass). One row
  per agent: a circled number, "SPACE / AGENT", a serial such as `CL6-37` (two letters of the program, three
  digits from the address), a 20-column step signal and the status word; at the foot "UNITS 04 · ENGAGED 01 ·
  CAUTION 01". With no agents: "NO UNITS ON LINK".
- **Bottom row (58 px)**: the readout strip (`bladerunner2050-status`, `#031115`, weight 1.6): a SIGNAL of 16
  live columns, then big two-digit readouts over circled marks: CHANNELS, UNITS, ENGAGED, CAUTION, MACHINES;
  at the right the palette key (its real binding, for example `Ctrl+Shift+P`), a △ and the clock (22 px) over the
  date as `dd.mm.2050` (the year is always 2050). Beside it, usage limits (`usage-limits`, weight 1.4, min 130),
  with `scale` 1.4 and `panelScale` 1.82.
- **Wake-up** (`bladerunner2050-boot`, full window, 6.4 s, first time this layout shows in an app run): POWER
  (0 to 1.6 s: a grid, HERDR fading up, "SPINNER CONSOLE · MODEL 2050"), DIAGNOSTIC (to 4.4 s: four panels of
  step graphs and rolling numerals, a blinking red block and △), NOMINAL (to 6.4 s: CHANNELS, UNITS, TELEMETRY LINK
  and CAUTION SYSTEM checks type in, then "ALL SYSTEMS NOMINAL").

## How it behaves

- **Agent status** everywhere: working is cyan (tab: a three-step signal; pane: ENGAGED with a turning ◇◈◆;
  unit row: a live step signal; space card: ◆ and a live graph), blocked is yellow and pulsing
  (tab: △; pane: △ CAUTION; unit row: yellow frame on `#1c1a06`; card: yellow border), done is yellow
  (tab: ✓; pane: COMPLETE; card: ✓), idle is dim teal (pane: STANDBY; unit row: a flat line and STANDBY).
  Each pulse and signal draws its own pace when the status begins.
- **Units order**: CAUTION first, then ENGAGED, COMPLETE, STANDBY. The agents mod also reports that order
  to Herdr (`setAgentOrder`). A click on a row focuses that agent's pane. An idle unit on an out-of-date
  Claude Code (claude-restart's list) shows a filled `#ff8a6a` RETIRE tag in place of STANDBY.
- **Blocked agent**: a MASTER CAUTION card (`bladerunner2050-alert`, 560 px, yellow frame, caution tape,
  a rolling scan line, a flickering title) floats top centre of the work area with "SPACE / AGENT" and OPEN,
  which focuses that pane (`pane.focus`); with several, "n UNITS HALTED · OPEN GOES TO THE FIRST".
- **Spaces**: click a card to show it, right-click for the space menu, drag any card to reorder (it lifts and
  follows the pointer, the others slide, a dashed slot shows the landing, the list scrolls near its edges;
  a space stays among its own machine's). + NEW CHANNEL runs `space.new`.
- **Tabs**: click to show, drag to reorder, double-click to rename, right-click for the menu, scroll over the
  header to switch (`tab.prev`, `tab.next`); + opens Herdr's new-tab menu. Each space remembers which side
  panel it had open, and at what width.
- **Header keys**: FILES, DIFF and MD toggle the side panel (MD at 640 px); SKILLS toggles the skills panel;
  TIMELINE opens or closes the Timeline pane in the shown tab and lights while one is open. A key is cyan
  on lit glass when on. CHANNELS and UNITS fold their columns away. STACK docks UNITS under CHANNELS in the
  left column (then the UNITS key sits beside CHANNELS); the mode is kept across restarts, and switching
  always shows UNITS.
- **Status strip**: CAUTION turns yellow and pulses above zero, as does the △. The palette key opens Herdr's
  palette (`app.palette`), or palette-nav if the option says so. The clock refreshes every 10 s.
- **Keys** (`keys.json`): Ctrl+Shift+M Markdown, Ctrl+Shift+B CHANNELS, Ctrl+Shift+A UNITS, Ctrl+Shift+D
  docking (this layout only); F11 fullscreen, Ctrl+Shift+Y previous space, Alt+Shift+M Timeline (global).
- **Unfocused window**: everything dims except the terminals and a shown Markdown panel (`focus-dim`).
- **Settings > Look** has this layout's options: which Markdown mod the panel shows (md-review, or
  markdown-panel), which palette the button opens (Herdr's, or palette-nav), and switches for usage limits,
  the SKILLS key, the TIMELINE key and the Claude restart pill (all on by default).

## Built from

- Layout `layouts/BladeRunner-2050.json`: root column (gradient, padding 14, gap 10) → `tabs` block
  (`bladerunner2050-header`, 84 px, `window_drag`) → `middle` row (not resizable): `sidebar` column
  (290, 200 to 480, gap 10, resizable, transparent divider) with `spaces` (weight 1.15, min 160,
  `bladerunner2050-spaces`) and a hidden `agents-docked` (weight 1, min 140, `bladerunner2050-agents`);
  `work-body` row (weight 1, gap 10) with `main` (the tab block, pane header `bladerunner2050-pane`),
  `panel` column (hidden; `panel-body` stack with `files`, `changes`, `markdown` → md-review and a hidden
  `markdown-local` → markdown-panel; active `files`) and `skillsgate-panel` column (`skillsgate`); a float
  `alert` (`bladerunner2050-alert`, top, centre); `monitor` column (310, 220 to 520, `#030f12`) with
  `agents` (`bladerunner2050-agents`) → `status-row` (58 px, gap 10): `status` (`bladerunner2050-status`,
  padding 0/16) and `usage-limits` (hidden at start; the option shows it; padding 0/14). Root floats:
  `focus-dim`, `space-swap` (bottom, end), `fullscreen` (bottom, start), `claude-restart` (top, centre,
  `props.look: "bladerunner2050"`). `link_handlers: ["link-router"]`. `preview` is
  `layouts/BladeRunner-2050.svg`.
- Options: `markdown` (choice; its `set` shows one Markdown block and hides the other), `palette` (choice,
  read by the status mod), `usage_limits` (switch; `set` shows or hides the block), `skillsgate` and
  `timeline` (switches read by the header), `claude_restart` (switch).
- Own mods (`place: "none"`): bladerunner2050-header (`glyph.svg`, `tabdrag.js`, Barlow and Share Tech Mono in
  `fonts/`), -spaces, -agents, -pane, -status, -alert, -boot (an overlay dialog, modal, frameless; the header
  opens it 60 ms after the first show; replay it with `mod.open --name bladerunner2050-boot`), plus
  focus-dim, fullscreen, space-swap, claude-restart (`helper.sh`, `rotate.svg`), timeline-toggle, link-router.
- Other people's mods, shipped unchanged except where NOTICE.md in `herdr-prometheus` says: md-review
  (Apache-2.0), over9k-prompts (the Timeline; MIT; its `mod.json` `place` is `"none"`), usage-limits (MIT),
  skillsgate (MIT). Barlow and Share Tech Mono are SIL OFL (`OFL-Barlow.txt` and `OFL-ShareTechMono.txt` beside them).
- Herdr's own mods it uses: files and changes (side panel), menu (space and tab right-click), new-menu (the +).
  The header's tab behaviour is copied from Herdr's tabs mod.
- `herdr` functions: `spaces`, `agents`, `panes`, `focused`, `layout`, `layoutOptions`, `run`, `openOverlay`,
  `closeOverlay`, `shared`/`setShared`, `window`, `machines`, `keys`, `setAgentOrder`, `nextCommand`.
  Commands: `layout.select`, `layout.show`, `layout.hide`, `layout.resize`, `layout.toggle`, `mod.open`,
  `app.palette`, `overlay.close`, `pane.focus`, `pane.split`, `pane.zoom`, `pane.close`, `tab.prev`, `tab.next`,
  `space.new`, `window.minimize`, `window.maximize`, `window.close`, `fullscreen.toggle`.
- Programs: claude-restart runs `sh` and `helper.sh`; link-router runs `sh` and the system opener;
  usage-limits, over9k-prompts and md-review run their own helper scripts (see their folders).
  `tools/install.sh` copies the package into a Herdr home.

## Watch out

- Barlow (the layout's `ui_font` and the mods' HEAD font) is a free DIN-style face standing in for Windows'
  Bahnschrift. It and Share Tech Mono load from `mods/bladerunner2050-header/fonts`, so keep that mod even if
  you replace the header: without it names fall back to Herdr's UI font.
- Questions (the `questions` mod, its own project: herdr-questions): the QUESTIONS key after the Timeline key
  toggles its window (`mod.open {name: "questions"}`, also Ctrl+Shift+Q), lights while shared
  `questions.shown` is true and shows the count from shared `questions.open`. A root float `questions`
  with `props.host` draws nothing and keeps that count current while the window is closed. The window
  takes this layout's look from the mod's own `LOOKS` table. The `questions` option (a switch) hides the
  key and stops the host; the float names the mod, so switch it off, never remove it. It runs `sh` and
  `python3`. Nothing is captured until the person presses Set up in the window, which adds a Stop hook
  to Claude Code's `settings.json`; its auto-answer switch, off at first, makes one Haiku call per turn.
- A hidden block may name a mod that is missing; a floating one may not (it shows an error box). So
  `claude-restart` is never removed: switch it off with the `claude_restart` option. That is also why the two
  Markdown blocks are swapped by an option's `set`, and why `usage-limits` starts hidden.
- The SKILLS and TIMELINE keys can't tell that their mod is gone: if you delete skillsgate or the Timeline
  mods, switch their keys off in Settings > Look.
- usage-limits here is the upstream one, so it draws its own look and ignores `props.look` (the layout still
  passes `"bladerunner2050"`); `scale`, `panelScale` and `hiddenWindows` are its own props.
- Install mod folders whole: a mod folder Herdr sees before its `mod.json` gets docked into the shown layout
  (`tools/install.sh` stages them beside the home and moves each in whole).
- The agents mod is used twice (`agents` and the hidden `agents-docked`); only one is shown at a time.
- The year on the status strip is fixed at 2050 and the machine count is at least 1; readouts cap at 99.
- The window decides `terminal_padding` and `terminal_opacity`; overlay layouts ignore their own.
- On Windows with WSL, `appHome()` is a Windows path: the mods that run scripts convert it to `/mnt/c/...`
  (see claude-restart and link-router).

## Done when

- `herdr-app check` passes for every folder in `mods/`.
- Switching to Blade Runner 2050 shows the header, CHANNELS, the terminals with headers, UNITS and the status
  strip with usage limits, and `herdr-app status` lists no errors.
- The wake-up plays once on the first show in an app run, a click or Esc skips it, and it does not replay on a
  later switch back.
- MD (or Ctrl+Shift+M) opens the side panel at 640 px with md-review; the key again closes it.
- CHANNELS (Ctrl+Shift+B) and UNITS (Ctrl+Shift+A) fold their columns; STACK (Ctrl+Shift+D) puts UNITS under
  CHANNELS and shows it if hidden.
- With the usage-limits mod deleted, the layout still loads with no errors and the block stays hidden; with the
  `markdown` option on `markdown-panel` and md-review deleted, MD opens markdown-panel instead.
- With the window unfocused, the terminals and the open Markdown panel stay lit and the rest dims.
- A blocked agent shows the MASTER CAUTION card, a yellow pulsing △ on its tab and CAUTION above zero in the
  strip; OPEN focuses it.
