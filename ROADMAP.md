# RTD.com v3: Long-Term Roadmap

A ground-up rebuild of the Windows 95 portfolio site as a **pixel-perfect Win95
recreation**, verified against real Win95 screenshots. The new site lives in
`site/`; the old one (`client/`) stays until v3 launches.

---

## Where things stand

**Done and verified pixel for pixel against real Win95 captures:**

- Window frame, title bar (active/inactive), caption buttons and their symbols
- Menu bar and working drop-down menus (Notepad captures); right-click menu layout
- Taskbar: Start button (incl. logo), divider, grip, task buttons (both states), tray and clock
- Start menu: items, icons, banner, highlight, separator
- Desktop icons: 75px grid, labels, selection and focus states
- Font: "W95FA Grid", snapped to the pixel grid, with per-letter widths, left gaps and heights
  corrected to match real MS Sans Serif (`site/tools/pixel-font.py`)

**Working:**

- Window manager: drag (live or Win95 outline), 8-way resize, maximize, minimize, z-order, taskbar
- Display scaling with whole-pixel snapping (Display Properties)
- Start menu and menu focus rules (as checked in the emulator)
- All original content ported: My Story, My Music, My Tech, Let's Chat!, Web Work and its six
  projects, Todo, Doom and Quake readmes; DOOM runs via js-dos

**Known gaps:** see Phase 1.

---

## How we work

1. **Real Win95 is the reference.** Capture the emulator (copy.sh/v86, 1024×768) with macOS
   screenshots. **Zip the PNGs before uploading**: direct image uploads get shrunk and recompressed
   as lossy WebP. Exact 1× copies go in `site/reference/win95/`, which also lists every
   measurement so far.
2. **Measure, build, diff.** Each piece is rebuilt from measurements and checked with a pixel diff
   against the capture. Anything that can't be diffed (behaviour) is checked with scripted clicks.
3. **Re-run every earlier check** after changes to the font or shared styles.

---

## Phase 1: Polish the ported windows (next)

Case by case, window by window:

- [x] **Win95 scrollbars** (Chrome, Edge, Safari), from the Control Panel capture. Still to check against exact
      captures: pressed arrows, disabled state.
- [x] Each window's default size fits its content.
- [x] Start menu submenus and Display Properties match exact captures pixel for pixel.
- [ ] Sensible minimum sizes per window; decide which windows should be resizable.
- [ ] HOWDY image: 300px gives uneven 1.5× pixels at 1× scale. Choose between 200/400px, or re-export.
- [ ] Project windows are titled with project names (the old site titled them all "Web Work"). Confirm.
- [ ] Readme/Todo windows: render as a real Notepad (text area, word wrap, Notepad menus).
- [ ] Banners: re-export at true size from the PSDs, once found.

## Phase 2: Finish the shell

- [ ] **Keyboard:** Alt + underlined letter, arrow keys and Enter in menus; Alt+Tab-style switching (optional).
- [ ] Submenu open/close timing on hover (needs captures and timings).
- [ ] Clock: verify spacing with a 2-digit hour (e.g. "12:59 PM"); only "6:02 PM" measured so far.
- [ ] Right-click menu: verify against a real desktop right-click capture (arrow positions, width).
- [x] Display Properties dialog rebuilt against a real capture (tabs, buttons, slider, monitor picture).
      Left out so far: the title bar's "?" button.
- [ ] Tooltips (e.g. hovering the clock shows the date) against real captures.
- [ ] Desktop: drag icons to arrange them; rubber-band selection; double-click timing.
- [ ] Inactive-window menu bar and dialog states.
- [ ] Optional atmosphere: boot screen, startup sound (with a mute), "It's now safe to turn off your computer".

## Phase 3: Game platform (Doom, Quake and your own ports)

### Source of the games: the Raspberry ports

