import { useEffect, useState } from "react";
import { checkPlace, fetchSankalpam, type Lang, type Purpose, type SankalpamQuery, type SankalpamResult } from "../api/client";
import { useReconnects } from "../api/offline";
import { href } from "../nav/route";
import { HERE_ID, placeOf, useProfile, type Profile } from "../profile/profile";
import { PanchangamDetails } from "./PanchangamDetails";
import { PLACES, convertClock, nowIn, placeName, zoneLabel, type Place } from "./places";
import { SankalpamFailure } from "./SankalpamFailure";
import { SankalpamText } from "./SankalpamText";
import { backLabel, failureText, t, tx } from "../ui/i18n";
import { useTitle } from "../ui/useTitle";
import { Loading } from "../ui/Loading";


const PURPOSES: { id: Purpose; label: string; te: string }[] = [
  { id: "sandhya_pratah", label: "Sandhyavandanam: morning (prātaḥ)", te: "ప్రాతః సంధ్యావందనం" },
  { id: "sandhya_madhyahnika", label: "Sandhyavandanam: midday (mādhyāhnika)", te: "మాధ్యాహ్నిక సంధ్యావందనం" },
  { id: "sandhya_sayam", label: "Sandhyavandanam: evening (sāyaṁ)", te: "సాయం సంధ్యావందనం" },
  { id: "yajnopavita", label: "Yajnopavita dharana", te: "యజ్ఞోపవీత ధారణ" },
  { id: "pooja", label: "Shodashopachara pooja", te: "షోడశోపచార పూజ" },
];

/**
 * The form's date and time are on the user's own clock (their time zone in Settings, India by
 * default, user-approved 2026-12-20); the Panchangam is worked out at the place, so the request
 * carries the same moment on the place's clock. Opens on pooja at the current time (2026-12-19).
 */
function initialDraft(profile: Profile): SankalpamQuery {
  const { city, lat, lng, tz } = placeOf(profile);
  return { lang: profile.lang, purpose: "pooja", name: profile.name, gotra: profile.gotra, ...nowIn(profile.tz), city, lat, lng, tz };
}

/** The draft (user's clock) as a request (place's clock). */
function toPlaceClock(d: SankalpamQuery, userTz: string): SankalpamQuery {
  if (!d.date || !d.time || !/^\d{1,2}:\d{2}$/.test(d.time)) return { ...d };
  return { ...d, ...convertClock(d.date, d.time, userTz, d.tz) };
}

