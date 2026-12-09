import type { Lang, Panchangam } from "../api/client";
import { tx } from "../ui/i18n";

function clock(iso: string | undefined, tz: string, lang: Lang): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat(lang === "te" ? "te-IN" : "en-IN", {
    timeZone: tz,
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

export function PanchangamDetails({ p, lang }: { p: Panchangam; lang: Lang }) {
  const tz = p.location.timezone;
  const t = p.transitions ?? {};

  const changing = (anga: "tithi" | "nakshatra" | "yoga" | "karana") => {
    const tr = t[anga];
    const until = clock(tr?.end_time, tz, lang);
    if (!until) return undefined;
    if (lang === "te") return tr?.next_name ? `${until} వరకు, తరువాత ${tr.next_name}` : `${until} వరకు`;
    return tr?.next_name ? `until ${until}, then ${tr.next_name}` : `until ${until}`;
  };

  const rows: { label: string; value: string; note?: string }[] = [
    { label: tx(lang, "సంవత్సరం", "Samvatsara"), value: p.samvatsara },
    { label: tx(lang, "అయనం", "Ayana"), value: p.ayana },
    { label: tx(lang, "ఋతువు", "Ritu"), value: p.ritu },
    { label: tx(lang, "మాసం", "Masa"), value: p.masa, note: p.is_adhika_masa ? tx(lang, "అధిక మాసం", "Adhika (extra) month") : undefined },
    { label: tx(lang, "పక్షం", "Paksha"), value: p.paksha },
    { label: tx(lang, "తిథి", "Tithi"), value: p.tithi, note: changing("tithi") },
    { label: tx(lang, "వారం", "Vara"), value: p.vara },
    {
      label: tx(lang, "నక్షత్రం", "Nakshatra"),
      value: p.nakshatra_pada ? `${p.nakshatra} · ${tx(lang, "పాదం", "pada")} ${p.nakshatra_pada}` : p.nakshatra,
      note: changing("nakshatra"),
    },
    { label: tx(lang, "యోగం", "Yoga"), value: p.yoga, note: changing("yoga") },
    { label: tx(lang, "కరణం", "Karana"), value: p.karana, note: changing("karana") },
  ];

  const sunrise = clock(p.sunrise, tz, lang);
  const sunset = clock(p.sunset, tz, lang);

  return (
    <details className="details" open lang={lang === "te" ? "te" : undefined}>
      <summary>
        {lang === "te"
          ? `${p.location.city}, ${p.date}${p.ritual_time ? ` ${p.ritual_time}` : ""} పంచాంగం`
          : `Panchangam for ${p.location.city}, ${p.date}${p.ritual_time ? ` at ${p.ritual_time}` : ""}`}
      </summary>
      <dl className="grid">
        {rows.map((r) => (
          <div key={r.label} className="cell">
            <dt>{r.label}</dt>
            <dd>{r.value}</dd>
            {r.note && <dd className="note">{r.note}</dd>}
          </div>
        ))}
      </dl>
      {(sunrise || sunset) && (
        <p className="sun">
          {sunrise && <span>{tx(lang, "సూర్యోదయం", "Sunrise")} {sunrise}</span>}
          {sunset && <span>{tx(lang, "సూర్యాస్తమయం", "Sunset")} {sunset}</span>}
        </p>
      )}
    </details>
  );
}
