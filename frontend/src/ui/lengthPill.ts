/**
 * Whether the header shows the Short/Long pill. Only screens where the choice
 * changes what is shown ask for it: practice flows, and a Library text that has
 * a short version. Everywhere else (Today, Library list, building blocks, You,
 * About) the header stays empty; the default lives in You > Settings.
 */
import { useEffect, useSyncExternalStore } from "react";

let wanted = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Call from a screen: the pill shows while `show` is true and the screen is mounted. */
export function useLengthPill(show: boolean) {
  useEffect(() => {
    if (!show) return;
    wanted += 1;
    emit();
    return () => {
      wanted -= 1;
      emit();
    };
  }, [show]);
}

export function useLengthPillShown(): boolean {
  return useSyncExternalStore(subscribe, () => wanted > 0, () => false);
}
