import { useEffect, useState } from "react";
import { fetchPravara, type Lang, type PravaraResult } from "../api/client";
import { href } from "../nav/route";
import { useProfile } from "../profile/profile";

export function PravaraView({ lang }: { lang: Lang }) {
  const [profile] = useProfile();
  const [result, setResult] = useState<PravaraResult | null>(null);

  useEffect(() => {
    if (!profile.gotra) return;
    let live = true;
    setResult(null);
    fetchPravara({ lang, gotra: profile.gotra, name: profile.name }).then((r) => live && setResult(r));
    return () => {
      live = false;
    };
  }, [lang, profile.gotra, profile.name]);

  if (!profile.gotra)
    return (
      <p className="notice">
        Add your gotra in <a href={href.profile}>Profile</a> to see your pravara.
      </p>
    );
  if (!result) return <div className="skeleton" aria-hidden="true"><span /><span /></div>;
  if (result.kind === "error") return <p className="notice error">{result.message}</p>;
  return (
    <div lang={lang === "te" ? "te" : "sa-Latn"} className={`verse verse-${lang} plain`}>
      {result.text}
    </div>
  );
}
