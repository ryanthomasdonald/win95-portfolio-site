import { useState } from "react";
import { DesktopIcon } from "./DesktopIcon";
import { APPS, DESKTOP_ICONS, type AppId } from "../apps/registry";
import { useDisplay } from "./display";
import { PopupMenu, type MenuEntry } from "./PopupMenu";
import { Window } from "./Window";
import { useWM } from "./windowManager";

export function Desktop() {
  const { state, dispatch } = useWM();
  const { info } = useDisplay();
  const [selected, setSelected] = useState<AppId | null>(null);
  // Win95 keeps the focus rectangle on the last clicked icon after the selection is cleared.
  const [focused, setFocused] = useState<AppId | null>(null);
  const [ctx, setCtx] = useState<{ x: number; y: number } | null>(null);

  const open = (appId: AppId) => dispatch({ type: "open", appId, desktop: { w: info.desktopW, h: info.desktopH } });

  // Convert real pointer coordinates into Win95 pixels.
  const toLocal = (e: React.MouseEvent) => ({
    x: Math.round(e.clientX / info.scale),
    y: Math.round(e.clientY / info.scale),
  });

  const desktopMenu: MenuEntry[] = [
    { label: "Arrange Icons", submenu: [], disabled: true },
    { label: "Line up Icons", disabled: true },
    "sep",
    { label: "Paste", disabled: true },
    { label: "Paste Shortcut", disabled: true },
    "sep",
    { label: "New", submenu: [], disabled: true },
    "sep",
    { label: "Properties", action: () => open("display") },
  ];

  return (
    <div
      className="desktop"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) {
          setSelected(null);
          dispatch({ type: "blur" });
        }
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        if (e.target === e.currentTarget) setCtx(toLocal(e));
      }}
    >
      {DESKTOP_ICONS.map((id, i) => (
        <DesktopIcon
          key={id}
          col={0}
          row={i}
          icon={APPS[id].icon}
          title={APPS[id].title}
          selected={selected === id}
          focused={focused === id}
          onSelect={() => {
            setSelected(id);
            setFocused(id);
          }}
          onOpen={() => open(id)}
        />
      ))}

      {state.windows.map((w) => (
        <Window key={w.id} win={w} />
      ))}

      {ctx && <PopupMenu x={ctx.x} y={ctx.y} items={desktopMenu} onClose={() => setCtx(null)} />}
    </div>
  );
}
