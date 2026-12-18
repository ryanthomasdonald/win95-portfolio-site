import { useCallback, useMemo, useRef, useState } from "react";
import { accel, PopupMenu, stripAccel, type MenuEntry } from "./PopupMenu";
import { measureText, useFontReady } from "./textLayout";

export interface MenuBarMenu {
  /** Windows "&" markup marks the accelerator letter: "&File" */
  label: string;
  items: MenuEntry[];
}

/*
 * Win95 menu bar, measured from real Win95 Notepad (reference/win95/notepad-*.png):
 * - the bar takes 20 rows below the title bar; item boxes are rows 1-18
 * - each item is (text width + 12) rounded up to a multiple of 8, text cell at x=6
 * - an open item is highlighted navy with white text; its drop-down opens at the
 *   item's left edge, on row 19 (overlapping the bar's last row)
 * Behaviour: click opens/closes; while a menu is open, hovering another item
 * switches to it; clicking anywhere else (or Escape) closes it with no trace.
 */
export function MenuBar({ menus }: { menus: MenuBarMenu[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const fontReady = useFontReady();
  const close = useCallback(() => setOpen(null), []);

  const widths = useMemo(
    () => menus.map((m) => Math.ceil((measureText(stripAccel(m.label)) + 12) / 8) * 8),
    [menus, fontReady],
  );
  const lefts = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0));

  return (
    <div className="menu-bar" ref={bar}>
      {menus.map((m, i) => (
        <div
          key={m.label}
          className={`menu-item${open === i ? " open" : ""}`}
          style={{ width: widths[i] }}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            setOpen(open === i ? null : i);
          }}
          onPointerEnter={() => open !== null && open !== i && setOpen(i)}
        >
          {accel(m.label)}
        </div>
      ))}
      {open !== null && (
        <PopupMenu
          key={open}
          className="dropdown"
          x={lefts[open]}
          y={18}
          items={menus[open].items}
          owner={bar}
          onClose={close}
        />
      )}
    </div>
  );
}
