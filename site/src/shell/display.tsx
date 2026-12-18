import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { computeScale, loadSettings, saveSettings, useViewport, type ScaleInfo, type ScaleSettings } from "./scale";

interface DisplayCtx {
  settings: ScaleSettings;
  setSettings: (s: ScaleSettings) => void;
  info: ScaleInfo;
}

const Ctx = createContext<DisplayCtx | null>(null);

export function DisplayProvider({ children }: { children: ReactNode }) {
  const [settings, setSettingsState] = useState(loadSettings);
  const viewport = useViewport();
  const info = useMemo(() => computeScale(settings, viewport.dpr), [settings, viewport]);

  useEffect(() => saveSettings(settings), [settings]);

  return <Ctx.Provider value={{ settings, setSettings: setSettingsState, info }}>{children}</Ctx.Provider>;
}

export function useDisplay() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useDisplay outside DisplayProvider");
  return c;
}