export function SankalpamScreen() {
  // `draft` is what the form shows; `query` is what was last submitted and fetched.
  const [profile] = useProfile();
  const [draft, setDraft] = useState<SankalpamQuery>(() => initialDraft(profile));
  const [placeId, setPlaceId] = useState<string>(profile.placeId);
  const [here, setHere] = useState<Place | null>(() => (profile.placeId === HERE_ID ? placeOf(profile) : null));
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [query, setQuery] = useState<SankalpamQuery>(() => toPlaceClock(draft, profile.tz));
  const [result, setResult] = useState<SankalpamResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [blanks, setBlanks] = useState(false);
  // The field a 400 (or the same check before sending) blames, shown under that field.
  const [badField, setBadField] = useState<string | null>(null);
  const lang = profile.lang;
  const tl = lang === "te" ? "te" : undefined;
  useTitle(tx(lang, "సంకల్పం", "Sankalpam"));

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
  // Connection back: fetch the same query again (replaces a failure card or blanks).
  const net = useReconnects();
  useEffect(() => {
    if (net) setQuery((q) => ({ ...q }));
  }, [net]);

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
      setGeoError(tx(lang, "ఈ బ్రౌజర్‌లో స్థానం అందుబాటులో లేదు.", "Location isn't available in this browser."));
      return;
    }
    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p: Place = {
          id: HERE_ID,
          city: tx(lang, "నా స్థానం", "My location"),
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
        setGeoError(tx(lang, "మీ స్థానం తెలియలేదు. ఒక నగరం ఎంచుకోండి.", "Couldn't get your location. Pick a city instead."));
        setLocating(false);
      },
      { maximumAge: 10 * 60_000, timeout: 15_000 },
    );
  };

  const useNow = () => setDraft((d) => ({ ...d, ...nowIn(profile.tz) }));
  const zone = zoneLabel(profile.tz);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bad = checkPlace(draft);
    setBadField(bad);
    if (bad) return;
    setQuery(toPlaceClock(draft, profile.tz));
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
      {/* Same header as every Library page: back, small "Library", the title (audit item 12). */}
      <header className="flow-head">
        <a className="back" href={href.library()} aria-label={backLabel(lang, "library")}>
          ‹
        </a>
        <div>
          <p className="eyebrow" lang={tl}>
            {t(lang, "library")}
          </p>
          <h1 className="flow-title" lang={tl}>
            {tx(lang, "సంకల్పం", "Sankalpam")}
          </h1>
        </div>
      </header>
      <p className="hint" lang={tl}>
          {tx(
            lang,
            "కర్మ ప్రారంభంలో చెప్పే సంకల్పం, మీ తేదీ, సమయం, ప్రదేశానికి సరైన పంచాంగంతో.",
            "The opening resolve of the ritual, filled in with the exact Panchangam for your date, time and place.",
          )}
      </p>

      <form className="card form" onSubmit={onSubmit} aria-label={tx(lang, "కర్మ వివరాలు", "Ritual details")} lang={tl} noValidate>
        <div className="field">
          <label htmlFor="purpose">{tx(lang, "దేనికి", "For")}</label>
          <select
            id="purpose"
            value={draft.purpose}
            onChange={(e) => setPurpose(e.target.value as Purpose)}
          >
            {PURPOSES.map((p) => (
              <option key={p.id} value={p.id}>
                {lang === "te" ? p.te : p.label}
              </option>
            ))}
          </select>
        </div>
        {draft.purpose && !draft.purpose.startsWith("sandhya") && (
          <p className="hint">
            {profile.name && profile.gotra
              ? tx(lang, `మీ వివరాల నుండి పేరు, గోత్రం: ${profile.name}, ${profile.gotra}. `, `Name and gotra from your profile: ${profile.name}, ${profile.gotra}. `)
              : tx(lang, "పేరు, గోత్రం ఇంకా ఇవ్వలేదు; ఖాళీలుగా వస్తాయి. ", "No name or gotra yet; they show as blanks. ")}
            <a className="link" href={href.profile}>
              {tx(lang, "వివరాలు మార్చండి ›", "Edit profile ›")}
            </a>
          </p>
        )}
        <div className="field">
          <label htmlFor="place">{tx(lang, "ప్రదేశం", "Place")}</label>
          <select id="place" value={placeId} onChange={(e) => onPlaceChange(e.target.value)} {...invalidAttrs(badField === "lng" || badField === "tz" ? badField : "lat")}>
            {here && <option value={HERE_ID}>{tx(lang, "నా స్థానం", "My location")}</option>}
            {PLACES.map((p) => (
              <option key={p.id} value={p.id}>
                {placeName(p, lang)}
              </option>
            ))}
            {!here && <option value={HERE_ID}>{locating ? tx(lang, "వెతుకుతున్నాం…", "Locating…") : tx(lang, "నా స్థానం వాడు", "Use my location")}</option>}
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
            <label htmlFor="date">{tx(lang, "తేదీ", "Date")}</label>
            <input
              id="date"
              type="date"
              required
              min="1950-01-01"
              max="2100-12-31"
              value={draft.date}
              onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))}
              {...invalidAttrs("date")}
            />
            {fieldError("date")}
          </div>
          <div className="field">
            <label htmlFor="time">{tx(lang, `కర్మ సమయం (${zone})`, `Ritual time (${zone})`)}</label>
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
          {tx(
            lang,
            `సమయం ముఖ్యం: తిథి, నక్షత్రం రోజు మధ్యలో మారవచ్చు. సమయాలన్నీ ${zone} ప్రకారం; పంచాంగం ఎంచుకున్న ప్రదేశానికి.`,
            `Time matters: tithi and nakshatra can change mid-day. All times are in ${zone}; the Panchangam is for the place you chose.`,
          )}{" "}
          <button type="button" className="link" onClick={useNow}>
            {tx(lang, "ఇప్పటి సమయం", "Use current time")}
          </button>
        </p>
        <button type="submit" className="primary" disabled={loading}>
          {loading ? tx(lang, "తయారవుతోంది…", "Generating…") : tx(lang, "సంకల్పం చూపు", "Generate Sankalpam")}
        </button>
      </form>

      <section className="card result" aria-live="polite" aria-busy={loading}>
        <div className="result-head">
          <h2 lang={tl}>{tx(lang, "మీ సంకల్పం", "Your Sankalpam")}</h2>
        </div>

        {result?.kind === "sample" && (
          <p className="notice" role="status">
            {tx(
              lang,
              "నమూనా: ఇది 29 ఆగస్టు 2026, 06:00 IST, హైదరాబాద్ సంకల్పం, మీ ఎంపిక కాదు.",
              "Sample: this is the Sankalpam for 29 Aug 2026, 06:00 IST, Hyderabad, not your selection.",
            )}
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
          <Loading lang={lang} lines={4} />
        ) : (
          showing && (
            <div className={loading ? "stale" : undefined}>
              <SankalpamText text={showing.sankalpam} slots={showing.slots ?? {}} lang={query.lang} />
              {showing.desha && (
                <p className="hint">
                  {tx(lang, "ప్రదేశ వాక్యం: ", "Place line: ")}
                  {showing.desha.region_id === "default"
                    ? tx(lang, "పుస్తకంలోని పదాలు (దగ్గరలో నమోదైన ప్రదేశం లేదు)", "book's wording (no curated place nearby)")
                    : showing.desha.label}
                  {showing.desha.needs_review && tx(lang, " · పండితుల పరిశీలన కావాలి", " · awaiting priest check")}
                </p>
              )}
              <PanchangamDetails p={showing.panchangam} lang={lang} tz={profile.tz} />
            </div>
          )
        )}
      </section>

      <footer className="footer">
        <p lang={tl}>
          {tx(
            lang,
            "పాఠం సంధ్యావందనం (కృష్ణ యజుర్వేదం) పుస్తకం నుండి; పండితుల పరిశీలన ఇంకా కాలేదు. పంచాంగం: TeluguPanchangam.app.",
            "Ritual wording is transcribed from Sandhyavandanam (Krishna Yajurveda) and has not yet been verified by a priest. Panchangam data from TeluguPanchangam.app.",
          )}
        </p>
      </footer>
    </main>
  );
}
