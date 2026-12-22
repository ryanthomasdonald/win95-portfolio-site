import { asset } from "../asset";
import type { ComponentType } from "react";
import type { MenuBarMenu } from "../shell/MenuBar";
import { DisplayProperties } from "./DisplayProperties";
import {
  BirDB,
  Blackjack95,
  DoomReadme,
  IntroVerse,
  LarryQuest,
  LetsChat,
  MarioKartChart,
  MyMusic,
  MyTech,
  QuakeReadme,
  Todo,
  Whereback,
} from "./content";
import { Doom, doomWindowSize } from "./DoomGame";
import { Quake, quakeWindowSize } from "./QuakeGame";
import { MyStory } from "./MyStory";
import { WebWork } from "./WebWork";

export interface AppDef {
  title: string;
  /** 32x32 icon used on the desktop and in the Start menu */
  icon: string;
  /** 16x16 icon for the title bar and taskbar (defaults to the cowboy) */
  titleIcon?: string;
  size: { w: number; h: number };
  /** The size, worked out for the desktop when the window opens (instead of `size`). */
  sizeFor?: (desktop: { w: number; h: number }) => { w: number; h: number };
  minSize?: { w: number; h: number };
  position?: { x: number; y: number };
  /** The position, worked out for the desktop when the window opens (instead of `position`). */
  positionFor?: (desktop: { w: number; h: number }) => { x: number; y: number };
  resizable?: boolean;
  /** Dialogs only have a close button */
  dialog?: boolean;
  /** Menu bar contents; given helpers that act on this window. */
  menus?: (win: WindowActions) => MenuBarMenu[];
  component: ComponentType<{ winId: string }>;
}

export interface WindowActions {
  close: () => void;
  minimize: () => void;
  toggleMaximize: () => void;
  maximized: boolean;
}

const EDIT_MENU: MenuBarMenu = {
  label: "&Edit",
  items: [
    { label: "&Undo", shortcut: "Ctrl+Z", disabled: true },
    "sep",
    { label: "Cu&t", shortcut: "Ctrl+X", disabled: true },
    { label: "&Copy", shortcut: "Ctrl+C", disabled: true },
    { label: "&Paste", shortcut: "Ctrl+V", disabled: true },
    "sep",
    { label: "Select &All", disabled: true },
  ],
};

const DOC_MENU = (w: WindowActions, about: string): MenuBarMenu[] => [
  { label: "&File", items: [{ label: "&Print...", shortcut: "Ctrl+P", disabled: true }, "sep", { label: "&Close", action: w.close }] },
  EDIT_MENU,
  { label: "&View", items: [{ label: "&Toolbar", disabled: true }, { label: "Status &Bar", disabled: true }] },
  {
    label: "&Window",
    items: [
      { label: "Mi&nimize", action: w.minimize },
      { label: w.maximized ? "&Restore" : "Ma&ximize", action: w.toggleMaximize },
    ],
  },
  { label: "&Help", items: [{ label: `&About ${about}`, disabled: true }] },
];

const EXPLORER_MENU = (w: WindowActions, about: string): MenuBarMenu[] => [
  { label: "&File", items: [{ label: "&Open", disabled: true }, "sep", { label: "&Close", action: w.close }] },
  { label: "&Edit", items: [{ label: "Select &All", shortcut: "Ctrl+A", disabled: true }] },
  {
    label: "&View",
    items: [
      { label: "Lar&ge Icons", disabled: true },
      { label: "S&mall Icons", disabled: true },
      { label: "&List", disabled: true },
      { label: "&Details", disabled: true },
    ],
  },
  { label: "&Help", items: [{ label: `&About ${about}`, disabled: true }] },
];

export type AppId =
  | "story"
  | "music"
  | "tech"
  | "web"
  | "chat"
  | "display"
  | "verse"
  | "kart"
  | "birdb"
  | "whereback"
  | "bj95"
  | "larry"
  | "doom"
  | "doomReadme"
  | "quake"
  | "quakeReadme"
  | "todo";

/** A Web Work project write-up window. */
function project(title: string, component: ComponentType<{ winId: string }>, size: AppDef["size"], position: AppDef["position"]): AppDef {
  return {
    title,
    icon: asset("/icons/folder.png"),
    size,
    position,
    minSize: { w: 220, h: 160 },
    menus: (w) => DOC_MENU(w, title),
    component,
  };
}

/** Where the Doom window opens (its readme goes to its right). */
const DOOM_X = 75;
/** Where the Quake window opens (its readme goes to its right). */
const QUAKE_X = 75;

