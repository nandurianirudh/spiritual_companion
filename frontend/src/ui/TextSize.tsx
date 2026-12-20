import { useEffect, useRef, useState } from "react";
import { sizeLabels, useReaderPrefs } from "../pooja/readerPrefs";
import type { Lang } from "../api/client";
import { t, tx } from "./i18n";
import { useDialog } from "./useDialog";

/** The four sizes as a segmented row; the one saved size for every recitation. */
export function SizeChoices({ lang }: { lang: Lang }) {
  const [prefs, setPrefs] = useReaderPrefs();
  return (
    <div className="size-seg" role="group" aria-label={t(lang, "textSize")}>
      {sizeLabels(lang).map((label, i) => (
        <button
          key={label}
          type="button"
          aria-pressed={prefs.size === i}
          onClick={() => setPrefs({ ...prefs, size: i })}
          style={{ fontSize: `${0.85 + i * 0.18}rem` }}
          lang={lang === "te" ? "te" : undefined}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** అఅ on a Library text: opens the four sizes (user-approved mockup 2026-12-17). */
export function TextSizeButton({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const tl = lang === "te" ? "te" : undefined;
  return (
    <>
      <button
        type="button"
        className="size-btn"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={t(lang, "textSize")}
        onClick={() => setOpen(!open)}
      >
        <small aria-hidden="true">{tx(lang, "అ", "A")}</small>
        <span aria-hidden="true">{tx(lang, "అ", "a")}</span>
      </button>
      {open && <SizePopover lang={lang} tl={tl} onClose={() => setOpen(false)} />}
    </>
  );
}

function SizePopover({ lang, tl, onClose }: { lang: Lang; tl?: "te"; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useDialog(ref, onClose);
  useEffect(() => {
    const away = (e: PointerEvent) => {
      const el = ref.current;
      const target = e.target as Node;
      if (el && !el.contains(target) && !el.previousElementSibling?.contains(target)) onClose();
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [onClose]);
  return (
    <div ref={ref} className="size-pop" role="dialog" aria-label={t(lang, "textSize")} data-noswipe="">
      <p lang={tl}>{t(lang, "textSize")}</p>
      <SizeChoices lang={lang} />
      <p className="hint" lang={tl}>
        {tx(lang, "ఈ పరికరంలో భద్రపరుస్తాం. మీరు › అమరికలులో కూడా మార్చవచ్చు.", "Saved on this device. You can also change it in You › Settings.")}
      </p>
    </div>
  );
}
