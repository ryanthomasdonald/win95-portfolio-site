import { useEffect, useState } from "react";

/**
 * Display scaling.
 *
 * Everything in the UI is authored at true Windows 95 size (1 unit = 1 CSS px
 * at 96 DPI). The whole screen is then magnified by one factor.
 *
 * A 1px bevel stays perfectly sharp only when it covers a whole number of
 * physical screen pixels: when scale × devicePixelRatio is an integer. In
 * "crisp" mode the requested size is rounded to the nearest such factor.
 * Browser zoom also changes devicePixelRatio (80% zoom on a 1080p monitor
 * gives a DPR of 0.8), and crisp mode compensates for that as well.
 */

export const SIZE_PRESETS = [1, 1.25, 1.5, 2, 2.5, 3] as const;

export interface ScaleSettings {
  /** The size the visitor asked for, in Win95 pixels per CSS pixel. */
  requested: number;
  /** Round to a whole number of device pixels. */
  crisp: boolean;
  /** Win95 "Show window contents while dragging" (a Plus! option). */
  fullDrag: boolean;
}

export interface ScaleInfo {
  dpr: number;
  /** The zoom factor actually applied to the screen element. */
  scale: number;
  /** Physical screen pixels per Win95 pixel. */
  devicePxPerPx: number;
  isCrisp: boolean;
  /** The virtual "monitor resolution" the visitor sees, in Win95 pixels. */
  desktopW: number;
  desktopH: number;
}

const STORAGE_KEY = "rtd95.display";

const DEFAULTS: ScaleSettings = { requested: 1, crisp: true, fullDrag: true };

export function loadSettings(): ScaleSettings {
  const fromUrl = new URLSearchParams(location.search).get("scale");
  let saved: Partial<ScaleSettings> = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    /* ignore corrupt storage */
  }
  const s = { ...DEFAULTS, ...saved };
  if (fromUrl && !Number.isNaN(Number(fromUrl))) s.requested = Number(fromUrl);
  return s;
}

export function saveSettings(s: ScaleSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* storage can be unavailable (private mode, sandboxed frames) */
  }
}

export function computeScale(s: ScaleSettings, dpr: number): ScaleInfo {
  let scale = s.requested;
  if (s.crisp) {
    const device = Math.max(1, Math.round(s.requested * dpr));
    scale = device / dpr;
  }
  const devicePxPerPx = scale * dpr;
  return {
    dpr,
    scale,
    devicePxPerPx,
    isCrisp: Math.abs(devicePxPerPx - Math.round(devicePxPerPx)) < 0.001,
    desktopW: Math.floor(window.innerWidth / scale),
    desktopH: Math.floor(window.innerHeight / scale),
  };
}

/** Re-renders when the DPR changes (browser zoom, or moving to another monitor) or the window resizes. */
export function useViewport() {
  const [v, setV] = useState(() => ({
    dpr: window.devicePixelRatio,
    w: window.innerWidth,
    h: window.innerHeight,
  }));
  useEffect(() => {
    let mq: MediaQueryList | null = null;
    const update = () => {
      setV({ dpr: window.devicePixelRatio, w: window.innerWidth, h: window.innerHeight });
      mq?.removeEventListener("change", update);
      mq = matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      mq.addEventListener("change", update);
    };
    update();
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      mq?.removeEventListener("change", update);
    };
  }, []);
  return v;
}
