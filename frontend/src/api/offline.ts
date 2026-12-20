/**
 * Connection state for the header's Offline strip, and recovery when the
 * connection comes back (user feedback 2026-12-09: going back online must not
 * need a manual reload).
 *
 * - Offline: set when a book text came from the device-saved copy or the bundled
 *   sample, or at once when the browser reports it went offline.
 * - Back online: on the browser's `online` event, check the service is reachable
 *   (`/health`, never cached), then clear the strip and bump `useReconnects()`.
 *   Every data hook lists that number in its effect deps, so it fetches again
 *   and swaps the saved copy for the live one without a reload.
 */
import { useSyncExternalStore } from "react";

let offline = false;
/** True while some text on screen is the copy bundled with the app (no device-saved copy either). */
let bundled = false;
let reconnects = 0;
const listeners = new Set<() => void>();
const onReconnect = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function set(v: boolean) {
  if (offline === v && (v || !bundled)) return;
  offline = v;
  if (!v) bundled = false;
  emit();
}

export const markOffline = () => set(true);
export const markLive = () => set(false);
export const isOffline = () => offline;
export function markBundled() {
  offline = true;
  if (bundled) return emit();
  bundled = true;
  emit();
}
const isBundled = () => bundled;
/** The Offline strip says which copy is showing: saved on this device, or bundled with the app. */
export function useBundled(): boolean {
  return useSyncExternalStore(subscribe, isBundled, isBundled);
}

/** Called (before hooks refetch) whenever the connection is back; the client clears its memo here. */
export function whenReconnected(fn: () => void) {
  onReconnect.add(fn);
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useOffline(): boolean {
  return useSyncExternalStore(subscribe, isOffline, isOffline);
}

const getReconnects = () => reconnects;
/** Goes up by one each time the connection comes back; put it in a fetching effect's deps. */
export function useReconnects(): number {
  return useSyncExternalStore(subscribe, getReconnects, getReconnects);
}

/** Exported for tests: the service answered again. */
export function reconnected() {
  onReconnect.forEach((fn) => fn());
  reconnects += 1;
  offline = false;
  bundled = false;
  emit();
}

async function probe(tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch("/health", { cache: "no-store" });
      // Only the service's JSON counts: a dev server answers /health with index.html (audit item 31).
      if (res.ok && (res.headers.get("content-type") ?? "").includes("json")) return reconnected();
    } catch {
      /* still offline */
    }
    await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
  }
}

if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("offline", markOffline);
  window.addEventListener("online", () => {
    if (offline) void probe();
  });
}
