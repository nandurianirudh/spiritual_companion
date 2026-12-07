/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Origin of the deployed backend, e.g. https://api.example.com. Empty = same origin (dev proxy). */
  readonly VITE_API_URL?: string;
  /** "1" to always show the bundled sample instead of calling the API. */
  readonly VITE_USE_SAMPLE?: string;
}
