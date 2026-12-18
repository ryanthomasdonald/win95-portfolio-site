# RTD.com v3: Rebuild Roadmap

This is a ground-up rebuild of the Windows 95 portfolio. The goal is a
**pixel-perfect** Win95 recreation. Window frames, menus and the taskbar are
drawn in CSS instead of Photoshop images. The site must also be sized
correctly on standard-DPI (1080p) monitors as well as Retina screens.

The current site (`client/`) stays as-is until v3 matches it feature for
feature.

## Decisions so far

| Topic | Decision |
| --- | --- |
| Visual direction | Faithful, pixel-perfect Windows 95 |
| UI chrome (frames, title bars, menus, taskbar, Start menu) | Pure CSS; no images with baked-in text |
| Photoshop art (HOWDY, banners, section headers, icons) | Keep; re-export at true size when PSDs are found |
| Microsoft-branded assets (Start logo, IE icon, etc.) | Keep for now; revisit before launch |
| Content | Keep as-is for now; reorganize later (e.g. an "Archive" folder) |
| Web Work folder icons | Snap to a grid and reflow as the window is resized |
| Hosting | Stay on Bluehost; automate deploys from GitHub |
| Large game bundles (Quake, DOOM) | Git LFS |
| UI font | "W95FA Grid": W95FA (OFL) snapped to the pixel grid, plus a true pixel bold (`site/tools/pixel-font.py`) |
| Scaling | One zoom factor, snapped so every Win95 pixel = a whole number of screen pixels |

## Sizing strategy (the 1080p problem)

v2 was built on a Retina MacBook. Its chrome is about 2× real Win95 size,
which is why it looks too big at 100% zoom on a 1080p monitor.

v3 plan:

1. Design every metric at **true Win95 size** (96 DPI, 1 unit = 1 px).
   Reference values, to be verified against real screenshots:
   - title bar 18px; caption buttons 16×14
   - menu bar ~18px; UI font MS Sans Serif 8pt ≈ 11px
   - taskbar 28px; Start button ~54×22
   - desktop icons 32×32
   - colors: face `#c0c0c0`, highlight `#fff`, shadow `#808080`,
     dark shadow `#000`, active title `#000080`, inactive title `#808080`,
     desktop `#008080`
2. Use one global scale factor (a CSS variable), **snapped so that
   scale × devicePixelRatio is a whole number**. That keeps 1px bevels and
   pixel-font edges crisp. Non-integer scaling on a 1× screen (for example
   1.5× on 1080p) blurs or unevenly widens the bevel lines.
3. Pick a sensible default from the screen size and DPR. A Win95-style
   **Display Properties** control panel lets visitors change it.
4. Build a small prototype first and compare the scale options side by side
   on a real 1080p monitor before committing.

## Architecture

- **Tooling:** Vite + React 19 + TypeScript; no Bootstrap. New code lives in
  a fresh folder until it replaces `client/`.
- **App registry:** one data entry per app (id, title, icon, component,
  default size, resizable). Desktop icons, the Start menu and the taskbar are
  all generated from it.
- **Window manager:** our own, built on pointer events:
  - drag; resize from all 8 edges and corners
  - minimize, maximize and restore; double-click the title bar to maximize
  - bring to front on click; active vs inactive title colors
  - windows kept on screen
  - keyboard support
- **Shell:**
  - taskbar with a button per open window, and a working clock
  - Start menu with cascading submenus
  - right-click menus
  - desktop icons that can be selected and arranged
- **Small screens:** windows open maximized; the taskbar is the app switcher.
- **Lazy-loading:** Doom and Quake load only when opened.

## Phases

1. **Prototype:** CSS window frame + taskbar at true size; test the scaling
   on 1080p and Retina. *(Built in `site/`; waiting for review on real monitors.)*
2. Window manager + app registry.
3. Taskbar, Start menu, right-click menus.
4. Port the existing content as-is (the Web Work grid reflows on resize).
5. Mobile layout + accessibility pass.
6. Extras: Doom, Quake, blackjack95, sounds, easter eggs.
7. Performance, metadata, automated Bluehost deploys.

## Deployment (Bluehost)

Plan: push to `main` → GitHub Actions builds → uploads to Bluehost.

- Preferred: **SSH + rsync** (Bluehost shared plans support SSH once it's
  enabled in cPanel). It is fast and removes stale files.
- Fallback: **FTPS** with a dedicated deploy FTP account that can only reach
  the site folder.
- Login details are stored as GitHub repository secrets, never in the repo.
- To do: the Quake `.jsdos` bundle is gitignored, so the build server can't
  see it. Store it with Git LFS or attach it to a release.
- Optional: a staging preview (e.g. GitHub Pages) before going live.

## Open items

- [ ] Find the original PSD files.
- [ ] Reset the Bluehost FTP password, or create a dedicated deploy account.
- [ ] Choose the default scale after testing the prototype.
- [ ] Set up Git LFS and commit the Quake bundle.
- [ ] Verify the tray clock's spacing (11px before / 10px after) with a 2-digit hour, e.g. "12:59 PM" (only "6:02 PM" measured so far).
- [ ] Replace Microsoft-branded assets (before launch).
- [ ] Refresh the content and reorganize Web Work.
