import { useEffect, useState } from "react";
import { fetchPractices, type Practice } from "../api/client";
import { href } from "../nav/route";
import { PURPOSE_LABELS, sandhyaForTime } from "../practices/sandhya";
import { placeOf, useProfile } from "../profile/profile";
import { nowIn } from "../sankalpam/places";
import { RightNow } from "./RightNow";
import { t, tx } from "../ui/i18n";
import { Loading } from "../ui/Loading";
import { useTitle } from "../ui/useTitle";
import { INTRO } from "../about/content";
import { Footer } from "../ui/Footer";

const INTRO_KEY = "saarathi.intro.v1";
const introSeen = () => {
  try {
    return localStorage.getItem(INTRO_KEY) === "dismissed";
  } catch {
    return false;
  }
};
import { useReconnects } from "../api/offline";

export function TodayScreen() {
  const [profile] = useProfile();
  const place = placeOf(profile);
  const [practices, setPractices] = useState<Practice[] | null>(null);
  // The sandhya on the card follows the clock at the place (its own sunrise and sunset).
  const { time } = nowIn(place.tz);
  const { lang } = profile;
  const tl = lang === "te" ? "te" : undefined;
  const net = useReconnects();
  const [intro, setIntro] = useState(() => !introSeen());
  const dismissIntro = () => {
    setIntro(false);
    try {
      localStorage.setItem(INTRO_KEY, "dismissed");
    } catch {
      // Storage off: it shows again next visit.
    }
  };
  useTitle(t(lang, "today"));

  useEffect(() => {
    let live = true;
    fetchPractices(lang).then((p) => live && setPractices(p));
    return () => {
      live = false;
    };
  }, [lang, net]);

  // Home (user-approved 2026-12-20, picture 26): the emblem, the panchangam right now, then
  // the practices. The welcome line and the profile prompt follow the practices.
  return (
    <main className="screen home-screen">
      <h1 className="sr-only">{tx(lang, "సారథి: హోమ్", "Saarathi: Home")}</h1>
      <img className="home-emblem" src="/emblem.webp" alt="" width="104" height="104" />
      <RightNow lang={lang} place={place} tz={profile.tz} />

      <h2 className="home-practices">
        {lang === "te" ? (
          <span lang="te">నిత్యానుష్ఠానం</span>
        ) : (
          <>
            Practices <span lang="te">నిత్యానుష్ఠానం</span>
          </>
        )}
      </h2>
      <ul className="practice-list">
        {(practices ?? []).map((p) => (
          <li key={p.id}>
            <a className="card practice-card" href={href.practice(p.id)}>
              <span className="practice-title" lang={tl}>{p.title}</span>
              <span className="practice-meta" lang={tl}>
                {p.id === "sandhyavandanam"
                  ? `${tx(lang, "ఇప్పుడు", "Now")}: ${PURPOSE_LABELS[sandhyaForTime(time)][lang]}`
                  : p.steps.includes("upacharas")
                    ? tx(lang, `పూర్వాంగం ${p.steps.length - 1} + ఉపచారాలు 16`, `Purvangam ${p.steps.length - 1} + 16 upacharas`)
                    : tx(lang, `${p.steps.length} అడుగులు`, `${p.steps.length} steps`)}
              </span>
              <span className="chev" aria-hidden="true">›</span>
            </a>
          </li>
        ))}
      </ul>
      {!practices && <Loading lang={lang} lines={3} />}

      {intro && (
        <div className="intro" lang={tl}>
          <p>
            <b>{INTRO[lang].lead}</b>
            {INTRO[lang].rest}{" "}
            <a className="link" href={href.about}>
              {INTRO[lang].more} ›
            </a>
          </p>
          <button type="button" className="intro-x" onClick={dismissIntro} aria-label={tx(lang, "మూసివేయి", "Dismiss")}>
            ×
          </button>
        </div>
      )}

      {!profile.name && (
        <a className="card notice-card" href={href.profile} lang={tl}>
          <strong>{tx(lang, "మీ వివరాలు ఇవ్వండి", "Set up your profile")}</strong>
          <span>{tx(lang, "పేరు, గోత్రం, ప్రదేశం: ఒకసారి ఇస్తే ప్రతి సంకల్పంలో వాడతాం.", "Name, gotra and place, entered once and used in every Sankalpam.")}</span>
        </a>
      )}
      <Footer lang={lang} />
    </main>
  );
}
