import type { Lang } from "../api/client";

export function LangToggle({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  return (
    <div className="toggle" role="group" aria-label="Script">
      <button type="button" aria-pressed={lang === "te"} onClick={() => onChange("te")} lang="te">
        తెలుగు
      </button>
      <button type="button" aria-pressed={lang === "en"} onClick={() => onChange("en")}>
        English
      </button>
    </div>
  );
}
