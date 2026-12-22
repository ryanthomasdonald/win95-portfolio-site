import { useRef, useState } from "react";
import { useDisplay } from "../shell/display";
import { SIZE_PRESETS } from "../shell/scale";
import { TASKBAR_H, useWM } from "../shell/windowManager";

const TABS = ["Background", "Screen Saver", "Appearance", "Plus!", "Settings"] as const;
type Tab = (typeof TABS)[number];

/**
 * Win95's Display Properties, reused as the site's scaling control.
 * The "Desktop area" slider chooses how big a Win95 pixel is; the readout
 * shows the virtual resolution that gives at the current browser size.
 */
export function DisplayProperties({ winId }: { winId: string }) {
  const { settings, setSettings, info } = useDisplay();
  const { dispatch } = useWM();
  const original = useRef(settings);
  const [tab, setTab] = useState<Tab>("Settings");

  // Slider runs from "Less" (big pixels) to "More" (small pixels), like Win95.
  const presets = [...SIZE_PRESETS].reverse();
  const idx = Math.max(0, presets.findIndex((p) => p <= settings.requested + 1e-6));

  const close = () => dispatch({ type: "close", id: winId });

  return (
    <div className="window-body face" style={{ display: "flex", flexDirection: "column", overflow: "hidden", padding: "8px 6px 6px" }}>
      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={`tab${t === tab ? " selected" : ""}`} tabIndex={-1} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="tab-panel" style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
        {tab === "Settings" && (
          <>
            {/* On a very small desktop the picture makes way, so the slider is always in reach. */}
            {info.desktopH - TASKBAR_H >= 340 && <Monitor />}
            <div style={{ display: "flex", gap: 8 }}>
              <fieldset className="groupbox">
                <legend>Pixel size</legend>
                <table className="readout">
                  <tbody>
                    <tr>
                      <td>Requested size:</td>
                      <td>{settings.requested}x</td>
                    </tr>
                    <tr>
                      <td>Screen pixels:</td>
                      <td>
                        {round(info.devicePxPerPx)} {info.isCrisp ? "(sharp)" : "(blurry)"}
                      </td>
                    </tr>
                    <tr>
                      <td>Browser pixel ratio:</td>
                      <td>{round(info.dpr)}</td>
                    </tr>
                  </tbody>
                </table>
                <label className="checkbox" style={{ marginTop: 4 }}>
                  <input
                    type="checkbox"
                    checked={settings.crisp}
                    onChange={(e) => setSettings({ ...settings, crisp: e.target.checked })}
                  />
                  Snap to whole screen pixels
                </label>
              </fieldset>
              <fieldset className="groupbox" style={{ flex: 1 }}>
                <legend>Desktop area</legend>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
                  <span>Less</span>
                  <input
                    className="trackbar"
                    type="range"
                    min={0}
                    max={presets.length - 1}
                    step={1}
                    value={idx}
                    onChange={(e) => setSettings({ ...settings, requested: presets[Number(e.target.value)] })}
                  />
                  <span>More</span>
                </div>
                <div style={{ textAlign: "center", marginTop: 8 }}>
                  {info.desktopW} by {info.desktopH} pixels
                </div>
              </fieldset>
            </div>
          </>
        )}
        {tab === "Plus!" && (
          <fieldset className="groupbox">
            <legend>Visual settings</legend>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={settings.fullDrag}
                onChange={(e) => setSettings({ ...settings, fullDrag: e.target.checked })}
              />
              Show window contents while dragging
            </label>
          </fieldset>
        )}
        {tab !== "Settings" && tab !== "Plus!" && <p style={{ margin: 0 }}>Nothing to change here yet.</p>}
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", flex: "none", gap: 6, marginTop: 8 }}>
        <button className="btn default" onClick={close}>
          <span>OK</span>
        </button>
        <button
          className="btn"
          onClick={() => {
            setSettings(original.current);
            close();
          }}
        >
          <span>Cancel</span>
        </button>
        <button className="btn" onClick={() => (original.current = settings)}>
          <span>
            <u className="acc">A</u>pply
          </span>
        </button>
      </div>
    </div>
  );
}

const round = (n: number) => Math.round(n * 100) / 100;

/** The little monitor picture from the Settings tab, in CSS. */
function Monitor() {
  return (
    <div className="monitor">
      <div className="monitor-bezel">
        <div className="monitor-screen">
          <div className="monitor-taskbar" />
        </div>
      </div>
      <div className="monitor-neck" />
      <div className="monitor-base" />
    </div>
  );
}
