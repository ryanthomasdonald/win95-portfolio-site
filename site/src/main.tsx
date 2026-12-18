import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { DisplayProvider } from "./shell/display";
import { WindowManagerProvider } from "./shell/windowManager";
import "./styles/win95.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DisplayProvider>
      <WindowManagerProvider>
        <App />
      </WindowManagerProvider>
    </DisplayProvider>
  </StrictMode>,
);
