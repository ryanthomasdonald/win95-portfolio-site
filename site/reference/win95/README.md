# Real Windows 95 reference captures

Screenshots of real Windows 95 (OSR2 with the IE4 desktop update), running in an emulator at 1024x768.

**The `.png` files are exact.** They were taken from lossless 4x Mac screenshots (emulator 2x times
Retina 2x) by keeping one pixel from each 4x4 block, so every pixel is the true Win95 pixel. Get new
captures the same way: PNG screenshots, zipped before uploading. Uploading images directly through
the chat lets the uploader shrink and recompress them as lossy WebP.

The `.webp` files are older, lossy captures. Their filenames give the scale (screenshot pixels per
Win95 pixel). Use them only for layout.

| File | Shows |
| --- | --- |
| start-button-click-1.69x.webp | Start button pressed (from a GIF, soft) |
| control-panel-active-1.89x.webp | Active Explorer window, desktop icons, taskbar |
| control-panel-start-menu-1.89x.webp | Inactive window title, Start menu open |
| explorer.png | Explorer window, tree view, file icons (exact 1x) |
| start-menu-run-highlighted.png | Start menu with a highlighted item, pressed Start button (exact 1x) |
| desktop-icon-selected-taskbar-inactive.png | Selected desktop icon, inactive taskbar button (exact 1x) |
| taskbar-button-active.png | Active (pressed, dithered) taskbar button (exact 1x) |
| desktop-icons.png | Desktop icon column at rest (exact 1x) |
| desktop-icon-selected.png | Selected + focused desktop icon (exact 1x) |
| desktop-icon-focused.png | Focused but not selected desktop icon (exact 1x) |
| tray.png | Taskbar right end: divider, tray icons, clock (exact 1x) |
| notepad-menu-bar.png | Classic Win95 menu bar at rest (Notepad, exact 1x) |
| notepad-file-menu.png, notepad-edit-menu.png, notepad-search-menu.png, notepad-help-menu.png | Each menu open (exact 1x) |
| notepad-help-menu-hover.png | Hovered menu item (exact 1x) |
| start-menu-programs.png | Start > Programs > a third level open: small-icon submenus (exact 1x) |
| display-properties-settings.png | Display Properties, Settings tab (exact 1x) |
| notepad-disabled-hover.png | Hovered greyed-out item: navy bar, grey text (exact 1x) |

Measured so far:

- Window frame is 4px: outer light (#c0c0c0) and white on the top/left, black and #808080 on the bottom/right, then 2px of face colour.
- "3D light" is #c0c0c0 in Win95 (#dfdfdf is Win98).
- Title bar is 18px. Icon 16x16 at (2,1). Text starts at x=21, with capitals on rows 4-12. Caption buttons are 16x14 at y=2: Minimize and Maximize touch, then a 2px gap before Close, then a 2px right margin.
- Glyph positions inside the caption buttons: Close (4,3), Maximize (3,2), Minimize (4,9).
- Font widths: see `EXTRA_PX` in `tools/pixel-font.py`.
- Font: real MS Sans Serif glyphs start 1px into their cell (accelerator underlines begin 1px left of the letter). "." is 3px wide.
- Start menu: items 36px tall; 24x24 icons at (9,6); text cell at x=39 with capitals on rows 14-22 and the underline on row 24; arrows 4px from the right; 8px separator block; banner 21px wide, running 1px past the last item; the menu's bottom edge overlaps the taskbar's top 4 rows.
- Taskbar: row 0 face, row 1 white; buttons on rows 4-25. After the Start button: 2px gap, a 2px etched divider (rows 4-25), 2px gap, a 3x18 raised grip (rows 6-23), then 4px before the task buttons.
- Taskbar buttons: up to 160px wide; 16x16 icon at (3,3); text cell at x=22 with capitals on rows 6-14. Active: pressed bevel, a white line on row 2, then a 2x2 checker; content moves down 1px only; bold text.
- Accelerator underline: 1px, exactly the letter's cell wide, 2px below the baseline.
- Verified pixel for pixel against the exact PNGs: the taskbar left end (Start button incl. logo, divider, grip), both task button states, both ends of the title bar, and the Start menu "Run..." (highlighted) and "Shut Down..." items.
- Desktop icons: 75x75 grid from the screen's top-left; 32x32 icon at (21,2); label lines from y=39, 13px apart, each at floor((75 - width) / 2); wrap at 74px; at most 2 lines ("...") unless selected. The label box is the text plus 2px left/right and 1px above/below: navy when selected; dotted focus rectangle red on teal, yellow on navy. The selected icon gets a 50% navy dither.
- Tray: etched divider, 2px gap, then a sunken box the full button height, ending 2px from the screen edge. 16x16 icons at (3,3), 1px apart. Clock text has 11px before it and 10px after (the box width follows the time string); capitals on row 7.
- Font: "A" has no left gap; ":" is 1px wider; "(" and ")" sit 1px lower than in W95FA.
- Also verified pixel for pixel: the desktop icon column in all three states, ten real labels, and the tray from the divider to the screen edge (icons excluded).
- Menu bar: 20 rows under the title bar; item boxes on rows 1-18, each (text + 12) rounded up to a multiple of 8, with the text cell at x=6. An open item is navy with white text. Hovering another item while a menu is open just switches menus; clicking elsewhere closes it with no trace.
- Drop-downs: open at the item's left edge on bar row 19. 3px frame. Items 17px tall, label cell at x=21 (capitals on rows 3-11, underline on row 13). Shortcut column at 21 + longest label + 8. Content width = max(21 + longest label + 21, shortcut column + longest shortcut + 19). Separator block 9px (3 space, grey, white, 4 space). Disabled text is plain #808080 with no emboss; hovered, it still gets the navy bar.
- Font: U T H are 1px wider; V W X Z have no left gap and a 1px narrower cell (like A); "+" sits 1px higher.
- Verified pixel for pixel: the menu bar at rest, all four Notepad menus open, hovered items, and a hovered disabled item. The only differences are the mouse pointer and Notepad's text caret.
