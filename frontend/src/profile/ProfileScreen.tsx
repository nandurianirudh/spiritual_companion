import { useEffect, useState } from "react";
import { fetchGotras, type Gotra, type Lang } from "../api/client";
import { PLACES } from "../sankalpam/places";
import { type Length, type Profile, type Seating, type Threads, useProfile } from "./profile";

const OTHER = "__other__";

export function ProfileScreen() {
  const [saved, save] = useProfile();
  const [draft, setDraft] = useState<Profile>(saved);
  // The header pills save straight to the profile; keep the form in step with them.
  useEffect(() => {
    setDraft((d) => ({ ...d, lang: saved.lang, length: saved.length, theme: saved.theme, patras: saved.patras, seating: saved.seating, threads: saved.threads }));
  }, [saved.lang, saved.length, saved.theme, saved.patras, saved.seating, saved.threads]);
  const [done, setDone] = useState(false);
  const [gotras, setGotras] = useState<Gotra[]>([]);
  useEffect(() => {
    fetchGotras().then(setGotras);
  }, []);
  const known = gotras.find((g) => [g.en, g.te, g.id].some((n) => n.toLowerCase() === draft.gotra.trim().toLowerCase()));
  const [other, setOther] = useState(false);
  const gotraChoice = other || (draft.gotra && gotras.length > 0 && !known) ? OTHER : (known?.en ?? "");
  const set = (patch: Partial<Profile>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setDone(false);
  };

  return (
    <main className="screen">
      <header className="hero">
        <p className="eyebrow">Profile</p>
        <h1>
          About you <span lang="te">వివరాలు</span>
        </h1>
        <p className="lede">Entered once, used in every Sankalpam. Saved only on this device.</p>
      </header>
      <form
        className="card form"
        onSubmit={(e) => {
          e.preventDefault();
          save({ ...draft, name: draft.name.trim(), gotra: draft.gotra.trim() });
          setDone(true);
        }}
      >
        <div className="field">
          <label htmlFor="p-name">Name</label>
          <input id="p-name" maxLength={80} autoComplete="given-name" placeholder="Type your name" value={draft.name} onChange={(e) => set({ name: e.target.value })} />
          <p className="hint">Write it in the script you recite in. Used in yajnopavita and pooja Sankalpams.</p>
        </div>
        <div className="field">
          <label htmlFor="p-gotra">Gotra</label>
          <select
            id="p-gotra"
            value={gotraChoice}
            onChange={(e) => {
              const v = e.target.value;
              setOther(v === OTHER);
              set({ gotra: v === OTHER ? "" : v });
            }}
          >
            <option value="">Choose your gotra</option>
            {gotras.map((g) => (
              <option key={g.id} value={g.en}>
                {g.en} ({g.te})
              </option>
            ))}
            <option value={OTHER}>Other (type it)</option>
          </select>
          {gotraChoice === OTHER && (
            <input
              aria-label="Your gotra"
              maxLength={40}
              placeholder="Type your gotra"
              value={draft.gotra}
              onChange={(e) => set({ gotra: e.target.value })}
            />
          )}
          {gotraChoice === OTHER && (
            <p className="hint">Used as typed in the Sankalpam. Pravara is only available for gotras in the list.</p>
          )}
        </div>
        <div className="field">
          <label htmlFor="p-place">Place</label>
          <select id="p-place" value={draft.placeId} onChange={(e) => set({ placeId: e.target.value })}>
            {PLACES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.city}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="p-lang">Script</label>
          <select id="p-lang" value={draft.lang} onChange={(e) => set({ lang: e.target.value as Lang })}>
            <option value="te">తెలుగు</option>
            <option value="en">English (IAST)</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="p-length">Recitation length</label>
          <select id="p-length" value={draft.length} onChange={(e) => set({ length: e.target.value as Length })}>
            <option value="short">Short (customary)</option>
            <option value="long">Long (full text)</option>
          </select>
          <p className="hint">Default for mangalam, mantrapushpam and other recitations. Also on the header pill.</p>
        </div>
        <div className="field">
          <label htmlFor="p-threads">Yajnopavitas worn</label>
          <select id="p-threads" value={draft.threads} onChange={(e) => set({ threads: Number(e.target.value) as Threads })}>
            <option value="1">1 (brahmachari)</option>
            <option value="2">2 (grihastha)</option>
            <option value="3">3 (with uttariya)</option>
          </select>
          <p className="hint">Used by Yajnopavita dharana; also chosen at its start.</p>
        </div>
        <div className="field">
          <label htmlFor="p-patras">Pooja vessels (patras)</label>
          <select id="p-patras" value={draft.patras} onChange={(e) => set({ patras: e.target.value === "2" ? 2 : 5 })}>
            <option value="5">5 patras + pratigraha</option>
            <option value="2">2 patras (pooja water + pratigraha)</option>
          </select>
          <p className="hint">Also chosen at the start of the pooja.</p>
        </div>
        <div className="field">
          <label htmlFor="p-seating">Seating</label>
          <select id="p-seating" value={draft.seating} onChange={(e) => set({ seating: e.target.value as Seating })}>
            <option value="facing">Facing the Lord</option>
            <option value="left">Lord on your left</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="p-guide">Patra guide (animation)</label>
          <select id="p-guide" value={draft.patraGuide ? "on" : "off"} onChange={(e) => set({ patraGuide: e.target.value === "on" })}>
            <option value="on">On</option>
            <option value="off">Off</option>
          </select>
          <p className="hint">Shows which vessel each offering uses on the pooja cards.</p>
        </div>
        <button type="submit" className="primary">
          Save
        </button>
        {done && (
          <p className="hint" role="status">
            Saved on this device.
          </p>
        )}
      </form>
      <p className="footer">Clearing your browser data or switching phones removes the profile.</p>
    </main>
  );
}
