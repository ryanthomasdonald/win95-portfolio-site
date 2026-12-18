import { asset } from "../asset";
import { useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { APPS } from "../apps/registry";
import { useDisplay } from "./display";
import { CloseGlyph, MaximizeGlyph, MinimizeGlyph, RestoreGlyph } from "./glyphs";
import { TASKBAR_H, useWM, type Rect, type WinState } from "./windowManager";

type Edge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
const EDGES: Edge[] = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];

/** Pixels of title bar that must stay on screen when a window is dragged away. */
const KEEP_VISIBLE = 40;

export function Window({ win }: { win: WinState }) {
  const app = APPS[win.appId];
  const { state, dispatch } = useWM();
  const { info, settings } = useDisplay();
  const active = state.activeId === win.id;
  const [outline, setOutline] = useState<Rect | null>(null);
  const drag = useRef<{ sx: number; sy: number; start: Rect; edge: Edge | "move" } | null>(null);

  const deskW = info.desktopW;
  const deskH = info.desktopH - TASKBAR_H;

  const rect: Rect = win.maximized ? { x: -3, y: -3, w: deskW + 6, h: deskH + 6 } : win;

  const begin = (e: RPointerEvent, edge: Edge | "move") => {
    if (e.button !== 0 || win.maximized) return;
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    drag.current = { sx: e.clientX, sy: e.clientY, start: { x: win.x, y: win.y, w: win.w, h: win.h }, edge };
  };

  const compute = (e: RPointerEvent): Rect | null => {
    const d = drag.current;
    if (!d) return null;
    // Pointer coordinates are in real CSS px; the screen is magnified by info.scale.
    const dx = Math.round((e.clientX - d.sx) / info.scale);
    const dy = Math.round((e.clientY - d.sy) / info.scale);
    let { x, y, w, h } = d.start;
    const minW = app.minSize?.w ?? 120;
    const minH = app.minSize?.h ?? 60;
    if (d.edge === "move") {
      x = Math.min(Math.max(x + dx, KEEP_VISIBLE - w), deskW - KEEP_VISIBLE);
      y = Math.min(Math.max(y + dy, 0), deskH - 18);
      return { x, y, w, h };
    }
    if (d.edge.includes("e")) w = Math.max(minW, w + dx);
    if (d.edge.includes("s")) h = Math.max(minH, h + dy);
    if (d.edge.includes("w")) {
      const nw = Math.max(minW, w - dx);
      x += w - nw;
      w = nw;
    }
    if (d.edge.includes("n")) {
      const nh = Math.max(minH, h - dy);
      y += h - nh;
      h = nh;
    }
    return { x, y, w, h };
  };

  const move = (e: RPointerEvent) => {
    const r = compute(e);
    if (!r) return;
    if (settings.fullDrag) dispatch({ type: "setRect", id: win.id, rect: r });
    else setOutline(r);
  };

  const end = (e: RPointerEvent) => {
    const r = compute(e);
    drag.current = null;
    setOutline(null);
    if (r) dispatch({ type: "setRect", id: win.id, rect: r });
  };

  const handlers = (edge: Edge | "move") => ({
    onPointerDown: (e: RPointerEvent) => begin(e, edge),
    onPointerMove: move,
    onPointerUp: end,
    onPointerCancel: end,
  });

  const stop = (e: RPointerEvent) => e.stopPropagation();
  const Body = app.component;

  return (
    <>
      <div
        className={`window${active ? " active" : ""}${win.maximized ? " maximized" : ""}`}
        style={{
          left: rect.x,
          top: rect.y,
          width: rect.w,
          height: rect.h,
          zIndex: win.z,
          display: win.minimized ? "none" : undefined,
        }}
        onPointerDown={() => dispatch({ type: "focus", id: win.id })}
        role="dialog"
        aria-label={app.title}
      >
        <div
          className="title-bar"
          {...handlers("move")}
          onDoubleClick={() => app.resizable !== false && dispatch({ type: "toggleMaximize", id: win.id })}
        >
          <img className="title-icon" src={app.titleIcon ?? asset("/sprites/app-cowboy.png")} alt="" />
          <span className="title-text">{app.title}</span>
          <div className="caption-buttons" onPointerDown={stop}>
            {app.dialog ? null : (
              <>
                <button
                  className="caption-btn"
                  tabIndex={-1}
                  aria-label="Minimize"
                  onClick={() => dispatch({ type: "minimize", id: win.id })}
                >
                  <MinimizeGlyph />
                </button>
                <button
                  className="caption-btn"
                  tabIndex={-1}
                  aria-label={win.maximized ? "Restore" : "Maximize"}
                  disabled={app.resizable === false}
                  onClick={() => dispatch({ type: "toggleMaximize", id: win.id })}
                >
                  {win.maximized ? <RestoreGlyph /> : <MaximizeGlyph />}
                </button>
              </>
            )}
            <button
              className="caption-btn close"
              tabIndex={-1}
              aria-label="Close"
              onClick={() => dispatch({ type: "close", id: win.id })}
            >
              <CloseGlyph />
            </button>
          </div>
        </div>

        {app.menu && (
          <div className="menu-bar">
            {app.menu.map((m) => (
              <button key={m} className="menu-item" tabIndex={-1}>
                <u className="acc">{m[0]}</u>
                {m.slice(1)}
              </button>
            ))}
          </div>
        )}

        <Body winId={win.id} />

        {app.resizable !== false &&
          !win.maximized &&
          EDGES.map((edge) => <div key={edge} className={`resize ${edge}`} {...handlers(edge)} />)}
      </div>

      {outline && (
        <div
          className="drag-outline"
          style={{ left: outline.x, top: outline.y, width: outline.w, height: outline.h }}
        />
      )}
    </>
  );
}
