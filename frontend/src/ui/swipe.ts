import { type CSSProperties, type TouchEvent, useCallback, useRef, useState } from "react";

/**
 * Sideways swipe, shared by the practice flow (card to card) and the guide
 * decks (Achamanam / Pranayamam steps). Only a mostly-sideways drag counts,
 * so scrolling a long card never flips it.
 *
 * - `[data-noswipe]` (japa / round counters, the breath ring) and form fields
 *   never start a swipe.
 * - An inner `[data-swipe-owner]` (a deck) that can still move in the swiped
 *   direction keeps the gesture (`data-swipe-prev` / `data-swipe-next`); at
 *   its first / last step the gesture passes to the outer flow.
 */
export type Dir = 1 | -1;

const LOCK_PX = 10; // movement before we decide sideways vs scroll
const SIDEWAYS = 1.5; // |dx| must beat |dy| by this much
const FLICK_PX = 40;
const FLICK_MS = 300;
const COMMIT_SHARE = 0.3; // or drag past 30% of the width

export function reducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** Whether a sideways gesture from (dx, dy) is a swipe; null while it's too small to tell. */
export function classify(dx: number, dy: number): "x" | "y" | null {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < LOCK_PX) return null;
  return Math.abs(dx) > Math.abs(dy) * SIDEWAYS ? "x" : "y";
}

/** Whether a released drag moves to the next / previous item. */
export function commits(dx: number, ms: number, width: number): boolean {
  const d = Math.abs(dx);
  return d > width * COMMIT_SHARE || (d > FLICK_PX && ms < FLICK_MS);
}

/** Swiping left (dx < 0) goes forward. */
export const dirOf = (dx: number): Dir => (dx < 0 ? 1 : -1);

function blocked(target: EventTarget | null, owner: Element, dir: Dir | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest("input, select, textarea, [contenteditable=true], [data-noswipe]")) return true;
  if (dir === null) return false;
  const inner = target.closest("[data-swipe-owner]");
  if (!inner || inner === owner) return false;
  return (inner as HTMLElement).dataset[dir === 1 ? "swipeNext" : "swipePrev"] === "true";
}

export function useSwipe({
  onSwipe,
  can,
  disabled = false,
  follow = false,
}: {
  onSwipe: (dir: Dir) => void;
  /** Whether there is an item that way, asked at gesture time. */
  can: (dir: Dir) => boolean;
  disabled?: boolean;
  /** Move the element with the finger and slide the next one in (the flow); decks just switch. */
  follow?: boolean;
}) {
  const start = useRef<{ x: number; y: number; t: number; target: EventTarget | null; lock: "x" | "y" | null } | null>(null);
  const [dx, setDx] = useState(0);
  const [phase, setPhase] = useState<"idle" | "drag" | "settle" | "enter">("idle");
  const moving = follow && !reducedMotion();

  /** Slide the new item in from the side it came from (also used for arrow keys / buttons if wanted). */
  const enter = useCallback(
    (dir: Dir) => {
      if (!moving) return;
      setPhase("enter");
      setDx(dir * 60);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setPhase("settle");
          setDx(0);
        }),
      );
    },
    [moving],
  );

  const reset = () => {
    start.current = null;
    setPhase("settle");
    setDx(0);
  };

  const handlers = {
    onTouchStart: (e: TouchEvent<HTMLElement>) => {
      const p = e.touches[0];
      if (disabled || !p || e.touches.length > 1 || blocked(e.target, e.currentTarget, null)) {
        start.current = null;
        return;
      }
      start.current = { x: p.clientX, y: p.clientY, t: Date.now(), target: e.target, lock: null };
    },
    onTouchMove: (e: TouchEvent<HTMLElement>) => {
      const s = start.current;
      const p = e.touches[0];
      if (!s || !p) return;
      const x = p.clientX - s.x;
      const y = p.clientY - s.y;
      if (s.lock === null) {
        s.lock = classify(x, y);
        if (s.lock === "x" && blocked(s.target, e.currentTarget, dirOf(x))) s.lock = "y";
      }
      if (s.lock !== "x" || !moving) return;
      const allowed = can(dirOf(x));
      setPhase("drag");
      setDx(allowed ? x : x * 0.25); // rubber band at the ends
    },
    onTouchEnd: (e: TouchEvent<HTMLElement>) => {
      const s = start.current;
      const p = e.changedTouches[0];
      if (!s || !p) return reset();
      const x = p.clientX - s.x;
      const lock = s.lock ?? classify(x, p.clientY - s.y);
      const dir = dirOf(x);
      const ok =
        lock === "x" &&
        !blocked(s.target, e.currentTarget, dir) &&
        can(dir) &&
        commits(x, Date.now() - s.t, e.currentTarget.offsetWidth || window.innerWidth);
      start.current = null;
      if (!ok) return reset();
      setPhase("idle");
      setDx(0);
      onSwipe(dir);
      enter(dir);
    },
    onTouchCancel: () => reset(),
  };

  const style: CSSProperties | undefined = !moving
    ? undefined
    : {
        transform: dx ? `translateX(${dx}px)` : undefined,
        opacity: phase === "enter" ? 0 : undefined,
        transition:
          phase === "settle" ? "transform 220ms cubic-bezier(.2,.8,.2,1), opacity 220ms ease-out" : "none",
      };

  return { handlers, style, enter };
}
