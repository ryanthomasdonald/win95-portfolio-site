import { asset } from "../asset";
import type { ComponentType } from "react";
import type { MenuBarMenu } from "../shell/MenuBar";
import { DisplayProperties } from "./DisplayProperties";
import { MyStory } from "./MyStory";
import { NotPorted } from "./NotPorted";
import { WebWork } from "./WebWork";

export interface AppDef {
  title: string;
  /** 32x32 icon used on the desktop and in the Start menu */
  icon: string;
  /** 16x16 icon for the title bar and taskbar (defaults to the cowboy) */
  titleIcon?: string;
  size: { w: number; h: number };
  minSize?: { w: number; h: number };
  position?: { x: number; y: number };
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

export type AppId = "story" | "music" | "tech" | "web" | "chat" | "display";

export const APPS: Record<AppId, AppDef> = {
  story: {
    title: "My Story",
    icon: asset("/icons/my-story.png"),
    size: { w: 480, h: 380 },
    minSize: { w: 240, h: 160 },
    menus: (w) => DOC_MENU(w, "My Story"),
    component: MyStory,
  },
  music: { title: "My Music", icon: asset("/icons/my-music.png"), size: { w: 300, h: 160 }, component: NotPorted },
  tech: { title: "My Tech", icon: asset("/icons/my-tech.png"), size: { w: 300, h: 160 }, component: NotPorted },
  web: {
    title: "Web Work",
    icon: asset("/icons/web-work.png"),
    size: { w: 260, h: 300 },
    minSize: { w: 120, h: 120 },
    menus: (w) => EXPLORER_MENU(w, "Web Work"),
    component: WebWork,
  },
  chat: { title: "Let's Chat!", icon: asset("/icons/lets-chat.png"), size: { w: 300, h: 160 }, component: NotPorted },
  display: {
    title: "Display Properties",
    icon: asset("/icons/my-tech.png"),
    size: { w: 404, h: 372 },
    resizable: false,
    dialog: true,
    component: DisplayProperties,
  },
};

/** Order of icons down the left side of the desktop */
export const DESKTOP_ICONS: AppId[] = ["story", "music", "tech", "web", "chat"];
