import { useEffect, useState } from "react";
import type { Lang } from "../api/client";
import { tx } from "./i18n";

/** Skeleton lines, plus "Still loading…" if it takes more than 3 s (slow network). */
export function Loading({ lang, lines = 2 }: { lang: Lang; lines?: number }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(id);
  }, []);
  return (
    <div aria-busy="true">
      <div className="skeleton" aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} />
        ))}
      </div>
      {slow && (
        <p className="hint" role="status" lang={lang === "te" ? "te" : undefined}>
          {tx(lang, "ఇంకా లోడ్ అవుతోంది…", "Still loading…")}
        </p>
      )}
    </div>
  );
}
