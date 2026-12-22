import { useEffect, useRef, useState } from "react";
import { asset } from "../asset";
import { TASKBAR_H, useWM } from "../shell/windowManager";
import { useGameFocus } from "./useGameFocus";

/*
 * Quake, native: the raspberry-quake engine (WinQuake's software renderer) built
 * for the browser (WebAssembly), from that repository's web package in
 * /public/games/quake (manifest.json lists its files; built by its
 * web/package.sh). No emulator: the engine draws into the canvas with WebGL and
 * plays its own sound, and the CD music is the CD's own audio, streamed from
 * the disc image on the server as each level asks for its track.
 *
 * The same window as Doom's (DoomGame.tsx, whose styles it shares): Quake renders
 * at 640x480, shown at 4:3, so 640x480 Win95 pixels at 1x. The window opens at the
 * largest whole multiple of that which fits the desktop, and isn't resizable; the
 * engine scales by whole screen pixels whenever the screen allows (it measures
 * the canvas in device pixels, through the site's zoom). Options > Video Options
 * changes Quake's own resolution (the picture stays 4:3).
 *
 * Click the game to capture the mouse (Esc lets it go). Cmd+F shows the game alone,
 * full screen, without the Win95 frame; again (or Esc) returns. Minimizing the
 * window pauses the game, its sound and music; closing it (or Quit in Quake's
 * menu) stops the engine entirely, after saving its settings. Settings and saved
 * games are kept in the browser (IndexedDB).
 *
 * The game's files (id Software's) aren't in this repository: web/package.sh puts
 * them in public/games/quake from your own CD image (see .gitignore there).
 */

const PICTURE = { w: 640, h: 480 };
/** The window's frame around the picture: 4px border and the 2px sunken bevel each side;
 *  18px title + 2px gap above. */
const FRAME = { w: 12, h: 32 };

/** The window's outer size for a desktop: the picture at the largest whole scale that fits. */
export function quakeWindowSize(desktop: { w: number; h: number }) {
  const maxW = desktop.w - FRAME.w;
  const maxH = desktop.h - TASKBAR_H - FRAME.h;
  const k = Math.max(1, Math.floor(Math.min(maxW / PICTURE.w, maxH / PICTURE.h)));
  return { w: PICTURE.w * k + FRAME.w, h: PICTURE.h * k + FRAME.h };
}

interface Manifest {
  version: string;
  module: string;
  /** where the game's files go in the engine's file system, and Quake's arguments */
  basedir: string;
  args: string[];
  /** the game's files (paths in the package), loaded before Quake starts */
  game: string[];
  files: Record<string, { size: number; sha256: string }>;
  /** the CD image the music is streamed from: its audio tracks */
  disc?: { base: string; tracks: Record<string, { file: string; offset: number; frames: number }> };
}

interface RquakeModule {
  FS: {
    writeFile(path: string, data: Uint8Array): void;
    mkdirTree(path: string): void;
  };
  callMain(args: string[]): void;
  rquakeRestore(): Promise<number>;
  _rquake_web_stop(): void;
  _rquake_web_pause(paused: number): void;
}

type CreateRquake = (options: {
  canvas: HTMLCanvasElement;
  print?: (text: string) => void;
  printErr?: (text: string) => void;
  rquakeDisc?: Manifest["disc"];
  rquakeQuit?: () => void;
  rquakeError?: (message: string) => void;
}) => Promise<RquakeModule>;

const BASE = "/games/quake/";

/** A file of the package, with its bytes counted as they arrive. */
async function fetchBytes(url: string, onBytes?: (n: number) => void): Promise<Uint8Array> {
  const r = await fetch(url);
  // A missing file can come back as the site's HTML page (dev server fallback).
  if (!r.ok || r.headers.get("content-type")?.includes("text/html")) {
    throw new Error("This game's files aren't on the server yet.");
  }
  if (!onBytes || !r.body) return new Uint8Array(await r.arrayBuffer());
  const reader = r.body.getReader();
  const parts: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    length += value.length;
    onBytes(value.length);
  }
  const out = new Uint8Array(length);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

