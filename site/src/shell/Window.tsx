import { asset } from "../asset";
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { APPS } from "../apps/registry";
import { useDisplay } from "./display";
import { MenuBar } from "./MenuBar";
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
  const [outlineOn, setOutlineOn] = useState(false);
  const drag = useRef<{ sx: number; sy: number; start: Rect; edge: Edge | "move"; last: Rect } | null>(null);
  const winRef = useRef<HTMLDivElement>(null);
  const outlineRef = useRef<HTMLDivElement>(null);

  const deskW = info.desktopW;
  const deskH = info.desktopH - TASKBAR_H;

  // Maximized windows push their 4px frame just off-screen, as Win95 does.
  // The desktop shrinks when the scale goes up: windows are drawn no bigger than it, with
  // their title bars in reach (and games at the size that suits it), without forgetting
  // the size they had.
  const size = app.sizeFor ? app.sizeFor({ w: info.desktopW, h: info.desktopH }) : win;
  const rect: Rect = win.maximized
    ? { x: -4, y: -4, w: deskW + 8, h: deskH + 8 }
    : {
        x: Math.min(win.x, deskW - KEEP_VISIBLE),
        y: Math.max(0, Math.min(win.y, deskH - 18)),
        w: Math.min(size.w, deskW),
        h: Math.min(size.h, deskH),
      };

  // A dialog comes back fully on screen, so its buttons can always be reached.
  useEffect(() => {
    if (!app.dialog) return;
    const x = Math.max(0, Math.min(win.x, deskW - rect.w));
    const y = Math.max(0, Math.min(win.y, deskH - rect.h));
    if (x !== win.x || y !== win.y) dispatch({ type: "setRect", id: win.id, rect: { x, y, w: win.w, h: win.h } });
    // Only when the desktop changes size: a dialog can still be dragged partly off it.
  }, [deskW, deskH]);

  const begin = (e: RPointerEvent, edge: Edge | "move") => {
    if (e.button !== 0 || win.maximized) return;
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const start = rect;
    drag.current = { sx: e.clientX, sy: e.clientY, start, edge, last: start };
    if (!settings.fullDrag) {
      setOutlineOn(true);
    } else if (edge === "move" && winRef.current) {
      // Promote the window to its own GPU layer so moving it doesn't repaint its contents.
      winRef.current.style.willChange = "transform";
    }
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

  /*
   * While dragging, the DOM is updated directly and React is not re-rendered:
   * a move is a GPU transform, a resize sets the box styles. The final rect is
   * saved to window-manager state once, when the pointer is released.
   */
  const paint = (r: Rect) => {
    const d = drag.current!;
    if (!settings.fullDrag) {
      const o = outlineRef.current;
      if (o) Object.assign(o.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
      return;
    }
    const el = winRef.current;
    if (!el) return;
    if (d.edge === "move") {
      el.style.transform = `translate(${r.x - d.start.x}px, ${r.y - d.start.y}px)`;
    } else {
      Object.assign(el.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
    }
  };

  const move = (e: RPointerEvent) => {
    const r = compute(e);
    if (!r) return;
    const last = drag.current!.last;
    if (r.x === last.x && r.y === last.y && r.w === last.w && r.h === last.h) return;
    drag.current!.last = r;
    paint(r);
  };

  const end = (e: RPointerEvent) => {
    const r = compute(e);
    drag.current = null;
    const el = winRef.current;
    if (el && r) {
      // Put the window at its final spot in the same frame the transform is removed, so it never flickers back.
      Object.assign(el.style, { transform: "", willChange: "", left: `${r.x}px`, top: `${r.y}px` });
    }
    setOutlineOn(false);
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
  // Window contents only re-render when they need to, not on every focus or move.
  const body = useMemo(() => <Body winId={win.id} />, [Body, win.id]);

  return (
    <>
      <div
        ref={winRef}
        className={`window${active ? " active" : ""}${win.maximized ? " maximized" : ""}${app.dialog ? " dialog" : ""}`}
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
          {!app.dialog && (
            <img className="title-icon" src={app.titleIcon ?? asset("/sprites/app-cowboy.png")} alt="" />
          )}
          <span className="title-text">{app.title}</span>
          <div className="caption-buttons" onPointerDown={stop}>
            {app.dialog ? null : (
              <>
                <button
                  className="caption-btn min"
                  tabIndex={-1}
                  aria-label="Minimize"
                  onClick={() => dispatch({ type: "minimize", id: win.id })}
                >
                  <MinimizeGlyph />
                </button>
                <button
                  className={`caption-btn ${win.maximized ? "restore" : "max"}`}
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

        {app.menus && (
          <MenuBar
            menus={app.menus({
              close: () => dispatch({ type: "close", id: win.id }),
              minimize: () => dispatch({ type: "minimize", id: win.id }),
              toggleMaximize: () => dispatch({ type: "toggleMaximize", id: win.id }),
              maximized: win.maximized,
            })}
          />
        )}

        {body}

        {app.resizable !== false &&
          !win.maximized &&
          EDGES.map((edge) => <div key={edge} className={`resize ${edge}`} {...handlers(edge)} />)}
      </div>

      {outlineOn && (
        <div
          ref={outlineRef}
          className="drag-outline"
          style={{ left: win.x, top: win.y, width: win.w, height: win.h }}
        />
      )}
    </>
  );
}
