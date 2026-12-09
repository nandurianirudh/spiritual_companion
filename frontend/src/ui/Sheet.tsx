import { type ReactNode, useRef } from "react";
import { useDialog } from "./useDialog";

/**
 * A bottom sheet (the reader's jump list and the flow's step list): tap outside,
 * ✕ or Esc closes it; focus is trapped inside while open and returns after.
 */
export function Sheet({
  label,
  onClose,
  children,
  closeLabel,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
  closeLabel?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  useDialog(ref, onClose);
  return (
    <div className="ra-sheet-wrap" onClick={onClose} data-noswipe="">
      <div ref={ref} className="ra-sheet" role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <div className="grab" aria-hidden="true" />
          {closeLabel && (
            <button type="button" className="sheet-close" onClick={onClose} aria-label={closeLabel}>
              ✕
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
