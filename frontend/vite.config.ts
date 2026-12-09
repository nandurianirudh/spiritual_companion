import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// In dev, `/v1/*` is proxied to the local FastAPI backend (`uv run uvicorn
// saarathi.api:app` from ../backend), so no CORS setup is needed locally.
// On Vercel the frontend and backend share one origin (see ../vercel.json), so
// VITE_API_URL stays unset; set it only to point a build at another backend.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/v1": "http://localhost:8000",
    },
  },
});
