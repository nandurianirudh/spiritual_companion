import { useEffect, useState } from "react";
import { fetchSankalpam, type Lang, type Purpose, type SankalpamQuery, type SankalpamResult } from "../api/client";
import { PanchangamDetails } from "./PanchangamDetails";
import { DEFAULT_PLACE, PLACES, nowIn, type Place } from "./places";
import { SankalpamText } from "./SankalpamText";

const HERE_ID = "here";

const PURPOSES: { id: Purpose; label: string }[] = [
  { id: "sandhya_pratah", label: "Sandhyavandanam: morning (prātaḥ)" },
  { id: "sandhya_madhyahnika", label: "Sandhyavandanam: midday (mādhyāhnika)" },
  { id: "sandhya_sayam", label: "Sandhyavandanam: evening (sāyaṁ)" },
  { id: "yajnopavita", label: "Yajnopavita dharana" },
  { id: "pooja", label: "Shodashopachara pooja" },
];

function initialQuery(): SankalpamQuery {
  const { date, time } = nowIn(DEFAULT_PLACE.tz);
  const { city, lat, lng, tz } = DEFAULT_PLACE;
  return { lang: "te", purpose: "sandhya_pratah", name: "", gotra: "", date, time, city, lat, lng, tz };
}

export function SankalpamScreen() {
  // `draft` is what the form shows; `query` is what was last submitted and fetched.
  const [draft, setDraft] = useState<SankalpamQuery>(initialQuery);
  const [placeId, setPlaceId] = useState<string>(DEFAULT_PLACE.id);
  const [here, setHere] = useState<Place | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [query, setQuery] = useState<SankalpamQuery>(draft);
  const [result, setResult] = useState<SankalpamResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    fetchSankalpam(query, { signal: ctrl.signal })
      .then((r) => {
        setResult(r);
        setLoading(false);
      })
      .catch(() => {
        /* aborted by a newer request */
      });
    return () => ctrl.abort();
  }, [query]);

  // Purpose applies at once (like the script toggle), so the closing changes without a separate tap.
  const setPurpose = (purpose: Purpose) => {
    setDraft((d) => ({ ...d, purpose }));
    setQuery((q) => ({ ...q, purpose }));
  };
  // Name/gotra apply when the field loses focus, as well as on Generate.
  const commitWho = () => setQuery((q) => ({ ...q, name: draft.name, gotra: draft.gotra }));

  const setLang = (lang: Lang) => {
    setDraft((d) => ({ ...d, lang }));
    setQuery((q) => ({ ...q, lang }));
  };

  const applyPlace = (p: Place) =>
    setDraft((d) => ({ ...d, city: p.city, lat: p.lat, lng: p.lng, tz: p.tz }));

  const onPlaceChange = (id: string) => {
    if (id === HERE_ID) {
      locate();
      return;
    }
    const p = PLACES.find((x) => x.id === id);
    if (!p) return;
    setPlaceId(id);
    applyPlace(p);
  };

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setGeoError("Location isn't available in this browser.");
      return;
    }
    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p: Place = {
          id: HERE_ID,
          city: "My location",
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
        };
        setHere(p);
        setPlaceId(HERE_ID);
        applyPlace(p);
        setLocating(false);
      },
      () => {
        setGeoError("Couldn't get your location. Pick a city instead.");
        setLocating(false);
      },
      { maximumAge: 10 * 60_000, timeout: 15_000 },
    );
  };

  const useNow = () => setDraft((d) => ({ ...d, ...nowIn(d.tz) }));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery({ ...draft });
  };

  const showing = result && result.kind !== "error" ? result.data : null;

  return (
    <main className="screen">
      <header className="hero">
        <p className="eyebrow">Daily Sandhyavandanam</p>
        <h1>
          Sankalpam <span lang="te">సంకల్పం</span>
        </h1>
        <p className="lede">
          The opening resolve of the ritual, filled in with the exact Panchangam for your date, time and place.
        </p>
      </header>

      <form className="card form" onSubmit={onSubmit} aria-label="Ritual details">
        <div className="field">
          <label htmlFor="purpose">For</label>
          <select
            id="purpose"
            value={draft.purpose}
            onChange={(e) => setPurpose(e.target.value as Purpose)}
          >
            {PURPOSES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        {draft.purpose && !draft.purpose.startsWith("sandhya") && (
          <div className="row">
            <div className="field">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                maxLength={80}
                autoComplete="given-name"
                placeholder="Type your name"
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                onBlur={commitWho}
              />
            </div>
            <div className="field">
              <label htmlFor="gotra">Gotra</label>
              <input
                id="gotra"
                maxLength={40}
                placeholder="Type your gotra"
                value={draft.gotra}
                onChange={(e) => setDraft((d) => ({ ...d, gotra: e.target.value }))}
                onBlur={commitWho}
              />
            </div>
          </div>
        )}
        {draft.purpose && !draft.purpose.startsWith("sandhya") && (!draft.name?.trim() || !draft.gotra?.trim()) && (
          <p className="hint">Until you type your name and gotra, they show as ____ in the Sankalpam.</p>
        )}
        <div className="field">
          <label htmlFor="place">Place</label>
          <select id="place" value={placeId} onChange={(e) => onPlaceChange(e.target.value)}>
            {here && <option value={HERE_ID}>My location ({here.tz})</option>}
            {PLACES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.city}
              </option>
            ))}
            {!here && <option value={HERE_ID}>{locating ? "Locating…" : "Use my location"}</option>}
          </select>
          {geoError && (
            <p className="hint error" role="alert">
              {geoError}
            </p>
          )}
        </div>
        <div className="row">
          <div className="field">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              required
              value={draft.date}
              onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))}
            />
          </div>
          <div className="field">
            <label htmlFor="time">Ritual time</label>
            <input
              id="time"
              type="time"
              required
              value={draft.time}
              onChange={(e) => setDraft((d) => ({ ...d, time: e.target.value }))}
            />
          </div>
        </div>
        <p className="hint">
          Time matters: tithi and nakshatra can change mid-day. Times are local to {draft.city} ({draft.tz}).{" "}
          <button type="button" className="link" onClick={useNow}>
            Use current time
          </button>
        </p>
        <button type="submit" className="primary" disabled={loading}>
          {loading ? "Generating…" : "Generate Sankalpam"}
        </button>
      </form>

      <section className="card result" aria-live="polite" aria-busy={loading}>
        <div className="result-head">
          <h2>Your Sankalpam</h2>
          <LangToggle lang={query.lang} onChange={setLang} />
        </div>

        {result?.kind === "sample" && (
          <p className="notice" role="status">
            <strong>Showing a sample.</strong> {result.reason} This is the Sankalpam for 29 Aug 2026, 06:00,
            Hyderabad, not your selection.
          </p>
        )}
        {result?.kind === "error" && (
          <p className="notice error" role="alert">
            {result.message}
          </p>
        )}

        {loading && !showing ? (
          <div className="skeleton" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
        ) : (
          showing && (
            <div className={loading ? "stale" : undefined}>
              <SankalpamText text={showing.sankalpam} slots={showing.slots ?? {}} lang={query.lang} />
              {showing.desha && (
                <p className="hint">
                  Place line: {showing.desha.region_id === "default" ? "book's wording (no curated place nearby)" : showing.desha.label}
                  {showing.desha.needs_review && " · awaiting priest check"}
                </p>
              )}
              <PanchangamDetails p={showing.panchangam} />
            </div>
          )
        )}
      </section>

      <footer className="footer">
        <p>
          Ritual wording is transcribed from <em>Sandhyavandanam</em> (Krishna Yajurveda) and has not yet been
          verified by a priest. Panchangam data from TeluguPanchangam.app.
        </p>
      </footer>
    </main>
  );
}

function LangToggle({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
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
