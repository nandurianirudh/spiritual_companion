import type { ReactNode } from "react";
import { useSwipe } from "../ui/swipe";

/**
 * One card at a time with a dot strip, Prev/Next and swipe. While it can still
 * move in the swiped direction the deck keeps the swipe; at its first / last
 * step the swipe passes on to the practice flow (`data-swipe-*`).
 */
export function Deck({
  count,
  index,
  onIndex,
  children,
  label,
}: {
  count: number;
  index: number;
  onIndex: (i: number) => void;
  children: ReactNode;
  label: string;
}) {
  const go = (i: number) => onIndex(Math.max(0, Math.min(count - 1, i)));
  const { handlers } = useSwipe({
    onSwipe: (d) => go(index + d),
    can: (d) => index + d >= 0 && index + d < count,
  });
  return (
    <div
      className="deck"
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      data-swipe-owner=""
      data-swipe-prev={index > 0}
      data-swipe-next={index < count - 1}
      {...handlers}
      onKeyDown={(e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        const next = index + d;
        if (!d || next < 0 || next >= count) return; // at the ends the flow's arrow keys take over
        e.stopPropagation();
        go(next);
      }}
    >
      <ol className="dots" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className={i < index ? "done" : i === index ? "current" : undefined} />
        ))}
      </ol>
      <div className="deck-card" aria-live="polite">
        {children}
      </div>
      <div className="deck-nav">
        <button type="button" className="secondary" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous">
          ‹
        </button>
        <span className="deck-count">
          {index + 1} / {count}
        </span>
        <button type="button" className="secondary" onClick={() => go(index + 1)} disabled={index === count - 1} aria-label="Next">
          ›
        </button>
      </div>
    </div>
  );
}
