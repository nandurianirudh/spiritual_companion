import "@fontsource/noto-serif-telugu/400.css";
import "@fontsource/noto-serif-telugu/600.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SankalpamScreen } from "./sankalpam/SankalpamScreen";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SankalpamScreen />
  </StrictMode>,
);
