/** The one drawn arrow for anything that opens and closes (FAQ, You); it turns when open. */
export function Chevron({ open }: { open?: boolean }) {
  return (
    <svg className={open ? "faq-chev open" : "faq-chev"} viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
