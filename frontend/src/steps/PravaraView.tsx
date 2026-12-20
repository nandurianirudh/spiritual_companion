import { useEffect, useState } from "react";
import { fetchPravara, type Lang, type PravaraResult } from "../api/client";
import { useReconnects } from "../api/offline";
import { href } from "../nav/route";
import { useProfile } from "../profile/profile";
import { failureText, t } from "../ui/i18n";
import { Loading } from "../ui/Loading";

export function PravaraView({ lang }: { lang: Lang }) {
  const [profile] = useProfile();
  const [result, setResult] = useState<PravaraResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const { gotra, name } = profile;
  const net = useReconnects();

  useEffect(() => {
    if (!gotra) return;
    let live = true;
    fetchPravara({ lang, gotra, name }).then((r) => live && setResult(r));
    return () => {
      live = false;
      setResult(null);
    };
  }, [lang, gotra, name, attempt, net]);

  if (!gotra)
    return (
      <p className="notice">
        {t(lang, "addGotra")} <a className="link" href={href.profile}>{t(lang, "profile")}</a>
        {lang === "te" ? "" : " "}
        {t(lang, "addGotraEnd")}
      </p>
    );
  if (!result) return <Loading lang={lang} lines={2} />;
  if (result.kind !== "ok")
    return (
      <p className="notice error" role="alert">
        {failureText(lang, result)}{" "}
        {result.kind !== "invalid" && (
          <button type="button" className="link" onClick={() => setAttempt((n) => n + 1)}>
            {t(lang, "retry")}
          </button>
        )}
      </p>
    );
  return (
    <div lang={lang === "te" ? "te" : "sa-Latn"} className={`verse verse-${lang} plain`}>
      {result.text}
    </div>
  );
}
