import { useDisplay } from "./shell/display";
import { Desktop } from "./shell/Desktop";
import { Taskbar } from "./shell/Taskbar";

export function App() {
  const { info } = useDisplay();
  return (
    <div className="screen" style={{ "--scale": info.scale } as React.CSSProperties}>
      <Desktop />
      <Taskbar />
    </div>
  );
}
