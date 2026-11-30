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
