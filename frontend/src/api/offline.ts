/**
 * "Offline" state for the header badge: true once a book text came from the copy
 * saved on this device (or the bundled sample) instead of the live service, false
 * again on the next live answer.
 */
import { useSyncExternalStore } from "react";

let offline = false;
const listeners = new Set<() => void>();

function set(v: boolean) {
  if (offline === v) return;
  offline = v;
  listeners.forEach((l) => l());
}

export const markOffline = () => set(true);
export const markLive = () => set(false);
export const isOffline = () => offline;

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useOffline(): boolean {
  return useSyncExternalStore(subscribe, isOffline, isOffline);
}
