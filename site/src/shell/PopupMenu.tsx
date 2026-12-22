import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { ArrowGlyph } from "./glyphs";
import { measureText, useFontReady } from "./textLayout";

export type MenuEntry =
  | "sep"
  | {
      /** Windows "&" markup marks the accelerator letter: "Sh&ut Down..." */
      label: string;
      /** Keyboard shortcut shown in the right-hand column, e.g. "Ctrl+C" */
      shortcut?: string;
      action?: () => void;
      submenu?: MenuEntry[];
      disabled?: boolean;
      bold?: boolean;
      icon?: string;
    };

interface Props {
  x?: number;
  y?: number;
  items: MenuEntry[];
  /** Called with the pointer event when an outside press closed the menu. */
  onClose: (outsidePress?: PointerEvent) => void;
  className?: string;
  style?: React.CSSProperties;
  /** Extra content rendered before the items (the Start menu banner). */
  before?: ReactNode;
  large?: boolean;
  /** Root menus close on outside clicks; submenus leave that to their root. */
  root?: boolean;
  /** Clicks inside this element don't count as "outside" (the menu bar that owns a drop-down). */
  owner?: RefObject<HTMLElement | null>;
}

/** Renders Windows-style "&" accelerator markup: "Sh&ut Down" -> Sh<u>u</u>t Down. */
export function accel(label: string) {
  const i = label.indexOf("&");
  if (i < 0 || i === label.length - 1) return label;
  return (
    <>
      {label.slice(0, i)}
      <u className="acc">{label[i + 1]}</u>
      {label.slice(i + 2)}
    </>
  );
}

export const stripAccel = (label: string) => label.replace("&", "");

/*
 * Drop-down and right-click menu layout, measured from real Win95
 * (reference/win95/notepad-*.png):
 * - 3px frame (raised bevel + 1px padding); items 17px tall
 * - label cell at x=21 of the content area, capitals on rows 3-11
 * - shortcut column at 21 + longest label + 8
 * - content width = max(21 + longest label + 21, shortcut column + longest shortcut + 19)
 */
const LABEL_X = 21;
const TAB_GAP = 8;
const LABEL_RIGHT = 21;
const SHORTCUT_RIGHT = 19;

/** Menus with 16px icons (the Start menu's submenus) have their labels further right. */
const ICON_LABEL_X = 26;

function useMenuLayout(items: MenuEntry[], enabled: boolean, labelX: number) {
  const fontReady = useFontReady();
  return useMemo(() => {
    if (!enabled) return null;
    const entries = items.filter((i) => i !== "sep");
    const maxLabel = Math.max(0, ...entries.map((i) => measureText(stripAccel(i.label), i.bold)));
    const maxShortcut = Math.max(0, ...entries.map((i) => (i.shortcut ? measureText(i.shortcut) : 0)));
    const tab = labelX + maxLabel + TAB_GAP;
    const content = Math.max(labelX + maxLabel + LABEL_RIGHT, maxShortcut ? tab + maxShortcut + SHORTCUT_RIGHT : 0);
    return { tab, width: content + 6 };
  }, [items, enabled, labelX, fontReady]);
}

/** Win95 popup menu: hover highlights, hovering an item with ▸ opens its submenu to the right. */
export function PopupMenu({ x, y, items, onClose, className = "", style, before, large, root = true, owner }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const hasIcons = items.some((i) => i !== "sep" && i.icon);
  const layout = useMenuLayout(items, !large, hasIcons ? ICON_LABEL_X : LABEL_X);

  // Keep the latest onClose without re-attaching listeners on every render.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  /*
   * Any press outside the menu (and outside its owner: the Start button or menu
   * bar) closes it. The listener runs in the capture phase, before anything else
   * reacts to the click, and stays attached for the menu's whole life.
   */
  useEffect(() => {
    if (!root) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !owner?.current?.contains(t)) closeRef.current(e);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [root, owner]);

  return (
    <div
      ref={ref}
      className={`popup-menu${hasIcons && !large ? " with-icons" : ""}${layout ? " measured" : ""} ${className}`}
      style={{
        left: x,
        top: y,
        ...(layout && { width: layout.width, "--tab": `${layout.tab}px` }),
        ...style,
      } as React.CSSProperties}
      onContextMenu={(e) => e.preventDefault()}
    >
      {before}
      <div className={large ? "start-items" : undefined}>
        {items.map((it, i) =>
          it === "sep" ? (
            <div key={i} className="sep" />
          ) : (
            <div
              key={i}
              className={`mi${it.disabled ? " disabled" : ""}${it.bold ? " bold" : ""}${openIdx === i ? " open" : ""}`}
              onPointerEnter={() => setOpenIdx(it.submenu && !it.disabled ? i : null)}
              onClick={() => {
                if (it.disabled || it.submenu) return;
                it.action?.();
                closeRef.current();
              }}
            >
              {it.icon && <img className={large ? "large-icon" : "small-icon"} src={it.icon} alt="" />}
              <span className="label">{accel(it.label)}</span>
              {it.shortcut && <span className="shortcut">{it.shortcut}</span>}
              {it.submenu && (
                <span className="arrow">
                  <ArrowGlyph />
                </span>
              )}
              {it.submenu && openIdx === i && it.submenu.length > 0 && (
                <PopupMenu
                  root={false}
                  items={it.submenu}
                  onClose={() => onClose()}
                  style={{ left: "100%", top: -3 }}
                />
              )}
            </div>
          ),
        )}
      </div>
    </div>
  );
}
