# Pixel and behaviour checks (as used during the v3 rebuild)

These are the working scripts used to verify the site against real Win95 captures.
They were written as one-off scratch tools, so they still assume a working folder
with these layouts. Clean them into a proper test suite before relying on them
(see ROADMAP.md, "Verification harness").

- **Rebuilding exact 1x captures:** lossless 4x Mac screenshots were reduced by taking one pixel per 4x4
  block (inline Python in the session; the result is the `.png` files in
  `site/reference/win95/`). `recon.py` and `fit2.py` fit the scale and offset of lossy, non-integer
  captures (`.webp`).
- **Inspecting pixels:** `dump.py <png> x0 x1 y0 y1` prints a character map (`#` black, `.` white,
  space face, `+` grey, `=` navy, `~` teal).
- **Fonts:** `lbl2.js` + `lblcheck.py` (desktop labels), `mtext.py` + `mtext.js` (menu text and shortcuts),
  `measure2.py` (word spacing on lossy captures).
- **Submenus and Display Properties:** `dialog-menu.js` + `dialog-menu.py`; `glyphs.py` prints mismatching letters.
- **Chrome:** `reg.js` (taskbar left end, Start menu), `tbtn.js` (task buttons), `twin.js` (title bar ends),
  `tray.js` (tray and clock, with a frozen clock).
- **Behaviour (Playwright):** `interact.js` (drag/resize/maximize/taskbar), `mbeh.js` (menu bar),
  `ql2.js`, `smclose.js` and `sblur.js` (Start menu closing and focus rules).
- **Performance:** `perf.js` and `trace.js` (drag cost from a Chrome trace).

Each script expects the dev server on http://localhost:5173 (`npm run dev -- --port 5173`).
