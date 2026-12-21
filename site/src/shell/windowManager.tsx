import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";
import { APPS, type AppId } from "../apps/registry";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WinState extends Rect {
  id: string;
  appId: AppId;
  z: number;
  minimized: boolean;
  maximized: boolean;
}

interface WMState {
  windows: WinState[];
  activeId: string | null;
  nextZ: number;
  /** Cascade offset for newly opened windows, like Win95 does. */
  cascade: number;
}

export type WMAction =
  | { type: "open"; appId: AppId; desktop: { w: number; h: number } }
  | { type: "close"; id: string }
  | { type: "focus"; id: string }
  | { type: "blur" }
  | { type: "setRect"; id: string; rect: Rect }
  | { type: "minimize"; id: string }
  | { type: "toggleMaximize"; id: string }
  | { type: "taskbarClick"; id: string };

const TASKBAR_H = 28;

function topmostVisible(windows: WinState[], except?: string) {
  return windows
    .filter((w) => !w.minimized && w.id !== except)
    .sort((a, b) => b.z - a.z)[0]?.id ?? null;
}

function reducer(state: WMState, action: WMAction): WMState {
  switch (action.type) {
    case "open": {
      const existing = state.windows.find((w) => w.appId === action.appId);
      if (existing) {
        return reducer(
          { ...state, windows: state.windows.map((w) => (w.id === existing.id ? { ...w, minimized: false } : w)) },
          { type: "focus", id: existing.id },
        );
      }
      const app = APPS[action.appId];
      const step = 20;
      const maxW = action.desktop.w;
      const maxH = action.desktop.h - TASKBAR_H;
      const size = app.sizeFor ? app.sizeFor(action.desktop) : app.size;
      const pos = app.positionFor ? app.positionFor(action.desktop) : app.position;
      const w = Math.min(size.w, maxW);
      const h = Math.min(size.h, maxH);
      let x = pos?.x ?? 96 + state.cascade * step;
      let y = pos?.y ?? 24 + state.cascade * step;
      if (x + w > maxW) x = Math.max(0, maxW - w);
      if (y + h > maxH) y = Math.max(0, maxH - h);
      const win: WinState = {
        id: `${action.appId}-${state.nextZ}`,
        appId: action.appId,
        x,
        y,
        w,
        h,
        z: state.nextZ,
        minimized: false,
        maximized: false,
      };
      return {
        windows: [...state.windows, win],
        activeId: win.id,
        nextZ: state.nextZ + 1,
        cascade: (state.cascade + 1) % 8,
      };
    }
    case "close": {
      const windows = state.windows.filter((w) => w.id !== action.id);
      return {
        ...state,
        windows,
        activeId: state.activeId === action.id ? topmostVisible(windows) : state.activeId,
      };
    }
    case "focus":
      if (state.activeId === action.id) return state;
      return {
        ...state,
        activeId: action.id,
        nextZ: state.nextZ + 1,
        windows: state.windows.map((w) => (w.id === action.id ? { ...w, z: state.nextZ } : w)),
      };
    case "blur":
      return { ...state, activeId: null };
    case "setRect":
      return {
        ...state,
        windows: state.windows.map((w) => (w.id === action.id ? { ...w, ...action.rect } : w)),
      };
    case "minimize":
      return {
        ...state,
        windows: state.windows.map((w) => (w.id === action.id ? { ...w, minimized: true } : w)),
        activeId: state.activeId === action.id ? topmostVisible(state.windows, action.id) : state.activeId,
      };
    case "toggleMaximize":
      return {
        ...state,
        windows: state.windows.map((w) => (w.id === action.id ? { ...w, maximized: !w.maximized } : w)),
      };
    case "taskbarClick": {
      // Win95 behaviour: clicking the active window's button minimizes it;
      // otherwise the window is restored and brought to the front.
      const win = state.windows.find((w) => w.id === action.id);
      if (!win) return state;
      if (state.activeId === win.id && !win.minimized) return reducer(state, { type: "minimize", id: win.id });
      return reducer(
        { ...state, windows: state.windows.map((w) => (w.id === win.id ? { ...w, minimized: false } : w)) },
        { type: "focus", id: win.id },
      );
    }
  }
}

const WMContext = createContext<{ state: WMState; dispatch: Dispatch<WMAction> } | null>(null);

export function WindowManagerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { windows: [], activeId: null, nextZ: 1, cascade: 0 });
  return <WMContext.Provider value={{ state, dispatch }}>{children}</WMContext.Provider>;
}

export function useWM() {
  const ctx = useContext(WMContext);
  if (!ctx) throw new Error("useWM outside WindowManagerProvider");
  return ctx;
}

export { TASKBAR_H };
