/**
 * A full-width two- (or more-) part switch, the one style for every choice in the app:
 * Settings, "Before you begin" and Vessel setup (user-approved 2026-12-19, picture 02).
 */
export function Seg<V extends string>({ label, hint, value, options, onChange }: { label: string; hint?: string; value: V; options: [V, string][]; onChange: (v: V) => void }) {
  return (
    <div className="field">
      <span className="choice-label">{label}</span>
      <div className="choice" role="group" aria-label={label}>
        {options.map(([v, text]) => (
          <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} lang={/[ఀ-౿]/.test(text) ? "te" : undefined}>
            {text}
          </button>
        ))}
      </div>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}