export function Quake({ winId }: { winId: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<RquakeModule | null>(null);
  const [status, setStatus] = useState<string | null>("Loading Quake...");
  const { state, dispatch } = useWM();
  const win = state.windows.find((w) => w.id === winId);
  const minimized = win?.minimized ?? false;
  const active = state.activeId === winId;
  const activeRef = useRef(active);
  activeRef.current = active;
  useGameFocus(canvas, active && !minimized, status === null);

  // Load the engine and the game's files, then start it.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const manifest: Manifest = JSON.parse(new TextDecoder().decode(await fetchBytes(asset(BASE + "manifest.json"))));
      const total = manifest.game.reduce((n, f) => n + (manifest.files[f]?.size ?? 0), 0);
      let loaded = 0;
      const onBytes = (n: number) => {
        loaded += n;
        if (!cancelled && total) setStatus(`Loading Quake... ${Math.floor((100 * loaded) / total)}%`);
      };
      const [mod, ...files] = await Promise.all([
        import(/* @vite-ignore */ asset(BASE + manifest.module)) as Promise<{ default: CreateRquake }>,
        ...manifest.game.map((f) => fetchBytes(asset(BASE + f), onBytes)),
      ]);
      if (cancelled || !canvas.current) return;
      const g = await mod.default({
        canvas: canvas.current,
        print: () => {},
        printErr: (t) => console.debug(`quake: ${t}`),
        // the CD music: streamed from the disc image (the server must answer Range requests)
        rquakeDisc: manifest.disc && {
          base: new URL(asset(BASE + manifest.disc.base), location.href).href,
          tracks: manifest.disc.tracks,
        },
        // Quit in Quake's own menu: the window closes (the engine has stopped itself)
        rquakeQuit: () => {
          game.current = null;
          dispatch({ type: "close", id: winId });
        },
        rquakeError: (m) => setStatus(`Quake stopped: ${m}`),
      });
      if (cancelled) {
        g._rquake_web_stop();
        return;
      }
      manifest.game.forEach((f, i) => {
        const path = `${manifest.basedir}/${f}`;
        g.FS.mkdirTree(path.slice(0, path.lastIndexOf("/")));
        g.FS.writeFile(path, files[i]);
      });
      await g.rquakeRestore(); // its settings and saved games, from the browser
      if (cancelled) return;
      game.current = g;
      setStatus(null);
      g.callMain(manifest.args);
    })().catch((e: Error) => {
      if (!cancelled) setStatus(e.message || "Quake couldn't start.");
    });
    return () => {
      cancelled = true;
      const g = game.current;
      game.current = null;
      try {
        g?._rquake_web_stop();
      } catch {
        /* already stopped */
      }
      if (document.fullscreenElement && document.fullscreenElement === stage.current) {
        void document.exitFullscreen();
      }
    };
  }, [dispatch, winId]);

  // Minimized: paused, sound, music and all.
  useEffect(() => {
    game.current?._rquake_web_pause(minimized ? 1 : 0);
  }, [minimized, status]);

  // Cmd+F (Mac): the game alone, full screen; again to come back. Taken before the
  // game sees the key, and before the browser's Find.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.metaKey || e.code !== "KeyF" || !activeRef.current || !stage.current) return;
      e.preventDefault();
      e.stopPropagation();
      if (document.fullscreenElement) {
        void document.exitFullscreen();
      } else {
        void stage.current.requestFullscreen().then(() => canvas.current?.focus()).catch(() => {});
      }
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, []);

  // (Doom's window styles: a native game's sunken frame, black stage and canvas)
  return (
    <div className="window-body doom-game">
      <div ref={stage} className="doom-stage">
        <canvas ref={canvas} className="doom-canvas" tabIndex={0} />
        {status && <p className="doom-status">{status}</p>}
      </div>
    </div>
  );
}
