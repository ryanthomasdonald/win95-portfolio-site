# RTD.com v3 (prototype)

A ground-up, pixel-perfect Windows 95 rebuild. See `../ROADMAP.md` for the plan.

## Run it

```bash
cd site
npm install
npm run dev
```

Open the URL Vite prints (normally http://localhost:5173).

- Right-click the desktop → **Properties** (or Start → Settings) opens **Display Properties**,
  which controls the scale. You can also add `?scale=1.5` to the URL.
- Display Properties → **Plus!** tab switches between live dragging and Win95's outline dragging.

## How it's built

| Path | What it is |
| --- | --- |
| `src/styles/win95.css` | All Win95 chrome in pure CSS, at true 1× size |
| `src/shell/scale.ts` | Display scaling and pixel snapping |
| `src/shell/windowManager.tsx` | Window state: open, focus/z-order, move, resize, min/max |
| `src/shell/Window.tsx` | Window frame: drag, 8-way resize, caption buttons |
| `src/shell/Taskbar.tsx`, `PopupMenu.tsx`, `Desktop.tsx` | Shell UI |
| `src/apps/registry.tsx` | One entry per app; icons, Start menu and taskbar are built from it |
| `tools/pixel-font.py` | Builds the pixel-snapped "W95FA Grid" fonts from `tools/source/W95FA.otf` |

The art in `public/` is your original Photoshop art, scaled down exactly to true 1× size.
