# Real Windows 95 reference captures

Screenshots of real Windows 95 (OSR2 with the IE4 desktop update), running in an emulator.
Use them to check pixel measurements. The scale in each filename is how many screenshot
pixels make up one Win95 pixel. To recover true 1x pixels, sample the centre of each
Win95 pixel at that scale and offset.

| File | Shows |
| --- | --- |
| start-button-click-1.69x.webp | Start button pressed (from a GIF, soft) |
| control-panel-active-1.89x.webp | Active Explorer window, desktop icons, taskbar |
| control-panel-start-menu-1.89x.webp | Inactive window title, Start menu open |
| explorer-2.25x.webp | Explorer window, tree view, file icons |
| start-menu-run-highlighted-2.25x.webp | Start menu with a highlighted item, pressed Start button |
| desktop-icon-selected-taskbar-inactive-2.25x.webp | Selected desktop icon, inactive taskbar button |
| taskbar-button-active-2.25x.webp | Active (pressed, dithered) taskbar button |

Measured so far:

- Window frame is 4px: outer light (#c0c0c0) and white on the top/left, black and #808080 on the bottom/right, then 2px of face colour.
- "3D light" is #c0c0c0 in Win95 (#dfdfdf is Win98).
- Title bar is 18px. Icon 16x16 at (2,1). Text starts at x=21, with capitals on rows 4-12. Caption buttons are 16x14 at y=2: Minimize and Maximize touch, then a 2px gap before Close, then a 2px right margin.
- Glyph positions inside the caption buttons: Close (4,3), Maximize (3,2), Minimize (4,9).
- Font widths: see `EXTRA_PX` in `tools/pixel-font.py`.
- Font: real MS Sans Serif glyphs start 1px into their cell (accelerator underlines begin 1px left of the letter). "." is 3px wide.
- Start menu: items 36px tall; 24x24 icons at (9,6); text cell at x=39 with capitals on rows 14-22 and the underline on row 24; arrows 4px from the right; 8px separator block; banner 21px wide, running 1px past the last item; the menu's bottom edge overlaps the taskbar's top 4 rows.
- Taskbar: row 0 face, row 1 white; buttons on rows 4-25. After the Start button: 2px gap, a 2px etched divider (rows 4-25), 2px gap, a 3x18 raised grip (rows 6-23), then 4px before the task buttons.
- These .webp captures are lossy: greys are exact, but saturated colours (logo, icons) smear between pixels. Use lossless PNG captures to copy colour art.
