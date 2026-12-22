import { useMemo } from "react";
import { useFontReady, wrapLabel } from "./textLayout";

/*
 * Desktop icon, also used in folder windows (Explorer's large-icon view is the same
 * 75x75 grid: reference/win95/explorer.png). Measured from real Win95 (reference/win95/explorer.png and
 * desktop-icon-selected-taskbar-inactive.png):
 * - icons sit on a 75x75 grid starting at the screen's top-left
 * - the 32x32 icon is at (21, 2) in its cell
 * - label lines start at y=39 (5px below the icon), 13px apart, each centred at
 *   floor((75 - width) / 2); labels wrap at 74px and show at most 2 lines
 *   (ending in "...") unless the icon is selected
 * - the label box (selection fill / focus rectangle) is the text plus 2px left
 *   and right and 1px above and below
 */
export const CELL = 75;
const ICON_X = 21;
const ICON_Y = 2;
const LABEL_Y = 39;
const LINE_H = 13;
const WRAP = 74;

interface Props {
  /** Grid cell on the desktop; left out in a folder, where the icons flow. */
  col?: number;
  row?: number;
  icon: string;
  title: string;
  selected: boolean;
  focused: boolean;
  onSelect: () => void;
  onOpen: () => void;
}

export function DesktopIcon({ col, row, icon, title, selected, focused, onSelect, onOpen }: Props) {
  const fontReady = useFontReady();
  const lines = useMemo(() => wrapLabel(title, WRAP, selected ? undefined : 2), [title, selected, fontReady]);
  const lefts = lines.map((l) => Math.floor((CELL - l.width) / 2));
  const boxLeft = Math.min(...lefts) - 2;
  const boxRight = Math.max(...lines.map((l, i) => lefts[i] + l.width)) + 2;

  return (
    <div
      className={`desktop-icon${selected ? " selected" : ""}${focused ? " focused" : ""}`}
      style={col === undefined || row === undefined ? { position: "relative" } : { left: col * CELL, top: row * CELL }}
      tabIndex={0}
      onPointerDown={onSelect}
      onDoubleClick={onOpen}
      onKeyDown={(e) => e.key === "Enter" && onOpen()}
    >
      <div
        className="icon-img"
        style={{ left: ICON_X, top: ICON_Y, "--icon": `url(${icon})` } as React.CSSProperties}
      >
        <img src={icon} alt="" />
      </div>
      <div
        className="label-box"
        style={{ left: boxLeft, top: LABEL_Y - 1, width: boxRight - boxLeft, height: lines.length * LINE_H + 2 }}
      />
      {lines.map((l, i) => (
        <div key={i} className="label-line" style={{ left: lefts[i], top: LABEL_Y + i * LINE_H }}>
          {l.text}
        </div>
      ))}
    </div>
  );
}
