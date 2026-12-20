import { useEffect, useState } from "react";
import { fetchSankalpam, type Lang, type Purpose, type SankalpamResult } from "../api/client";
import { useReconnects } from "../api/offline";
import { placeOf, useProfile } from "../profile/profile";
import { href } from "../nav/route";
import { nowIn, placeName } from "../sankalpam/places";
import { SankalpamFailure } from "../sankalpam/SankalpamFailure";
import { SankalpamText } from "../sankalpam/SankalpamText";
import { t, tx } from "../ui/i18n";
import { Loading } from "../ui/Loading";

/** Sankalpam for right now, at the profile's place, for the practice's purpose. */
export function SankalpamStep({ purpose, lang }: { purpose: Purpose; lang: Lang }) {
  const [profile] = useProfile();
  const place = placeOf(profile);
  const [result, setResult] = useState<SankalpamResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [blanks, setBlanks] = useState(false);
  const needsName = !purpose.startsWith("sandhya");
  const { name, gotra } = profile;
  const net = useReconnects();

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
  }, [lang, purpose, name, gotra, place, attempt, net]);

  const retry = () => setAttempt((n) => n + 1);

  return (
    <div className="result">
      {needsName && (!name || !gotra) && (
        <p className="notice">
          {t(lang, "addNameGotra")} <a className="link" href={href.profile}>{t(lang, "profile")}</a>
          {lang === "te" ? "" : " "}
          {t(lang, "addNameGotraEnd")}
        </p>
      )}
      {!result ? (
        <Loading lang={lang} lines={4} />
      ) : result.kind === "live" || result.kind === "sample" ? (
        <SankalpamText text={result.data.sankalpam} slots={result.data.slots ?? {}} lang={lang} />
      ) : (
        <SankalpamFailure failure={result} lang={lang} purpose={purpose} blanks={blanks} onRetry={retry} onBlanks={() => setBlanks(true)} />
      )}
      <p className="hint" lang={lang === "te" ? "te" : undefined}>
        {tx(lang, `ప్రస్తుతం ${placeName(place, lang)}.`, `Using ${place.city} for now.`)}{" "}
        {tx(lang, "ప్రదేశం మార్చాలంటే:", "Change the place in")}{" "}
        <a className="link" href={href.profile}>
          {t(lang, "you")} ›
        </a>
      </p>
    </div>
  );
}
