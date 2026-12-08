/**
 * Original right-hand icon (palm facing you, thumb on the left). The fingers
 * a step uses are filled saffron; folded fingers are drawn short.
 */
export type Fingers = "gokarna" | "index_thumb" | "ring_thumb" | "little_thumb" | "all5" | "palm" | "nasika";
type Digit = "thumb" | "index" | "middle" | "ring" | "little";

const POSES: Record<Fingers, { on: Digit[]; folded?: Digit[]; palm?: boolean; caption: { en: string; te: string } }> = {
  gokarna: {
    on: ["middle", "ring", "little"],
    folded: ["index", "thumb"],
    palm: true,
    caption: { en: "Gokarna: cup the palm, thumb on the middle finger, index folded over it", te: "గోకర్ణ ముద్ర" },
  },
  index_thumb: { on: ["index", "thumb"], caption: { en: "Index finger + thumb", te: "చూపుడు + బ్రొటన వ్రేలు" } },
  ring_thumb: { on: ["ring", "thumb"], caption: { en: "Ring finger + thumb", te: "ఉంగరపు + బ్రొటన వ్రేలు" } },
  little_thumb: { on: ["little", "thumb"], caption: { en: "Little finger + thumb", te: "చిటికెన + బ్రొటన వ్రేలు" } },
  all5: { on: ["thumb", "index", "middle", "ring", "little"], caption: { en: "All five fingers together", te: "ఐదు వ్రేళ్ళు" } },
  palm: { on: [], palm: true, caption: { en: "Open palm", te: "అరచేయి" } },
  nasika: {
    on: ["thumb", "ring"],
    folded: ["middle"],
    caption: { en: "Thumb on the right nostril, ring finger on the left, middle finger folded", te: "బ్రొటన + ఉంగరపు వ్రేలు, మధ్య వ్రేలు మడిచి" },
  },
};

const FINGERS: { d: Digit; x: number; top: number }[] = [
  { d: "index", x: 38, top: 14 },
  { d: "middle", x: 52, top: 6 },
  { d: "ring", x: 66, top: 12 },
  { d: "little", x: 80, top: 26 },
];

export function HandPose({ fingers, lang = "en" }: { fingers: Fingers; lang?: "en" | "te" }) {
  const pose = POSES[fingers];
  const cls = (d: Digit) => (pose.on.includes(d) ? "digit on" : "digit");
  const folded = (d: Digit) => pose.folded?.includes(d);
  return (
    <figure className="hand-pose">
      <svg viewBox="0 0 110 130" role="img" aria-label={pose.caption.en}>
        <rect x="34" y="58" width="60" height="58" rx="18" className={pose.palm ? "palm on" : "palm"} />
        {FINGERS.map((f) => (
          <rect
            key={f.d}
            x={f.x - 6}
            y={folded(f.d) ? 46 : f.top}
            width="12"
            height={folded(f.d) ? 18 : 60 - f.top}
            rx="6"
            className={cls(f.d)}
          />
        ))}
        <rect
          x="10"
          y={folded("thumb") ? 70 : 62}
          width="12"
          height={folded("thumb") ? 22 : 40}
          rx="6"
          transform={`rotate(-35 16 ${folded("thumb") ? 80 : 82})`}
          className={cls("thumb")}
        />
      </svg>
      <figcaption lang={lang === "te" ? "te" : undefined}>{pose.caption[lang]}</figcaption>
    </figure>
  );
}
