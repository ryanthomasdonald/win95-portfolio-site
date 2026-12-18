import { asset } from "../asset";
import type { ComponentType } from "react";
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
  menu?: string[];
  component: ComponentType<{ winId: string }>;
}

const EXPLORER_MENU = ["File", "Edit", "View", "Help"];
const DOC_MENU = ["File", "Edit", "View", "Window", "Help"];

export type AppId = "story" | "music" | "tech" | "web" | "chat" | "display";

export const APPS: Record<AppId, AppDef> = {
  story: {
    title: "My Story",
    icon: asset("/icons/my-story.png"),
    size: { w: 480, h: 380 },
    minSize: { w: 240, h: 160 },
    menu: DOC_MENU,
    component: MyStory,
  },
  music: { title: "My Music", icon: asset("/icons/my-music.png"), size: { w: 300, h: 160 }, component: NotPorted },
  tech: { title: "My Tech", icon: asset("/icons/my-tech.png"), size: { w: 300, h: 160 }, component: NotPorted },
  web: {
    title: "Web Work",
    icon: asset("/icons/web-work.png"),
    size: { w: 260, h: 300 },
    minSize: { w: 120, h: 120 },
    menu: EXPLORER_MENU,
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
