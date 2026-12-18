import { useEffect, useRef, useState } from "react";
import { asset } from "../asset";

/*
 * DOS games via js-dos 7 (ported from client/src/common/pageComponents/DosPlayer.tsx).
 * The emulator (~4 MB) is only downloaded the first time a game window opens.
 */

interface DosInstance {
  run: (bundleUrl: string) => Promise<unknown>;
  stop: () => Promise<void> | void;
}
declare global {
  interface Window {
    Dos?: (root: HTMLElement) => DosInstance;
    emulators?: { pathPrefix: string };
  }
}

let loading: Promise<void> | null = null;
function loadJsDos(): Promise<void> {
  if (window.Dos) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    // js-dos ships Tailwind's global reset. Loading it into a cascade layer means the
    // site's own (unlayered) styles always win, so it can't restyle the desktop.
    const css = document.createElement("style");
    css.textContent = `@import url("${asset("/js-dos/js-dos.css")}") layer(jsdos);`;
    document.head.appendChild(css);
    const script = document.createElement("script");
    script.src = asset("/js-dos/js-dos.js");
    script.onload = () => {
      if (window.emulators) window.emulators.pathPrefix = asset("/js-dos/");
      resolve();
    };
    script.onerror = () => reject(new Error("Couldn't load the DOS emulator"));
    document.head.appendChild(script);
  });
  return loading;
}

export function DosGame({ bundle }: { bundle: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let instance: DosInstance | null = null;
    let cancelled = false;
    (async () => {
      const url = asset(bundle);
      // A missing file can come back as the site's HTML page (dev server / SPA fallback), so check the type too.
      const head = await fetch(url, { method: "HEAD" }).catch(() => null);
      if (!head?.ok || head.headers.get("content-type")?.includes("text/html")) {
        setError("This game's files aren't on the server yet.");
        return;
      }
      await loadJsDos();
      if (cancelled || !root.current || !window.Dos) return;
      instance = window.Dos(root.current);
      instance.run(url);
    })().catch((e: Error) => setError(e.message));
    return () => {
      cancelled = true;
      instance?.stop();
    };
  }, [bundle]);

  return (
    <div className="window-body dos-game">
      {error ? <p className="dos-error">{error}</p> : <div ref={root} className="dos-root" />}
    </div>
  );
}

export const Doom = () => <DosGame bundle="/games/DOOM.jsdos" />;
export const Quake = () => <DosGame bundle="/games/QUAKE.jsdos" />;
