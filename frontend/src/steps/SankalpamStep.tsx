import { useEffect, useState } from "react";
import { fetchSankalpam, type Lang, type Purpose, type SankalpamResult } from "../api/client";
import { placeOf, useProfile } from "../profile/profile";
import { href } from "../nav/route";
import { nowIn } from "../sankalpam/places";
import { SankalpamText } from "../sankalpam/SankalpamText";

/** Sankalpam for right now, at the profile's place, for the practice's purpose. */
export function SankalpamStep({ purpose, lang }: { purpose: Purpose; lang: Lang }) {
  const [profile] = useProfile();
  const place = placeOf(profile);
  const [result, setResult] = useState<SankalpamResult | null>(null);
  const needsName = !purpose.startsWith("sandhya");

  useEffect(() => {
    const ctrl = new AbortController();
    setResult(null);
    const { date, time } = nowIn(place.tz);
    fetchSankalpam(
      { lang, purpose, name: profile.name, gotra: profile.gotra, date, time, city: place.city, lat: place.lat, lng: place.lng, tz: place.tz },
      { signal: ctrl.signal },
    )
      .then(setResult)
      .catch(() => {});
    return () => ctrl.abort();
  }, [lang, purpose, profile.name, profile.gotra, place]);

  return (
    <div className="result">
      {needsName && (!profile.name || !profile.gotra) && (
        <p className="notice">
          Add your name and gotra in <a href={href.profile}>Profile</a> to fill the blanks.
        </p>
      )}
      {result?.kind === "sample" && (
        <p className="notice" role="status">
          <strong>Showing a sample.</strong> {result.reason}
        </p>
      )}
      {result?.kind === "error" && (
        <p className="notice error" role="alert">
          {result.message}
        </p>
      )}
      {!result ? (
        <div className="skeleton" aria-hidden="true"><span /><span /><span /><span /></div>
      ) : (
        result.kind !== "error" && (
          <SankalpamText text={result.data.sankalpam} slots={result.data.slots ?? {}} lang={lang} />
        )
      )}
      <p className="hint">
        For {place.city}, now. Change the place in <a href={href.profile}>Profile</a>.
      </p>
    </div>
  );
}