/** A plain-text readme window (Notepad-style menus). */
function readme(title: string, component: ComponentType<{ winId: string }>, position: AppDef["position"], size: AppDef["size"]): AppDef {
  return {
    title,
    icon: asset("/icons/notepad.png"),
    size,
    position,
    minSize: { w: 160, h: 120 },
    menus: (w) => DOC_MENU(w, title),
    component,
  };
}

export const APPS: Record<AppId, AppDef> = {
  // Sizes and positions are the original site's, halved (it was drawn at ~2x Win95 size),
  // with heights grown where needed so the whole text shows.
  story: {
    title: "My Story",
    icon: asset("/icons/my-story.png"),
    size: { w: 460, h: 370 },
    position: { x: 80, y: 12 },
    minSize: { w: 240, h: 160 },
    menus: (w) => DOC_MENU(w, "My Story"),
    component: MyStory,
  },
  music: {
    title: "My Music",
    icon: asset("/icons/my-music.png"),
    size: { w: 250, h: 235 },
    position: { x: 362, y: 100 },
    minSize: { w: 160, h: 120 },
    menus: (w) => DOC_MENU(w, "My Music"),
    component: MyMusic,
  },
  tech: {
    title: "My Tech",
    icon: asset("/icons/my-tech.png"),
    size: { w: 390, h: 359 },
    position: { x: 105, y: 70 },
    minSize: { w: 200, h: 140 },
    menus: (w) => DOC_MENU(w, "My Tech"),
    component: MyTech,
  },
  web: {
    title: "Web Work",
    icon: asset("/icons/web-work.png"),
    size: { w: 260, h: 300 },
    minSize: { w: 120, h: 120 },
    menus: (w) => EXPLORER_MENU(w, "Web Work"),
    component: WebWork,
  },
  chat: {
    title: "Let's Chat!",
    icon: asset("/icons/lets-chat.png"),
    size: { w: 260, h: 315 },
    position: { x: 157, y: 0 },
    minSize: { w: 200, h: 160 },
    menus: (w) => DOC_MENU(w, "Let's Chat!"),
    component: LetsChat,
  },
  verse: project("IntroVerse", IntroVerse, { w: 465, h: 386 }, { x: 130, y: 0 }),
  kart: project("Mario Kart Chart", MarioKartChart, { w: 400, h: 420 }, { x: 130, y: 0 }),
  birdb: project("birDB", BirDB, { w: 400, h: 410 }, { x: 130, y: 0 }),
  whereback: project("Whereback Machine", Whereback, { w: 395, h: 318 }, { x: 146, y: 25 }),
  bj95: project("blackjack95", Blackjack95, { w: 400, h: 315 }, { x: 150, y: 40 }),
  larry: project("LarryQuest", LarryQuest, { w: 400, h: 332 }, { x: 150, y: 40 }),
  doom: {
    title: "Doom",
    icon: asset("/icons/doom.png"),
    size: { w: 652, h: 512 },
    // the picture at the largest whole multiple of 320x240 that fits (see DoomGame.tsx)
    sizeFor: doomWindowSize,
    position: { x: DOOM_X, y: 0 },
    resizable: false,
    component: Doom,
  },
  doomReadme: {
    ...readme("Doom Readme", DoomReadme, { x: 575, y: 22 }, { w: 225, h: 340 }),
    // beside the game's window when there's room
    positionFor: (desktop) => ({
      x: Math.min(DOOM_X + doomWindowSize(desktop).w + 8, Math.max(0, desktop.w - 225)),
      y: 22,
    }),
  },
  quake: {
    title: "Quake",
    icon: asset("/icons/quake.png"),
    size: { w: 652, h: 512 },
    // the picture at the largest whole multiple of 640x480 that fits (see QuakeGame.tsx)
    sizeFor: quakeWindowSize,
    position: { x: QUAKE_X, y: 0 },
    resizable: false,
    component: Quake,
  },
  quakeReadme: {
    ...readme("Quake Readme", QuakeReadme, { x: 495, y: 15 }, { w: 225, h: 340 }),
    // beside the game's window when there's room
    positionFor: (desktop) => ({
      x: Math.min(QUAKE_X + quakeWindowSize(desktop).w + 8, Math.max(0, desktop.w - 225)),
      y: 15,
    }),
  },
  todo: readme("Todo", Todo, { x: 305, y: 25 }, { w: 225, h: 229 }),
  display: {
    title: "Display Properties",
    icon: asset("/icons/my-tech.png"),
    size: { w: 404, h: 340 },
    resizable: false,
    dialog: true,
    component: DisplayProperties,
  },
};

/** Order of icons down the left side of the desktop */
export const DESKTOP_ICONS: AppId[] = ["story", "music", "tech", "web", "chat"];
