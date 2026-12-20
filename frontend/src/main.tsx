import "@fontsource/noto-serif-telugu/400.css";
import "@fontsource/noto-serif-telugu/600.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { warmSamples } from "./api/client";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Offline support (user decision 2026-12-09): see public/sw.js. Production only, so
// `npm run dev` always shows fresh code.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      // Once the worker is in charge, load the bundled copies so they are saved on the device
      // too: a first visit that goes offline later still has every practice (audit item 14).
      .then(() => warmSamples())
      .catch(() => {
        /* no offline support in this browser session */
      });
  });
}
