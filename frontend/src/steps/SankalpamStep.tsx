import { useEffect, useState } from "react";
import { fetchSankalpam, type Lang, type Purpose, type SankalpamResult } from "../api/client";
import { placeOf, useProfile } from "../profile/profile";
import { href } from "../nav/route";
import { nowIn } from "../sankalpam/places";
import { SankalpamFailure } from "../sankalpam/SankalpamFailure";
import { SankalpamText } from "../sankalpam/SankalpamText";
import { t } from "../ui/i18n";

/** Sankalpam for right now, at the profile's place, for the practice's purpose. */
export function SankalpamStep({ purpose, lang }: { purpose: Purpose; lang: Lang }) {
  const [profile] = useProfile();
  const place = placeOf(profile);
  const [result, setResult] = useState<SankalpamResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [blanks, setBlanks] = useState(false);
  const needsName = !purpose.startsWith("sandhya");
  const { name, gotra } = profile;

  useEffect(() => {
    const ctrl = new AbortController();
    const { date, time } = nowIn(place.tz);
    fetchSankalpam(
      { lang, purpose, name, gotra, date, time, city: place.city, lat: place.lat, lng: place.lng, tz: place.tz },
      { signal: ctrl.signal },
    )
      .then((r) => {
        setResult(r);
        if (r.kind === "live") setBlanks(false);
      })
      .catch(() => {
        /* aborted by a newer request */
      });
    return () => {
      ctrl.abort();
      setResult(null);
    };
  }, [lang, purpose, name, gotra, place, attempt]);

  const retry = () => setAttempt((n) => n + 1);

  return (
    <div className="result">
      {needsName && (!name || !gotra) && (
        <p className="notice">
          {t(lang, "addNameGotra")} <a href={href.profile}>{t(lang, "profile")}</a> {t(lang, "addNameGotraEnd")}
        </p>
      )}
      {!result ? (
        <div className="skeleton" aria-hidden="true"><span /><span /><span /><span /></div>
      ) : result.kind === "live" || result.kind === "sample" ? (
        <SankalpamText text={result.data.sankalpam} slots={result.data.slots ?? {}} lang={lang} />
      ) : (
        <SankalpamFailure failure={result} lang={lang} purpose={purpose} blanks={blanks} onRetry={retry} onBlanks={() => setBlanks(true)} />
      )}
      <p className="hint">
        {t(lang, "forPlaceNow")} {place.city}. {t(lang, "changePlace")} <a href={href.profile}>{t(lang, "profile")}</a>
      </p>
    </div>
  );
}
