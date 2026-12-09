import { useEffect, useState } from "react";
import { fetchPractices, type Practice } from "../api/client";
import { href } from "../nav/route";
import { PURPOSE_LABELS, sandhyaForTime } from "../practices/sandhya";
import { placeOf, useProfile } from "../profile/profile";
import { nowIn } from "../sankalpam/places";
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
  const { date, time } = nowIn(place.tz);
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
  const day = new Intl.DateTimeFormat(lang === "te" ? "te-IN" : "en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: place.tz }).format(new Date());

  useEffect(() => {
    let live = true;
    fetchPractices(lang).then((p) => live && setPractices(p));
    return () => {
      live = false;
    };
  }, [lang, net]);

  return (
    <main className="screen">
      <header className="hero">
        <p className="eyebrow" lang={tl}>{t(lang, "today")}</p>
        <h1>
          Practices <span lang="te">నిత్యానుష్ఠానం</span>
        </h1>
        <p className="lede">
          {day} · {place.city} · <time dateTime={`${date}T${time}`}>{time}</time>
        </p>
      </header>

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
      <Footer lang={lang} />
    </main>
  );
}
