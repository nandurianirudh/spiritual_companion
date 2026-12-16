import { useEffect, useState } from "react";
import { fetchPatra, type Lang, type PatraCount, type PatraResponse } from "../api/client";
import { useProfile } from "../profile/profile";
import { t } from "../ui/i18n";
import { spoons } from "./patra";
import { PatraDiagram } from "./PatraDiagram";
import { Loading } from "../ui/Loading";
import { useReconnects } from "../api/offline";

/** Load the layout for `count` in `lang` (cached in the client). */
export function usePatra(count: PatraCount, lang: Lang): PatraResponse | null {
  const [data, setData] = useState<{ key: string; body: PatraResponse } | null>(null);
  const key = `${count}|${lang}`;
  const net = useReconnects();
  useEffect(() => {
    let live = true;
    fetchPatra(count, lang).then((body) => live && setData({ key, body }));
    return () => {
      live = false;
    };
  }, [count, lang, key, net]);
  return data && data.key === key ? data.body : null;
}

/** 5 | 2 and seating pills, saved straight to the profile. Used here and on the start screen. */
export function PatraChoices({ lang }: { lang: Lang }) {
  const [profile, save] = useProfile();
  const tl = lang === "te" ? "te" : undefined;
  return (
    <>
      <div className="field">
        <span className="label" lang={tl}>
          {t(lang, "patras")}
        </span>
        <div className="pill" role="group" aria-label={t(lang, "patras")}>
          {([5, 2] as const).map((n) => (
            <button key={n} type="button" aria-pressed={profile.patras === n} onClick={() => save({ ...profile, patras: n })}>
              {n}
            </button>
          ))}
        </div>
        <p className="hint" lang={tl}>
          {t(lang, "patrasHint")}
        </p>
      </div>
      <div className="field">
        <span className="label" lang={tl}>
          {t(lang, "seating")}
        </span>
        <div className="pill" role="group" aria-label={t(lang, "seating")}>
          {(["facing", "left"] as const).map((s) => (
            <button key={s} type="button" lang={tl} aria-pressed={profile.seating === s} onClick={() => save({ ...profile, seating: s })}>
              {t(lang, s === "facing" ? "facingLord" : "lordOnLeft")}
            </button>
          ))}
        </div>
        <p className="hint" lang={tl}>
          {t(lang, "seatingHint")}
        </p>
      </div>
    </>
  );
}

/** Preparation step 1: where each vessel goes, for the chosen 5 | 2 and seating. */
export function PatraSetup({ lang }: { lang: Lang }) {
  const [profile] = useProfile();
  const data = usePatra(profile.patras, lang);
  const tl = lang === "te" ? "te" : undefined;
  return (
    <div className="patra-setup" lang={tl}>
      <div className="form">
        <PatraChoices lang={lang} />
      </div>
      {data ? (
        <>
          <PatraDiagram vessels={data.vessels} seating={profile.seating} full lang={lang} />
          <ol className="patra-legend">
            {data.vessels.map((v) => (
              <li key={v.id}>
                <span className="patra-num">{v.num}</span>
                <span>
                  <b>{v.name}</b> · {v.use}
                  {v.times ? (
                    <>
                      {" · "}
                      <b>{spoons(v.times, lang === "te")}</b>
                    </>
                  ) : null}
                </span>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <Loading lang={lang} lines={2} />
      )}
      <p className="instruction">{t(lang, "theertham")}</p>
      <p className="hint">{t(lang, "patraSource")}</p>
    </div>
  );
}
