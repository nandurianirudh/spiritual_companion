import { useRef, type ReactNode } from "react";

/** One card at a time with a dot strip, Prev/Next and swipe. */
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
  const startX = useRef<number | null>(null);
  const go = (i: number) => onIndex(Math.max(0, Math.min(count - 1, i)));
  return (
    <div
      className="deck"
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      onTouchStart={(e) => (startX.current = e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        const x0 = startX.current;
        const x1 = e.changedTouches[0]?.clientX;
        startX.current = null;
        if (x0 == null || x1 == null || Math.abs(x1 - x0) < 40) return;
        go(index + (x1 < x0 ? 1 : -1));
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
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
