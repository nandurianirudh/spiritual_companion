import "@fontsource/noto-serif-telugu/400.css";
import "@fontsource/noto-serif-telugu/600.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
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
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* no offline support in this browser session */
    });
  });
}
