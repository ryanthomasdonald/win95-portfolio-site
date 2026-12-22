import { asset } from "../asset";
import { useEffect, useRef, useState } from "react";
import { APPS, type AppId } from "../apps/registry";
import { useDisplay } from "./display";
import { PopupMenu, type MenuEntry } from "./PopupMenu";
import { useWM } from "./windowManager";

export function Taskbar() {
  const { state, dispatch } = useWM();
  const { info } = useDisplay();
  const [startOpen, setStartOpen] = useState(false);
  const startButton = useRef<HTMLButtonElement>(null);
  // Win95: a press on a taskbar button that closes the open Start menu only closes
  // the menu; it doesn't also activate or minimize that window.
  const swallowTaskClick = useRef(0);

  const open = (appId: AppId) => dispatch({ type: "open", appId, desktop: { w: info.desktopW, h: info.desktopH } });

  const programs: MenuEntry[] = (["story", "music", "tech", "web", "chat"] as AppId[]).map((id) => ({
    label: APPS[id].title,
    icon: asset("/sprites/app-cowboy.png"),
    action: () => open(id),
  }));

  // Labels use Windows' "&" notation for the underlined accelerator letter.
  const startItems: MenuEntry[] = [
    { label: "&Programs", icon: asset("/sprites/start-programs.png"), submenu: programs },
    { label: "&Documents", icon: asset("/sprites/start-documents.png"), submenu: [
        {
          label: "Resume.pdf",
          icon: asset("/sprites/app-cowboy.png"),
          action: () => window.open(asset("/files/ryan-thomas-donald-resume-2023.pdf"), "_blank", "noreferrer"),
        },
      ],
    },
    {
      label: "&Settings",
      icon: asset("/sprites/start-settings.png"),
      submenu: [{ label: "Display Properties", icon: asset("/sprites/app-cowboy.png"), action: () => open("display") }],
    },
    { label: "&Find", icon: asset("/sprites/start-find.png"), submenu: [{ label: "&Files or Folders...", disabled: true }] },
    { label: "&Help", icon: asset("/sprites/start-help.png") },
    { label: "&Run...", icon: asset("/sprites/start-run.png") },
    "sep",
    { label: "Sh&ut Down...", icon: asset("/sprites/start-shutdown.png") },
  ];

  return (
    <div className="taskbar">
      <button
        ref={startButton}
        className={`start-button${startOpen ? " pressed" : ""}`}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          // Win95: opening the Start menu deselects the active window.
          if (!startOpen) dispatch({ type: "blur" });
          setStartOpen(!startOpen);
        }}
      >
        <img src={asset("/sprites/start-logo.png")} alt="" />
        <span>Start</span>
      </button>

      <div className="taskbar-grip" />
      <div className="taskbar-grip handle" />
      <div className="quick-launch">
        <button title="Paint" tabIndex={-1}>
          <img src={asset("/sprites/ql-paint.png")} alt="" />
        </button>
        <button title="Internet Explorer" tabIndex={-1}>
          <img src={asset("/sprites/ql-ie.png")} alt="" />
        </button>
        <button title="Outlook Express" tabIndex={-1}>
          <img src={asset("/sprites/ql-mail.png")} alt="" />
        </button>
      </div>
      <div className="taskbar-grip" />
      <div className="taskbar-grip handle" />

      <div className="task-buttons">
        {state.windows.map((w) => {
            const app = APPS[w.appId];
            const active = state.activeId === w.id && !w.minimized;
            return (
              <button
                key={w.id}
                className={`task-button${active ? " active" : ""}`}
                onPointerDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  if (swallowTaskClick.current && e.timeStamp - swallowTaskClick.current < 2000) {
                    swallowTaskClick.current = 0;
                    return;
                  }
                  dispatch({ type: "taskbarClick", id: w.id });
                }}
              >
                <img src={app.titleIcon ?? asset("/sprites/app-cowboy.png")} alt="" />
                <span>{app.title}</span>
              </button>
            );
          })}
      </div>

      <div className="taskbar-grip" />
      <div className="tray">
        <img src={asset("/sprites/tray-scheduler.png")} alt="" />
        <img src={asset("/sprites/tray-net.png")} alt="" />
        <Clock />
      </div>

      {startOpen && (
        <PopupMenu
          className="start-menu"
          large
          items={startItems}
          owner={startButton}
          onClose={(press) => {
            setStartOpen(false);
            if (press && (press.target as Element).closest?.(".task-button")) swallowTaskClick.current = press.timeStamp;
          }}
          before={
            <div
              className="start-banner"
              style={{ "--banner": `url(${asset("/sprites/start-banner.png")})` } as React.CSSProperties}
            />
          }
        />
      )}
    </div>
  );
}

function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const date = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  return (
    <span className="clock" title={date}>
      {time}
    </span>
  );
}
