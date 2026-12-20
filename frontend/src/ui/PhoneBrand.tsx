import { href } from "../nav/route";
import { useProfile } from "../profile/profile";

/**
 * Phones only (picture 24, user-approved 2026-12-20): a slim bar with the wheel mark and the
 * name on Library and You. Home carries the full emblem; practices and readers stay bare.
 * Laptops have the top bar instead.
 */
export function PhoneBrand() {
  const [{ lang }] = useProfile();
  return (
    <a className="phone-brand" href={href.today}>
      <img src="/logo-mark.svg" alt="" width="28" height="28" />
      <span lang={lang === "te" ? "te" : undefined}>{lang === "te" ? "సారథి" : "Saarathi"}</span>
    </a>
  );
}
