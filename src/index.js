import React from "react";
import ReactDOM from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import UpdateToast from "./components/UpdateToast";
import "./styles.css";
import "./styles/home.css";
import "./styles/layout.css";
import "./styles/journey.css";
import { startSync } from "./lib/sync";

startSync();

// iOS Safari doesn't resize the layout viewport for the keyboard, so bottom-pinned
// UI ends up hidden behind it. Expose the covered height as --kb so CSS can lift it.
const vv = window.visualViewport;
if (vv) {
  const root = document.documentElement;
  const update = () => {
    const kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
    root.style.setProperty("--kb", `${kb}px`);
    // iOS scrolls the visual viewport inside the layout viewport when the keyboard opens;
    // offset top-sticky headers so they follow it.
    root.style.setProperty("--vv-top", `${Math.max(0, Math.round(vv.offsetTop))}px`);
  };
  vv.addEventListener("resize", update);
  vv.addEventListener("scroll", update);
  update();
}

const updateSW = registerSW({
  onNeedRefresh() {
    window.dispatchEvent(new CustomEvent("pwa-update", { detail: updateSW }));
  },
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
    <UpdateToast />
  </React.StrictMode>
);
