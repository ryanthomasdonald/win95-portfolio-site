import { useState } from "react";
import { APPS, DESKTOP_ICONS, type AppId } from "../apps/registry";
import { useDisplay } from "./display";
import { PopupMenu, type MenuEntry } from "./PopupMenu";
import { Window } from "./Window";
import { useWM } from "./windowManager";

const GRID_X = 75;
const GRID_Y = 75;

export function Desktop() {
  const { state, dispatch } = useWM();
  const { info } = useDisplay();
  const [selected, setSelected] = useState<AppId | null>(null);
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
      {DESKTOP_ICONS.map((id, i) => {
        const app = APPS[id];
        return (
          <div
            key={id}
            className={`desktop-icon${selected === id ? " selected" : ""}`}
            style={{ left: 0, top: 4 + i * GRID_Y, width: GRID_X }}
            tabIndex={0}
            onPointerDown={() => setSelected(id)}
            onDoubleClick={() => open(id)}
            onKeyDown={(e) => e.key === "Enter" && open(id)}
          >
            <div className="icon-img" style={{ "--icon": `url(${app.icon})` } as React.CSSProperties}>
              <img src={app.icon} alt="" />
            </div>
            <div className="label">{app.title}</div>
          </div>
        );
      })}

      {state.windows.map((w) => (
        <Window key={w.id} win={w} />
      ))}

      {ctx && <PopupMenu x={ctx.x} y={ctx.y} items={desktopMenu} onClose={() => setCtx(null)} />}
    </div>
  );
}
