import { useEffect, useState } from "react";
import { checkPlace, fetchSankalpam, type Lang, type Purpose, type SankalpamQuery, type SankalpamResult } from "../api/client";
import { href } from "../nav/route";
import { placeOf, useProfile, type Profile } from "../profile/profile";
import { PanchangamDetails } from "./PanchangamDetails";
import { PLACES, nowIn, type Place } from "./places";
import { SankalpamFailure } from "./SankalpamFailure";
import { SankalpamText } from "./SankalpamText";
import { failureText, t } from "../ui/i18n";

const HERE_ID = "here";

const PURPOSES: { id: Purpose; label: string }[] = [
  { id: "sandhya_pratah", label: "Sandhyavandanam: morning (prātaḥ)" },
  { id: "sandhya_madhyahnika", label: "Sandhyavandanam: midday (mādhyāhnika)" },
  { id: "sandhya_sayam", label: "Sandhyavandanam: evening (sāyaṁ)" },
  { id: "yajnopavita", label: "Yajnopavita dharana" },
  { id: "pooja", label: "Shodashopachara pooja" },
];

function initialQuery(profile: Profile): SankalpamQuery {
  const place = placeOf(profile);
  const { date, time } = nowIn(place.tz);
  const { city, lat, lng, tz } = place;
  return { lang: profile.lang, purpose: "sandhya_pratah", name: profile.name, gotra: profile.gotra, date, time, city, lat, lng, tz };
}

export function SankalpamScreen() {
  // `draft` is what the form shows; `query` is what was last submitted and fetched.
  const [profile] = useProfile();
  const [draft, setDraft] = useState<SankalpamQuery>(() => initialQuery(profile));
  const [placeId, setPlaceId] = useState<string>(profile.placeId);
  const [here, setHere] = useState<Place | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [query, setQuery] = useState<SankalpamQuery>(draft);
  const [result, setResult] = useState<SankalpamResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [blanks, setBlanks] = useState(false);
  // The field a 400 (or the same check before sending) blames, shown under that field.
  const [badField, setBadField] = useState<string | null>(null);
  const lang = profile.lang;

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    fetchSankalpam(query, { signal: ctrl.signal })
      .then((r) => {
        setResult(r);
        setLoading(false);
        setBadField(r.kind === "invalid" ? r.param : null);
        if (r.kind === "live") setBlanks(false);
      })
      .catch(() => {
        /* aborted by a newer request */
      });
    return () => ctrl.abort();
  }, [query]);

  const retry = () => setQuery((q) => ({ ...q }));

  // Purpose applies at once (like the script toggle), so the closing changes without a separate tap.
  const setPurpose = (purpose: Purpose) => {
    setDraft((d) => ({ ...d, purpose }));
    setQuery((q) => ({ ...q, purpose }));
  };

  // Script follows the header's తె/En pill (saved in Profile).
  useEffect(() => {
    const lang: Lang = profile.lang;
    setDraft((d) => (d.lang === lang ? d : { ...d, lang }));
    setQuery((q) => (q.lang === lang ? q : { ...q, lang }));
  }, [profile.lang]);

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
    const bad = checkPlace(draft);
    setBadField(bad);
    if (bad) return;
    setQuery({ ...draft });
  };

  const showing = result && (result.kind === "live" || result.kind === "sample") ? result.data : null;
  const fieldError = (param: string) =>
    badField === param ? (
      <p className="hint error" id={`${param}-error`} role="alert">
        {failureText(lang, { kind: "invalid", param })}
      </p>
    ) : null;
  const invalidAttrs = (param: string) =>
    badField === param ? { "aria-invalid": true, "aria-describedby": `${param}-error` } : {};

  return (
    <main className="screen">
      <header className="hero">
        <a className="back floating" href={href.library()} aria-label="Back to Library">‹</a>
        <p className="eyebrow">Library</p>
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
          <p className="hint">
            {profile.name && profile.gotra ? `Name and gotra from your profile: ${profile.name}, ${profile.gotra}. ` : "No name or gotra yet; they show as blanks. "}
            <a href={href.profile}>Edit profile</a>
          </p>
        )}
        <div className="field">
          <label htmlFor="place">Place</label>
          <select id="place" value={placeId} onChange={(e) => onPlaceChange(e.target.value)} {...invalidAttrs(badField === "lng" || badField === "tz" ? badField : "lat")}>
            {here && <option value={HERE_ID}>My location ({here.tz})</option>}
            {PLACES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.city}
              </option>
            ))}
            {!here && <option value={HERE_ID}>{locating ? "Locating…" : "Use my location"}</option>}
          </select>
          {fieldError("lat") ?? fieldError("lng") ?? fieldError("tz")}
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
              {...invalidAttrs("date")}
            />
            {fieldError("date")}
          </div>
          <div className="field">
            <label htmlFor="time">Ritual time</label>
            <input
              id="time"
              type="time"
              required
              value={draft.time}
              onChange={(e) => setDraft((d) => ({ ...d, time: e.target.value }))}
              {...invalidAttrs("time")}
            />
            {fieldError("time")}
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
        </div>

        {result?.kind === "sample" && (
          <p className="notice" role="status">
            <strong>Showing a sample.</strong> This is the Sankalpam for 29 Aug 2026, 06:00, Hyderabad, not your
            selection.
          </p>
        )}
        {result && !loading && (result.kind === "rate_limited" || result.kind === "unavailable") && (
          <SankalpamFailure
            failure={result}
            lang={lang}
            purpose={query.purpose ?? "sandhya_pratah"}
            blanks={blanks}
            onRetry={retry}
            onBlanks={() => setBlanks(true)}
          />
        )}
        {result?.kind === "invalid" && !loading && (
          <p className="notice error" role="alert">
            {failureText(lang, result)}
          </p>
        )}
        {showing?.location_default && <p className="hint">{t(lang, "defaultPlace")}</p>}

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
