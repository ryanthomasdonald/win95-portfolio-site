import { useState } from "react";
import { useDisplay } from "../shell/display";
import { SIZE_PRESETS } from "../shell/scale";
import { measureText, useFontReady } from "../shell/textLayout";
import { TASKBAR_H, useWM } from "../shell/windowManager";

const TABS = ["Background", "Screen Saver", "Appearance", "Plus!", "Settings"] as const;
type Tab = (typeof TABS)[number];

/**
 * Win95's Display Properties, reused as the site's scaling control.
 * The "Desktop area" slider chooses how big a Win95 pixel is; the readout
 * shows the virtual resolution that gives at the current browser size. Laid out from
 * reference/win95/display-properties-settings.png, without its Font size group.
 */
export function DisplayProperties({ winId }: { winId: string }) {
  const { settings, setSettings, info } = useDisplay();
  const { dispatch } = useWM();
  useFontReady();
  // Changes show at once; Cancel goes back to what was last applied.
  const [applied, setApplied] = useState(settings);
  const [tab, setTab] = useState<Tab>("Settings");

  // Slider runs from "Less" (big pixels) to "More" (small pixels), like Win95.
  const presets = [...SIZE_PRESETS].reverse();
  const idx = Math.max(0, presets.findIndex((p) => p <= settings.requested + 1e-6));

  const close = () => dispatch({ type: "close", id: winId });

  const resolution = `${info.desktopW} by ${info.desktopH} pixels`;
  const changed = (Object.keys(settings) as (keyof typeof settings)[]).some((k) => settings[k] !== applied[k]);

  return (
    <div className="window-body property-sheet">
      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t}
            className={`tab${t === tab ? " selected" : ""}`}
            style={{ width: Math.max(TAB_MIN_W, measureText(t) + 12) + (t === tab ? 4 : 0) }}
            tabIndex={-1}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="tab-panel">
        {tab === "Settings" && (
          <>
            {/* On a very small desktop the picture makes way, so the slider is always in reach. */}
            {info.desktopH - TASKBAR_H >= 380 && (
              <div className="monitor">
                <div className="monitor-taskbar" />
              </div>
            )}
            <div className="settings-groups">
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
              </fieldset>
              <fieldset className="groupbox desktop-area">
                <legend>
                  <u className="acc">D</u>esktop area
                </legend>
                <span className="less">Less</span>
                <input
                  className="trackbar"
                  type="range"
                  aria-label="Desktop area"
                  min={0}
                  max={presets.length - 1}
                  step={1}
                  value={idx}
                  onChange={(e) => setSettings({ ...settings, requested: presets[Number(e.target.value)] })}
                />
                <span className="more">More</span>
                <div className="resolution" style={{ left: centred(resolution, RESOLUTION_W) }}>
                  {resolution}
                </div>
              </fieldset>
            </div>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={settings.crisp}
                onChange={(e) => setSettings({ ...settings, crisp: e.target.checked })}
              />
              Snap to whole screen pixels
            </label>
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
      <div className="sheet-buttons">
        <button className="btn default" style={buttonPad("OK")} onClick={close}>
          <span>OK</span>
        </button>
        <button
          className="btn"
          style={buttonPad("Cancel")}
          onClick={() => {
            setSettings(applied);
            close();
          }}
        >
          <span>Cancel</span>
        </button>
        <button className="btn" style={buttonPad("Apply")} disabled={!changed} onClick={() => setApplied(settings)}>
          <span>
            <u className="acc">A</u>pply
          </span>
        </button>
      </div>
    </div>
  );
}

/** Tabs: the label and 6px either side, at least this wide; the selected one is 4px wider. */
const TAB_MIN_W = 42;
/** The resolution's text is centred in a box this wide; a standard button's width. */
const RESOLUTION_W = 170;
const BUTTON_W = 75;

/** Where centred text starts, on a whole pixel (CSS centring can land on half of one, and blur). */
const centred = (text: string, width: number) => Math.floor((width - measureText(text)) / 2);

const buttonPad = (label: string) => ({ width: BUTTON_W, padding: `0 0 0 ${centred(label, BUTTON_W)}px`, textAlign: "left" as const });

const round = (n: number) => Math.round(n * 100) / 100;
