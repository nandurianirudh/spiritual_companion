import { fetchYajnopavita, type Lang } from "../api/client";
import { useLangData } from "./useData";
import { Loading } from "../ui/Loading";

/** Remove the old thread. No visarjana mantra: the book (p.45) says it isn't shishtachara. */
export function RemoveOldCard({ lang }: { lang: Lang }) {
  const d = useLangData(lang, fetchYajnopavita);
  if (!d)
    return (
      <Loading lang={lang} lines={1} />
    );
  return (
    <div className="dharana" lang={lang === "te" ? "te" : undefined}>
      <div className="row-between">
        <span />
        <span className="book-tag">p.45</span>
      </div>
      <p className="lead">{d.remove_old}</p>
      <div className="aside quiet">
        <p className="hint">{d.remove_note}</p>
      </div>
    </div>
  );
}
