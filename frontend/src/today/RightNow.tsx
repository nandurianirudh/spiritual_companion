import { useEffect, useState } from "react";
import { fetchPanchangam, type Lang, type Panchangam } from "../api/client";
import { useReconnects } from "../api/offline";
import { PURPOSE_LABELS, sandhyaForTime } from "../practices/sandhya";
import { clockIn, nowIn, placeName, zoneLabel } from "../sankalpam/places";
import { tx } from "../ui/i18n";

/** The last right-now values this device saw, shown (with their time) when the network is down. */
const SAVED_KEY = "saarathi.rightnow.v1";
type Saved = { at: number; lang: Lang; lat: number; lng: number; p: Panchangam };

function readSaved(lang: Lang, lat: number, lng: number): Saved | null {
  try {
    const s = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "null") as Saved | null;
    return s && s.lang === lang && s.lat.toFixed(2) === lat.toFixed(2) && s.lng.toFixed(2) === lng.toFixed(2) && s.p?.masa ? s : null;
  } catch {
    return null;
  }
}

function writeSaved(s: Saved) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(s));
  } catch {
    // Storage off: nothing to show offline next time.
  }
}

export type Place = { city: string; te?: string; lat: number; lng: number; tz: string };

/**
 * Home's first card (user-approved 2026-12-20, picture 26): the panchangam right now for the
 * place in You, with times in the chosen time zone. Same data and cache as the Sankalpam.
 */
export function RightNow({ lang, place, tz }: { lang: Lang; place: Place; tz: string }) {
  const net = useReconnects();
  const [got, setGot] = useState<{ p: Panchangam; at: number; saved: boolean } | null>(null);
  const [failed, setFailed] = useState(false);
  const { lat, lng, city } = place;
  const placeTz = place.tz;

  useEffect(() => {
    let live = true;
    const { date, time } = nowIn(placeTz);
    fetchPanchangam({ lang, date, time, city, lat, lng, tz: placeTz }).then((p) => {
      if (!live) return;
      if (p) {
        const at = Date.now();
        writeSaved({ at, lang, lat, lng, p });
        setGot({ p, at, saved: false });
        setFailed(false);
        return;
      }
      const s = readSaved(lang, lat, lng);
      setGot(s ? { p: s.p, at: s.at, saved: true } : null);
      setFailed(!s);
    });
    return () => {
      live = false;
    };
  }, [lang, city, lat, lng, placeTz, net]);

  const now = new Date();
  const zone = zoneLabel(tz);
  const clock = (iso: string | number | Date) => `${clockIn(typeof iso === "string" ? Date.parse(iso) : iso, tz, lang)}`;
  const dayOf = (instant: number) => nowIn(tz, new Date(instant)).date;
  const today = nowIn(tz, now).date;
  const day = new Intl.DateTimeFormat(lang === "te" ? "te-IN" : "en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: tz }).format(now);
  const tl = lang === "te" ? "te" : undefined;

  const until = (t?: { end_time?: string; next_name?: string | null }) => {
    if (!t?.end_time) return null;
    const end = Date.parse(t.end_time);
    if (!Number.isFinite(end)) return null;
    const when = `${dayOf(end) !== today ? tx(lang, "రేపు ", "tomorrow ") : ""}${clock(end)}`;
    return t.next_name ? tx(lang, `${when} వరకు, తర్వాత ${t.next_name}`, `till ${when}, then ${t.next_name}`) : tx(lang, `${when} వరకు`, `till ${when}`);
  };

  const savedWhen = (at: number) =>
    dayOf(at) === today ? clock(at) : `${new Intl.DateTimeFormat(lang === "te" ? "te-IN" : "en-IN", { day: "numeric", month: "short", timeZone: tz }).format(at)}, ${clock(at)}`;

  const p = got?.p;
  const tr = p?.transitions ?? {};
  const cells: [string, string, string | null][] = p
    ? [
        [tx(lang, "మాసం", "Masa"), `${p.is_adhika_masa ? tx(lang, "అధిక ", "Adhika ") : ""}${p.masa}`, null],
        [tx(lang, "పక్షం", "Paksha"), p.paksha, null],
        [tx(lang, "తిథి", "Tithi"), p.tithi, until(tr.tithi)],
        [
          tx(lang, "నక్షత్రం", "Nakshatra"),
          p.nakshatra_pada ? tx(lang, `${p.nakshatra}, ${p.nakshatra_pada}వ పాదం`, `${p.nakshatra}, pada ${p.nakshatra_pada}`) : p.nakshatra,
          until(tr.nakshatra),
        ],
        [tx(lang, "వారం", "Vara"), p.vara, null],
        [tx(lang, "ఇప్పటి సంధ్య", "Sandhya now"), PURPOSE_LABELS[sandhyaForTime(nowIn(placeTz).time)][lang], null],
      ]
    : [];

  return (
    <section className="card rightnow" aria-labelledby="rightnow-day" lang={tl}>
      <p className="rn-eyebrow">
        {tx(lang, "ఇప్పుడు", "Right now")} · {placeName(place, lang)} · <time dateTime={now.toISOString()}>{`${clock(now)} ${zone}`}</time>
      </p>
      <h2 id="rightnow-day" className="rn-day">
        {day}
      </h2>
      {p ? (
        <>
          <p className="rn-year">
            {tx(lang, `${p.samvatsara} నామ సంవత్సరం`, `${p.samvatsara} samvatsara`)} · {p.ayana} · {p.ritu}
          </p>
          <dl className="rn-grid">
            {cells.map(([k, v, sub]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>
                  {v}
                  {sub && <small>{sub}</small>}
                </dd>
              </div>
            ))}
          </dl>
          <div className="rn-foot">
            <span>
              {tx(lang, "సూర్యోదయం", "Sunrise")} {clock(p.sunrise)} · {tx(lang, "సూర్యాస్తమయం", "Sunset")} {clock(p.sunset)}
            </span>
            <details className="rn-more">
              <summary>{tx(lang, "యోగం, కరణం", "Yoga and karana")}</summary>
              <dl className="rn-grid">
                <div>
                  <dt>{tx(lang, "యోగం", "Yoga")}</dt>
                  <dd>
                    {p.yoga}
                    {until(tr.yoga) && <small>{until(tr.yoga)}</small>}
                  </dd>
                </div>
                <div>
                  <dt>{tx(lang, "కరణం", "Karana")}</dt>
                  <dd>
                    {p.karana}
                    {until(tr.karana) && <small>{until(tr.karana)}</small>}
                  </dd>
                </div>
              </dl>
            </details>
          </div>
          {got?.saved && (
            <p className="hint">
              {tx(lang, `ఇంటర్నెట్ లేదు: ఇవి ${savedWhen(got.at)} ${zone} నాటి విలువలు.`, `Offline: these are the values from ${savedWhen(got.at)} ${zone}.`)}
            </p>
          )}
        </>
      ) : failed ? (
        <p className="hint">{tx(lang, "ఇప్పుడు పంచాంగం తీసుకురాలేకపోయాం. ఇంటర్నెట్ వచ్చాక మళ్ళీ చూపిస్తాం.", "Couldn't fetch the panchangam just now. It shows again once you're online.")}</p>
      ) : (
        <div className="rn-loading" aria-hidden="true" />
      )}
    </section>
  );
}
