import { asset } from "../asset";
import { useState } from "react";
import { DesktopIcon } from "../shell/DesktopIcon";
import { useDisplay } from "../shell/display";
import { useWM } from "../shell/windowManager";
import type { AppId } from "./registry";

// Double-clicking opens these windows; DOOM and Quake also open their readmes (as on the original site),
// the readme first, so the game opens on top and active.
const ITEMS: { name: string; icon: string; opens: AppId[] }[] = [
  { name: "IntroVerse", icon: asset("/icons/folder.png"), opens: ["verse"] },
  { name: "Mario Kart Chart", icon: asset("/icons/folder.png"), opens: ["kart"] },
  { name: "birDB", icon: asset("/icons/folder.png"), opens: ["birdb"] },
  { name: "Whereback Machine", icon: asset("/icons/folder.png"), opens: ["whereback"] },
  { name: "blackjack95", icon: asset("/icons/folder.png"), opens: ["bj95"] },
  { name: "LarryQuest", icon: asset("/icons/folder.png"), opens: ["larry"] },
  { name: "DOOM.exe", icon: asset("/icons/doom.png"), opens: ["doomReadme", "doom"] },
  { name: "Quake.exe", icon: asset("/icons/quake.png"), opens: ["quakeReadme", "quake"] },
  { name: "Todo.txt", icon: asset("/icons/notepad.png"), opens: ["todo"] },
];

/** Explorer-style "Large Icons" view: icons sit on a 75px grid and reflow as the window is resized. */
export function WebWork() {
  const [selected, setSelected] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const { dispatch } = useWM();
  const { info } = useDisplay();
  const open = (ids: AppId[]) =>
    ids.forEach((appId) => dispatch({ type: "open", appId, desktop: { w: info.desktopW, h: info.desktopH } }));
  return (
    <>
      <div className="window-body white" onPointerDown={(e) => {
          if (!(e.target as Element).closest(".desktop-icon")) setSelected(null);
        }}>
        <div className="folder-view">
          {ITEMS.map((it) => (
            <DesktopIcon
              key={it.name}
              icon={it.icon}
              title={it.name}
              selected={selected === it.name}
              focused={focused === it.name}
              onSelect={() => {
                setSelected(it.name);
                setFocused(it.name);
              }}
              onOpen={() => open(it.opens)}
            />
          ))}
        </div>
      </div>
      <div className="status-bar">
        <div>{selected ? "1 object(s) selected" : `${ITEMS.length} object(s)`}</div>
      </div>
    </>
  );
}