The games will come from [raspberry-doom](https://github.com/ryanthomasdonald/raspberry-doom) and
[raspberry-quake](https://github.com/ryanthomasdonald/raspberry-quake): `linuxdoom-1.10` and WinQuake's
software renderer, in C, with all hardware access behind a shared platform layer (`src/platform`).
**Those repos build their own web packages**; this site only consumes them.

**Recommended approach: WebAssembly via Emscripten, with a new "web" platform backend** (instead of
DRM/ALSA/evdev). No SDL and no emulator, so it runs at near-native speed (DOSBox emulation via
js-dos costs many times more CPU):

| Platform piece | Today (Pi) | Web backend |
| --- | --- | --- |
| `present_queue` / `pq_submit` | 8-bit frame + 256-colour palette to DRM | Upload the 8-bit frame as a WebGL2 texture; a tiny shader does the palette lookup and integer scaling (much less data per frame than converting to RGBA) |
| `audio` / `ra_mix` | ALSA pulls mixed samples | AudioWorklet pulls samples from `ra_mix` |
| `input` / `ri_poll` | evdev events | Keyboard events (`event.code` → evdev codes, so the existing key tables still work) + Pointer Lock for the mouse |
| `music` / `rm_*` (DOOM) | FluidSynth + soundfont | FluidSynth compiled to wasm (heavy: library plus a multi-MB soundfont), or a light OPL synth for the authentic DOS sound; decide per download budget |
| Files and saves | SD card / boot partition | Fetch WAD/PAK files into the in-memory filesystem; saves and settings in IndexedDB |
| Main loop | blocking `while(1)` / present thread | One frame per `requestAnimationFrame` (refactor the loop into a per-frame step; avoid Asyncify's size and speed cost) |

- **Threads:** both engines are single-threaded at heart. Keep the web build single-threaded:
  multithreaded wasm needs `SharedArrayBuffer`, which needs special server headers (COOP/COEP)
  that complicate Bluehost and iframes. The Pi present thread isn't needed in a browser.
- **Worker option:** run the engine in a Web Worker with an OffscreenCanvas, so window dragging
  and the desktop never stutter while a game runs. Input and audio go through messages.
  Try it once the main-thread version works.
- **Build flags to start from:** `-O3 -flto`, `-sMODULARIZE -sEXPORT_ES6` (an ES module this site
  imports), `-sALLOW_MEMORY_GROWTH`, no SDL; consider `-msimd128` for the palette/scaling loops.
- **Package format (the contract between repos):** a release artifact per game, e.g.
  `game.mjs` + `game.wasm` + a data manifest (WADs/PAKs, soundfont), versioned, which this site's
  deploy step downloads into `public/games/<name>/`.
- **Data licences:** DOOM's shareware `doom1.wad` may be redistributed; Quake's shareware `pak0.pak`
  has its own redistribution terms (check them). Registered/commercial data can't be hosted.


Doom and Quake will be reworked using the ports you're developing, so games become a
**plug-in platform** instead of hard-wired js-dos windows.

- [ ] **Game host contract.** A small interface each game implements, so any engine fits (js-dos,
      a WebAssembly port, a WebGL port, etc.):
  - `load(container, { onProgress })`: lazy-load code and data, then start
  - `pause()` / `resume()`: called on minimize, window blur, or when the Start menu opens
  - `resize(width, height)`: called when the window resizes; the host keeps the aspect ratio
  - `stop()`: called on close; frees the CPU, audio and memory
  - optional `requestPointerLock()`, `requestFullscreen()`, save/load hooks
- [ ] **Registry entry type `game`:** title, icon, readme, aspect ratio, minimum size, and an
      async import of the game module (each game downloads only when opened).
- [ ] **Window behaviour for games:** lock the aspect ratio while resizing; a black letterbox;
      keyboard capture while the game window is focused (so keys don't reach the desktop);
      releasing the mouse on Esc; pause when not focused.
- [ ] **Scaling:** games render to a canvas at their native resolution and are scaled by whole
      multiples where possible. Pointer coordinates need correcting for the site's display zoom.
- [ ] **Loading UI:** a Win95-style progress dialog ("Copying files...") with real download progress.
- [ ] **Asset delivery:** big bundles via Git LFS in the repo; served with long cache lifetimes;
      consider splitting engine and data files so updates don't re-download everything.
- [x] **Saves:** store save games and settings in IndexedDB, per game (DOOM and Quake).
- [ ] **Audio:** start audio only after a click (browser rule); one volume setting shared with the tray speaker icon.
- [x] **DOOM on the raspberry-doom web build** (first pass, `site/src/apps/DoomGame.tsx`): js-dos
      gone for DOOM. The package (engine, `doom1.wad`, TimGM6mb soundfont, `manifest.json`) sits in
      `public/games/doom` for now, copied from raspberry-doom's `web-v1.0.0-mvp` branch. The window
      opens at the largest whole multiple of 320x240 that fits the desktop (640x480 at 1194x649) and
      isn't resizable; the engine scales by whole screen pixels (6 per DOOM pixel on a 2x screen at
      1.5x). Click to capture the mouse, Esc to release; Cmd+F for the bare game full screen.
      Minimizing pauses it, closing stops it. Still to do from the list above: a loading dialog
      with progress, the package fetched from a release instead of committed.
- [x] **Quake on the raspberry-quake web build** (`site/src/apps/QuakeGame.tsx`): settings and saves in
      IndexedDB, loading progress, CD music streamed from the disc image. js-dos is gone entirely.
- [x] **Quit Game in DOOM closes its window** (the engine calls `rdoomQuit`), as in Quake.
- [ ] **Pre-game launcher** for both games, so nothing commercial is hosted:
  - "Free version": the shareware / freely distributable data, hosted here (check Quake's shareware terms).
  - "Bring your own data": the visitor's own files, read in their browser and never uploaded to the
    server: WADs and soundfonts for DOOM, the registered CD's BIN/CUE for Quake.
  - Until then the build strips `games/quake/id1` and `games/quake/disc` (`vite.config.ts`), so a build
    from a machine that has them can't publish them.
- [x] Questions for later, answered by DOOM's port: WebAssembly (Emscripten), WebGL2 (an 8-bit
      texture and a palette shader), ~1 MB engine + 4 MB WAD + 6 MB soundfont, no threads.

## Phase 4: Content refresh

- [ ] Rewrite My Story and Let's Chat! for where your career is now; update the résumé PDF.
- [ ] Reorganize Web Work: current projects up front, bootcamp projects in an "Archive" folder.
- [ ] Add new projects (including the game ports).
- [ ] Consider an "Internet Explorer" window for external links, or keep links opening new tabs.

## Phase 5: Mobile and accessibility

- [ ] Small screens: windows open maximized, the taskbar becomes the app switcher, larger touch targets.
- [ ] Touch: tap to select, double-tap to open, long-press for right-click.
- [ ] Accessibility: keyboard navigation everywhere, screen-reader labels, a plain-HTML résumé view.

## Phase 6: Launch

- [ ] **Branding:** replace Microsoft assets (Start logo, IE icon, "Windows95" banner,
      Start-menu icons) with original art.
- [ ] **Licences:** keep the W95FA (OFL) notice; check redistribution terms for DOOM/Quake
      shareware data and for js-dos/engine licences.
- [ ] **Git LFS** for the Quake bundle and other large files.
- [ ] **Deploys to Bluehost:** the workflow is written (`.github/workflows/deploy.yml`, guide in
      `deploy/README.md`): `main` goes to a password-protected test site, then to production on approval.
      Both are switched off. Next: SSH details and GitHub secrets, then switch test on.
- [ ] Page metadata (title, description, share image) and a 404 page (cache headers: done, `site/public/.htaccess`).
- [ ] Performance: compress images, keep the first load small (games already load only on open).
- [ ] Retire `client/` once v3 is live.

## Housekeeping

- [ ] **Verification harness.** Turn the scratch scripts in `site/tools/verify/` into a proper
      test suite (paths, one command to run them all, optional CI).
- [ ] Find the original PSD files (banners, icons) for true-size re-exports.

---

## Decisions so far

| Topic | Decision |
| --- | --- |
| Visual direction | Pixel-perfect Windows 95, verified against real captures |
| UI chrome | Pure CSS; no images with baked-in text |
| 3D light colour | `#c0c0c0` (Win95), not `#dfdfdf` (Win98) |
| UI font | "W95FA Grid" (W95FA, OFL) with measured corrections |
| Scaling | One zoom factor, snapped so every Win95 pixel is a whole number of screen pixels |
| Microsoft assets | Keep for now; replace before launch |
| Content | Ported as-is; refresh in Phase 4 |
| Games | Plug-in game host; your own ports replace js-dos over time |
| Large files | Git LFS |
| Hosting | Bluehost, with automated deploys from GitHub |
