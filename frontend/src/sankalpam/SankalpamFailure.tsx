import { blankSankalpam, type ApiFailure, type Lang, type Purpose } from "../api/client";
import { failureText, t } from "../ui/i18n";
import { SankalpamText } from "./SankalpamText";

/**
 * What a Sankalpam card shows when the live call fails (user decision 2026-12-09):
 * a 400 is the user's input, said plainly; anything else is "couldn't fetch today's
 * panchangam" with Retry and Continue with blanks. Never the stale sample as today.
 */
export function SankalpamFailure({
  failure,
  lang,
  purpose,
  blanks,
  onRetry,
  onBlanks,
}: {
  failure: ApiFailure;
  lang: Lang;
  purpose: Purpose;
  blanks: boolean;
  onRetry: () => void;
  onBlanks: () => void;
}) {
  if (failure.kind === "invalid")
    return (
      <p className="notice error" role="alert">
        {failureText(lang, failure)}
      </p>
    );
  if (blanks)
    return (
      <>
        <p className="notice" role="status">
          {t(lang, "blanksNote")}{" "}
          <button type="button" className="link" onClick={onRetry}>
            {t(lang, "retry")}
          </button>
        </p>
        <SankalpamText text={blankSankalpam(lang, purpose)} slots={{}} lang={lang} />
      </>
    );
  return (
    <div className="notice failure-card" role="alert">
      <p>
        <strong>{t(lang, "noPanchangam")}</strong>{" "}
        {failure.kind === "rate_limited" ? t(lang, "rateLimited") : t(lang, "noPanchangamHint")}
      </p>
      <div className="actions">
        <button type="button" className="primary" onClick={onRetry}>
          {t(lang, "retry")}
        </button>
        <button type="button" className="secondary" onClick={onBlanks}>
          {t(lang, "continueBlanks")}
        </button>
      </div>
    </div>
  );
}
