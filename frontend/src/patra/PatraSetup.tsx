import { useEffect, useState } from "react";
import { fetchPatra, type Lang, type PatraCount, type PatraResponse } from "../api/client";
import { useProfile } from "../profile/profile";
import { t, tx } from "../ui/i18n";
import { Seg } from "../ui/Seg";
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

/** 5 | 2 and seating, saved straight to the profile. Asked once, on the pooja's "Before you begin". */
export function PatraChoices({ lang }: { lang: Lang }) {
  const [profile, save] = useProfile();
  return (
    <>
      <Seg<"5" | "2">
        label={t(lang, "patras")}
        hint={t(lang, "patrasHint")}
        value={profile.patras === 2 ? "2" : "5"}
        options={[
          ["5", tx(lang, "5 + ప్రతిగ్రహ", "5 + pratigraha")],
          ["2", tx(lang, "2 + ప్రతిగ్రహ", "2 + pratigraha")],
        ]}
        onChange={(v) => save({ ...profile, patras: v === "2" ? 2 : 5 })}
      />
      <Seg<"facing" | "left">
        label={t(lang, "seating")}
        hint={t(lang, "seatingHint")}
        value={profile.seating}
        options={[
          ["facing", t(lang, "facingLord")],
          ["left", t(lang, "lordOnLeft")],
        ]}
        onChange={(v) => save({ ...profile, seating: v })}
      />
    </>
  );
}

/**
 * Preparation step 1: where each vessel goes, for the chosen 5 | 2 and seating. In the pooja
 * the choices were just made on "Before you begin", so the step shows the plate only
 * (user-approved 2026-12-19, picture 03); opened alone from the Library it asks them here.
 */
export function PatraSetup({ lang, choices = true }: { lang: Lang; choices?: boolean }) {
  const [profile] = useProfile();
  const data = usePatra(profile.patras, lang);
  const tl = lang === "te" ? "te" : undefined;
  return (
    <div className="patra-setup" lang={tl}>
      {choices ? (
        <div className="form">
          <PatraChoices lang={lang} />
        </div>
      ) : (
        <p className="hint">
          {tx(lang, "పాత్రల సంఖ్య, కూర్చునే విధం: ప్రారంభంలో ఎంచుకున్నవి. మీరు > అమరికలులో మార్చవచ్చు.", "Vessels and seating as chosen at the start. You can change them in You > Settings.")}
        </p>
      )}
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
