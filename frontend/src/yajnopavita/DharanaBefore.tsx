import { fetchYajnopavita, type Lang } from "../api/client";
import { useProfile, type Threads } from "../profile/profile";
import { t } from "../ui/i18n";
import { useLangData } from "./useData";

/** "Before you begin" for dharana: how many threads (saved in Profile), the order, and when to change (book Q13). */
export function DharanaBefore({ lang }: { lang: Lang }) {
  const [profile, save] = useProfile();
  const d = useLangData(lang, fetchYajnopavita);
  const tl = lang === "te" ? "te" : undefined;
  const te = lang === "te";
  return (
    <div className="form" lang={tl}>
      <div className="field">
        <span className="label">{t(lang, "threadsQ")}</span>
        <div className="pill" role="group" aria-label={t(lang, "threadsQ")}>
          {(d?.thread_counts ?? [1, 2, 3].map((count) => ({ count, label: "" }))).map((c) => (
            <button
              key={c.count}
              type="button"
              aria-pressed={profile.threads === c.count}
              onClick={() => save({ ...profile, threads: c.count as Threads })}
            >
              {c.count}
              {c.label && ` · ${c.label}`}
            </button>
          ))}
        </div>
        <p className="hint">{t(lang, "threadsHint")}</p>
      </div>
      <div className="field">
        <span className="label">{t(lang, "order")}</span>
        <ul className="dh-outline">
          <li>
            <span className="dh-dot prep" />
            {te ? "ఆచమనం · ప్రాణాయామం · సంకల్పం" : "Achamanam · Pranayamam · Sankalpam"}
          </li>
          {Array.from({ length: profile.threads }, (_, i) => (
            <li key={i}>
              <span className="dh-dot main" />
              {te ? `${i + 1}వ యజ్ఞోపవీతం: ధారణం → ఆచమనం → గాయత్రీ ×11` : `Thread ${i + 1}: dharana → achamanam → Gayatri ×11`}
            </li>
          ))}
          <li>
            <span className="dh-dot main" />
            {te ? "పాత యజ్ఞోపవీతం తీసివేయుట" : "Remove the old thread"}
          </li>
        </ul>
      </div>
      {d && (
        <details open>
          <summary className="label">{t(lang, "whenToChange")}</summary>
          <ol className="plain-list">
            {d.when_to_change.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}
