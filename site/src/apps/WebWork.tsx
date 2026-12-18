import { asset } from "../asset";
import { useState } from "react";

const ITEMS = [
  { name: "IntroVerse", icon: asset("/icons/folder.png") },
  { name: "Mario Kart Chart", icon: asset("/icons/folder.png") },
  { name: "birDB", icon: asset("/icons/folder.png") },
  { name: "Whereback Machine", icon: asset("/icons/folder.png") },
  { name: "blackjack95", icon: asset("/icons/folder.png") },
  { name: "LarryQuest", icon: asset("/icons/folder.png") },
  { name: "DOOM.exe", icon: asset("/icons/doom.png") },
  { name: "Quake.exe", icon: asset("/icons/quake.png") },
  { name: "Todo.txt", icon: asset("/icons/notepad.png") },
];

/** Explorer-style "Large Icons" view: icons sit on a 75px grid and reflow as the window is resized. */
export function WebWork() {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <>
      <div className="window-body white" onPointerDown={() => setSelected(null)}>
        <div className="folder-view">
          {ITEMS.map((it) => (
            <div
              key={it.name}
              className={`folder-item${selected === it.name ? " selected" : ""}`}
              onPointerDown={(e) => {
                e.stopPropagation();
                setSelected(it.name);
              }}
            >
              <div className="icon-img" style={{ "--icon": `url(${it.icon})` } as React.CSSProperties}>
                <img src={it.icon} alt="" />
              </div>
              <div className="label">{it.name}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="status-bar">
        <div>{selected ? "1 object(s) selected" : `${ITEMS.length} object(s)`}</div>
      </div>
    </>
  );
}
