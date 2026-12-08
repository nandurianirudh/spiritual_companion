import { useEffect, useState } from "react";
import { fetchPractices, type Practice } from "../api/client";
import { href } from "../nav/route";
import { PURPOSE_LABELS, sandhyaForTime } from "../practices/sandhya";
import { placeOf, useProfile } from "../profile/profile";
import { nowIn } from "../sankalpam/places";

export function TodayScreen() {
  const [profile] = useProfile();
  const place = placeOf(profile);
  const [practices, setPractices] = useState<Practice[] | null>(null);
  const { date, time } = nowIn(place.tz);
  const day = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: place.tz }).format(new Date());

  useEffect(() => {
    let live = true;
    fetchPractices(profile.lang).then((p) => live && setPractices(p));
    return () => {
      live = false;
    };
  }, [profile.lang]);

  return (
    <main className="screen">
      <header className="hero">
        <p className="eyebrow">Today</p>
        <h1>
          Practices <span lang="te">నిత్యానుష్ఠానం</span>
        </h1>
        <p className="lede">
          {day} · {place.city} · <time dateTime={`${date}T${time}`}>{time}</time>
        </p>
      </header>

      {!profile.name && (
        <a className="card notice-card" href={href.profile}>
          <strong>Set up your profile</strong>
          <span>Name, gotra and place, entered once and used in every Sankalpam.</span>
        </a>
      )}

      <ul className="practice-list">
        {(practices ?? []).map((p) => (
          <li key={p.id}>
            <a className="card practice-card" href={href.practice(p.id)}>
              <span className="practice-title">{p.title}</span>
              <span className="practice-meta">
                {p.id === "sandhyavandanam"
                  ? `Now: ${PURPOSE_LABELS[sandhyaForTime(time)]}`
                  : p.steps.includes("upacharas")
                    ? profile.lang === "te"
                      ? "సిద్ధత 4 + ఉపచారాలు 16"
                      : "4 preparation steps + 16 upacharas"
                    : `${p.steps.length} steps`}
              </span>
              <span className="chev" aria-hidden="true">›</span>
            </a>
          </li>
        ))}
      </ul>
      {!practices && <div className="skeleton" aria-hidden="true"><span /><span /><span /></div>}
    </main>
  );
}
