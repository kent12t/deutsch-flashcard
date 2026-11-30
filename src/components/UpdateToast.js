import React, { useEffect, useState } from "react";
import { T } from "../lib/i18n";

// Listens for the "pwa-update" event dispatched from src/index.js.
// event.detail is the function that activates the waiting service worker.
export default function UpdateToast() {
  const [apply, setApply] = useState(null);

  useEffect(() => {
    const onUpdate = (e) => setApply(() => e.detail);
    window.addEventListener("pwa-update", onUpdate);
    return () => window.removeEventListener("pwa-update", onUpdate);
  }, []);

  if (!apply) return null;
  return (
    <div className="toasts" role="status">
      <div className="toast" style={{ pointerEvents: "auto" }}>
        <div className="toast-text" style={{ flex: 1 }}><T k="app.updateAvailable" /></div>
        <button className="btn" onClick={() => apply(true)}><T k="app.reload" /></button>
      </div>
    </div>
  );
}
