import { type RefObject, useEffect } from "react";
import type { Dir } from "../ui/swipe";

export type FlowNav = { can: (d: Dir) => boolean; go: (d: Dir) => void };

/** ← / → move between cards (desktop), except while typing or while the reader is open. */
export function useFlowKeys(nav: RefObject<FlowNav>, paused: boolean, enter: (d: Dir) => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      const el = e.target as HTMLElement | null;
      if (!d || paused || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (el?.closest?.("input, select, textarea, [contenteditable=true], [role=dialog]")) return;
      if (!nav.current.can(d)) return;
      nav.current.go(d);
      enter(d);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nav, paused, enter]);
}
