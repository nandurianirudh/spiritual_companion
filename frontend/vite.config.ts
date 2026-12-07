import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// In dev, `/v1/*` is proxied to the local FastAPI backend (`uv run uvicorn
// saarathi.api:app` from ../backend), so no CORS setup is needed locally.
// In production, set VITE_API_URL to the deployed backend's origin.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/v1": "http://localhost:8000",
    },
  },
});
