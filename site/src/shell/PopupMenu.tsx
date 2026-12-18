import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowGlyph } from "./glyphs";

export type MenuEntry =
  | "sep"
  | {
      label: string;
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
  onClose: () => void;
  className?: string;
  style?: React.CSSProperties;
  /** Extra content rendered before the items (the Start menu banner). */
  before?: ReactNode;
  large?: boolean;
  /** Root menus close on outside clicks; submenus leave that to their root. */
  root?: boolean;
}

/** Renders Windows-style "&" accelerator markup: "Sh&ut Down" -> Sh<u>u</u>t Down. */
function accel(label: string) {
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

/** Win95 popup menu: hover highlights, hovering an item with ▸ opens its submenu to the right. */
export function PopupMenu({ x, y, items, onClose, className = "", style, before, large, root = true }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const hasIcons = items.some((i) => i !== "sep" && i.icon);

  useEffect(() => {
    if (!root) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    // Defer so the click that opened the menu doesn't immediately close it.
    const t = setTimeout(() => {
      document.addEventListener("pointerdown", onDown);
      document.addEventListener("keydown", onKey);
    });
    return () => {
      clearTimeout(t);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose, root]);

  return (
    <div
      ref={ref}
      className={`popup-menu${hasIcons && !large ? " with-icons" : ""} ${className}`}
      style={{ left: x, top: y, ...style }}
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
                onClose();
              }}
            >
              {it.icon && <img className={large ? "large-icon" : "small-icon"} src={it.icon} alt="" />}
              <span>{accel(it.label)}</span>
              {it.submenu && (
                <span className="arrow">
                  <ArrowGlyph />
                </span>
              )}
              {it.submenu && openIdx === i && it.submenu.length > 0 && (
                <PopupMenu
                  root={false}
                  items={it.submenu}
                  onClose={onClose}
                  style={{ left: "100%", top: -3, marginLeft: -3 }}
                />
              )}
            </div>
          ),
        )}
      </div>
    </div>
  );
}
