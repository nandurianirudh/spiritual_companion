import { useEffect, useState } from "react";
import { fetchShuddhi, type Lang, type ShuddhiResponse } from "../api/client";
import { glue } from "../pooja/flow";
import { Loading } from "../ui/Loading";
import { useReconnects } from "../api/offline";

/** Shuddhi (prokshana): the verse, then ఓం పుండరీకాక్షాయ నమః three times while sprinkling water. */
export function ShuddhiView({ lang }: { lang: Lang }) {
  const [data, setData] = useState<{ lang: Lang; body: ShuddhiResponse } | null>(null);
  const net = useReconnects();
  useEffect(() => {
    let live = true;
    fetchShuddhi(lang).then((body) => live && setData({ lang, body }));
    return () => {
      live = false;
    };
  }, [lang, net]);
  if (!data || data.lang !== lang) return <Loading lang={lang} lines={2} />;
  const tl = lang === "te" ? "te" : undefined;
  return (
    <div className="deck">
      {data.body.steps.map((s, i) => (
        <div key={i} className="shuddhi-step">
          <p className="instruction" lang={tl}>
            {s.instruction}
          </p>
          <p className={`verse verse-${lang}`} lang={lang === "te" ? "te" : "sa-Latn"}>
            {s.lines.map((l, j) => (
              <span key={j}>
                {glue(l)}
                <br />
              </span>
            ))}
          </p>
        </div>
      ))}
    </div>
  );
}
