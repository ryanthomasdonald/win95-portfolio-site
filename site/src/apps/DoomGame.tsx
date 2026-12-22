import { useEffect, useRef, useState } from "react";
import { asset } from "../asset";
import { TASKBAR_H, useWM } from "../shell/windowManager";
import { useGameFocus } from "./useGameFocus";

/*
 * DOOM, native: the raspberry-doom engine built for the browser (WebAssembly),
 * from that repository's web package in /public/games/doom (manifest.json lists
 * its files). No emulator: the engine draws into the canvas with WebGL and plays
 * its own sound and music.
 *
 * The picture is DOOM's 320x200 shown at 4:3, so 320x240 Win95 pixels at 1x. The
 * window opens at the largest whole multiple of that which fits the desktop
 * (640x480 on a 1194x649 desktop; the window 652x512 with its frame and sunken bevel),
 * and isn't resizable: the engine then scales
 * by whole screen pixels whenever the screen allows (it measures the canvas in
 * device pixels, through the site's zoom).
 *
 * Click the game to capture the mouse (Esc lets it go). Cmd+F shows the game alone,
 * full screen, without the Win95 frame; again (or Esc) returns. Minimizing the
 * window pauses the game and its sound; closing it (or Quit Game in DOOM's menu) stops
 * the engine entirely. Saved games and settings are kept in the browser (IndexedDB).
 */

const PICTURE = { w: 320, h: 240 };
/** The window's frame around the picture: 4px border and the 2px sunken bevel each side;
 *  18px title + 2px gap above. */
const FRAME = { w: 12, h: 32 };

/** The window's outer size for a desktop: the picture at the largest whole scale that fits. */
export function doomWindowSize(desktop: { w: number; h: number }) {
  const maxW = desktop.w - FRAME.w;
  const maxH = desktop.h - TASKBAR_H - FRAME.h;
  const k = Math.max(1, Math.floor(Math.min(maxW / PICTURE.w, maxH / PICTURE.h)));
  return { w: PICTURE.w * k + FRAME.w, h: PICTURE.h * k + FRAME.h };
}

interface Manifest {
  version: string;
  module: string;
  iwad: string;
  soundfont?: string;
}

interface RdoomModule {
  FS: {
    writeFile(path: string, data: Uint8Array): void;
    mkdirTree(path: string): void;
  };
  /** Set in preRun: the engine's environment variables. */
  ENV: Record<string, string>;
  callMain(args: string[]): void;
  /** Its settings and saved games, from the browser (IndexedDB), put back in its file system. */
  rdoomRestore(): Promise<number>;
  _rdoom_web_stop(): void;
  _rdoom_web_pause(paused: number): void;
}

type CreateRdoom = (options: {
  canvas: HTMLCanvasElement;
  print?: (text: string) => void;
  printErr?: (text: string) => void;
  preRun?: ((m: RdoomModule) => void)[];
  rdoomQuit?: () => void;
  rdoomError?: (message: string) => void;
}) => Promise<RdoomModule>;

const BASE = "/games/doom/";

async function fetchBytes(url: string): Promise<Uint8Array> {
  const r = await fetch(url);
  // A missing file can come back as the site's HTML page (dev server fallback).
  if (!r.ok || r.headers.get("content-type")?.includes("text/html")) {
    throw new Error("This game's files aren't on the server yet.");
  }
  return new Uint8Array(await r.arrayBuffer());
}

export function Doom({ winId }: { winId: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<RdoomModule | null>(null);
  const [status, setStatus] = useState<string | null>("Loading DOOM...");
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
      const [mod, wad, sf] = await Promise.all([
        import(/* @vite-ignore */ asset(BASE + manifest.module)) as Promise<{ default: CreateRdoom }>,
        fetchBytes(asset(BASE + manifest.iwad)),
        manifest.soundfont ? fetchBytes(asset(BASE + manifest.soundfont)) : Promise.resolve(null),
      ]);
      if (cancelled || !canvas.current) return;
      const g = await mod.default({
        canvas: canvas.current,
        print: () => {},
        printErr: (t) => console.debug(`doom: ${t}`),
        // where it keeps settings, and saved games (a folder per game, as on the Pi): the
        // engine copies both to the browser's storage as it writes them. Don't change these:
        // what visitors have saved is stored under them.
        preRun: [(m) => Object.assign(m.ENV, { HOME: "/home/web_user", RDOOM_SAVEDIR: "/saves" })],
        // Quit Game in DOOM's own menu: the window closes, once the engine has finished
        // its exit (closing it also stops the engine).
        rdoomQuit: () => setTimeout(() => dispatch({ type: "close", id: winId })),
        rdoomError: (m) => setStatus(`DOOM stopped: ${m}`),
      });
      if (cancelled) {
        g._rdoom_web_stop();
        return;
      }
      g.FS.writeFile("/" + manifest.iwad, wad);
      if (sf && manifest.soundfont) {
        // where the engine's music looks for soundfonts (as on the Pi's card)
        g.FS.mkdirTree("/boot/SoundFonts");
        g.FS.writeFile("/boot/SoundFonts/" + manifest.soundfont, sf);
      }
      await g.rdoomRestore(); // its settings and saved games, from the browser
      if (cancelled) return;
      game.current = g;
      setStatus(null);
      g.callMain(["-iwad", "/" + manifest.iwad]);
    })().catch((e: Error) => {
      if (!cancelled) setStatus(e.message || "DOOM couldn't start.");
    });
    return () => {
      cancelled = true;
      const g = game.current;
      game.current = null;
      try {
        g?._rdoom_web_stop();
      } catch {
        /* already stopped */
      }
      if (document.fullscreenElement && document.fullscreenElement === stage.current) {
        void document.exitFullscreen();
      }
    };
  }, [dispatch, winId]);

  // Minimized: paused, sound and all.
  useEffect(() => {
    game.current?._rdoom_web_pause(minimized ? 1 : 0);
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

  return (
    <div className="window-body doom-game">
      <div ref={stage} className="doom-stage">
        <canvas ref={canvas} className="doom-canvas" tabIndex={0} />
        {status && <p className="doom-status">{status}</p>}
      </div>
    </div>
  );
}
