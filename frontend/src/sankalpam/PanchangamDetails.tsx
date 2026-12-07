import type { Panchangam } from "../api/client";

function clock(iso: string | undefined, tz: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: tz,
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

export function PanchangamDetails({ p }: { p: Panchangam }) {
  const tz = p.location.timezone;
  const t = p.transitions ?? {};

  const changing = (anga: "tithi" | "nakshatra" | "yoga" | "karana") => {
    const tr = t[anga];
    const until = clock(tr?.end_time, tz);
    if (!until) return undefined;
    return tr?.next_name ? `until ${until}, then ${tr.next_name}` : `until ${until}`;
  };

  const rows: { label: string; value: string; note?: string }[] = [
    { label: "Samvatsara", value: p.samvatsara },
    { label: "Ayana", value: p.ayana },
    { label: "Ritu", value: p.ritu },
    { label: "Masa", value: p.masa, note: p.is_adhika_masa ? "Adhika (extra) month" : undefined },
    { label: "Paksha", value: p.paksha },
    { label: "Tithi", value: p.tithi, note: changing("tithi") },
    { label: "Vara", value: p.vara },
    {
      label: "Nakshatra",
      value: p.nakshatra_pada ? `${p.nakshatra} · pada ${p.nakshatra_pada}` : p.nakshatra,
      note: changing("nakshatra"),
    },
    { label: "Yoga", value: p.yoga, note: changing("yoga") },
    { label: "Karana", value: p.karana, note: changing("karana") },
  ];

  const sunrise = clock(p.sunrise, tz);
  const sunset = clock(p.sunset, tz);

  return (
    <details className="details" open>
      <summary>
        Panchangam for {p.location.city}, {p.date}
        {p.ritual_time ? ` at ${p.ritual_time}` : ""}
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
          {sunrise && <span>Sunrise {sunrise}</span>}
          {sunset && <span>Sunset {sunset}</span>}
        </p>
      )}
    </details>
  );
}
