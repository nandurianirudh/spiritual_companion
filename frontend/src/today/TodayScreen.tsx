import { useEffect, useState } from "react";
import { fetchPractices, type Practice } from "../api/client";
import { href } from "../nav/route";
import { PURPOSE_LABELS, sandhyaForTime } from "../practices/sandhya";
import { placeOf, useProfile } from "../profile/profile";
import { nowIn } from "../sankalpam/places";
import { t, tx } from "../ui/i18n";
import { Loading } from "../ui/Loading";
import { useTitle } from "../ui/useTitle";
import { useReconnects } from "../api/offline";

export function TodayScreen() {
  const [profile] = useProfile();
  const place = placeOf(profile);
  const [practices, setPractices] = useState<Practice[] | null>(null);
  const { date, time } = nowIn(place.tz);
  const { lang } = profile;
  const tl = lang === "te" ? "te" : undefined;
  const net = useReconnects();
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
                    ? profile.lang === "te"
                      ? "సిద్ధత 4 + ఉపచారాలు 16"
                      : "4 preparation steps + 16 upacharas"
                    : tx(lang, `${p.steps.length} అడుగులు`, `${p.steps.length} steps`)}
              </span>
              <span className="chev" aria-hidden="true">›</span>
            </a>
          </li>
        ))}
      </ul>
      {!practices && <Loading lang={lang} lines={3} />}
    </main>
  );
}
