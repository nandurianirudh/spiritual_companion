import { useId, useMemo, useState } from "react";
import type { Lang } from "../api/client";
import { COMMON_ZONES, allZones, clockIn, validTz, zoneLabel } from "../sankalpam/places";
import { tx } from "../ui/i18n";

const MORE = "__more__";

/**
 * Time zone for every clock in the app (user-approved 2026-12-20, picture 19b): India (IST) by
 * default, a short list of common zones, and "More time zones" opens a searchable full list.
 * The server keeps working in IST; only what is shown (and typed) follows this choice.
 */
export function TimeZoneSetting({ lang, value, onChange }: { lang: Lang; value: string; onChange: (tz: string) => void }) {
  const id = useId();
  const common = COMMON_ZONES.some((z) => z.tz === value);
  const [more, setMore] = useState(!common);
  const [typed, setTyped] = useState(common ? "" : value);
  const zones = useMemo(() => (more ? allZones() : []), [more]);
  const L = (te: string, en: string) => tx(lang, te, en);

  return (
    <div className="field">
      <label className="choice-label" htmlFor={`${id}-tz`}>
        {L("సమయ మండలం", "Time zone")}
      </label>
      <select
        id={`${id}-tz`}
        value={more ? MORE : value}
        onChange={(e) => {
          if (e.target.value === MORE) {
            setMore(true);
            return;
          }
          setMore(false);
          onChange(e.target.value);
        }}
      >
        {COMMON_ZONES.map((z) => (
          <option key={z.tz} value={z.tz}>
            {lang === "te" ? z.te : z.en}
          </option>
        ))}
        <option value={MORE}>{L("మరిన్ని సమయ మండలాలు…", "More time zones…")}</option>
      </select>
      {more && (
        <>
          <input
            className="tz-search"
            list={`${id}-all`}
            aria-label={L("సమయ మండలం వెతకండి", "Search time zones")}
            placeholder={L("ఉదా. America/Toronto", "For example, America/Toronto")}
            value={typed}
            onChange={(e) => {
              setTyped(e.target.value);
              if (validTz(e.target.value) && zones.includes(e.target.value)) onChange(e.target.value);
            }}
          />
          <datalist id={`${id}-all`}>
            {zones.map((z) => (
              <option key={z} value={z} />
            ))}
          </datalist>
        </>
      )}
      <p className="hint">
        {L(
          `యాప్‌లోని సమయాలన్నీ ఈ గడియారం ప్రకారం. ఇప్పుడు ${clockIn(Date.now(), value, lang)} ${zoneLabel(value)}.`,
          `Every time in the app shows on this clock. It's ${clockIn(Date.now(), value, lang)} ${zoneLabel(value)} now.`,
        )}
      </p>
    </div>
  );
}
