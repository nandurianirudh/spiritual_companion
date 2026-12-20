import { fetchWaking, type Lang, type Length } from "../api/client";
import { RecitationBox, useReadTexts } from "../pooja/TextReader";
import { pagesLabel, tx } from "../ui/i18n";
import { Loading } from "../ui/Loading";
import { JapaCounter } from "../yajnopavita/GayatriCard";
import { useLangData } from "../yajnopavita/useData";

/**
 * Waking the Lord (Sripathi Stutimala pp.30-31), the pooja's step after Shuddhi:
 * the 3 verses, 3 claps (a tap counter), open the door (Long: with the
 * Tiruppavai pasuram), then remove the nirmalyam.
 */
export function WakingStep({ lang, length, onReading }: { lang: Lang; length: Length; onReading?: (r: boolean) => void }) {
  const w = useLangData(lang, fetchWaking);
  const verses = useReadTexts(w ? [w.verses_text] : [], lang, length);
  const door = useReadTexts(w && length === "long" ? [w.door_text] : [], lang, length);
  if (!w) return <Loading lang={lang} lines={3} />;
  const tl = lang === "te" ? "te" : undefined;
  const heading = tx(lang, "మేల్కొలుపు", "Waking the Lord");
  return (
    <div className="deck waking">
      <p className="instruction" lang={tl}>
        {w.intro}
      </p>
      <RecitationBox texts={verses} lang={lang} heading={heading} onReading={onReading} />
      <p className="instruction" lang={tl}>
        <span aria-hidden="true">👏 </span>
        {w.clap}
      </p>
      <JapaCounter total={w.claps} lang={lang} hint={tx(lang, "ప్రతి చప్పట్టుకు ఒకసారి తట్టండి", "Tap once for each clap")} />
      <p className="instruction" lang={tl}>
        <span aria-hidden="true">🚪 </span>
        {w.door}
        {length === "long" && door?.[0] && ` ${tx(lang, "తెరుస్తూ:", "While opening it:")}`}
      </p>
      {length === "long" && <RecitationBox texts={door} lang={lang} heading={heading} onReading={onReading} />}
      <p className="instruction" lang={tl}>
        <span aria-hidden="true">🌸 </span>
        {w.after}
      </p>
      <p className="hint" lang={tl}>{tx(lang, "శ్రీపతి స్తుతిమాల", "Śrīpati stutimāla")} · {pagesLabel(lang, w.pages)}</p>
    </div>
  );
}
