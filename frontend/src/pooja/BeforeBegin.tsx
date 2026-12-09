import type { Lang, Length } from "../api/client";
import { useProfile } from "../profile/profile";
import { PatraChoices } from "../patra/PatraSetup";
import { t } from "../ui/i18n";

/**
 * "Before you begin": recitation length (saved as the default); for the pooja also the
 * ashtottaram for pushpa pooja and the vessels. Sandhyavandanam shows only the length
 * (user decision 2026-12-09: no pooja-only settings there).
 */
export function BeforeBegin({
  lang,
  kind,
  ashtottarams,
}: {
  lang: Lang;
  kind: "pooja" | "sandhya";
  ashtottarams: { id: string; title: string }[];
}) {
  const [profile, save] = useProfile();
  const tl = lang === "te" ? "te" : undefined;
  const setLength = (length: Length) => save({ ...profile, length });
  return (
    <div className="form" lang={tl}>
      <div className="field">
        <span className="label">{t(lang, "mode")}</span>
        <div className="pill" role="group" aria-label={t(lang, "mode")}>
          <button type="button" aria-pressed={profile.length === "short"} onClick={() => setLength("short")}>
            {t(lang, "short")}
          </button>
          <button type="button" aria-pressed={profile.length === "long"} onClick={() => setLength("long")}>
            {t(lang, "long")}
          </button>
        </div>
        <p className="hint">{t(lang, kind === "pooja" ? "modeHint" : "sandhyaModeHint")}</p>
      </div>
      {kind === "pooja" && (
        <>
          <div className="field">
            <label htmlFor="ashtottaram">{t(lang, "ashtottaram")}</label>
            <select id="ashtottaram" value={profile.ashtottaram} onChange={(e) => save({ ...profile, ashtottaram: e.target.value })}>
              {ashtottarams.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
            <p className="hint">{t(lang, "ashtottaramHint")}</p>
          </div>
          <PatraChoices lang={lang} />
        </>
      )}
    </div>
  );
}
