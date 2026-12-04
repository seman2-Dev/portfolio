/** Brand mark: keep in sync with `src/app/icon.svg`. */
export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden fill="none">
      <rect x="1" y="1" width="30" height="30" rx="9" stroke="#263348" fill="#0a1020" />
      <path d="M23 11.5C22 9.8 20.4 9 18.2 9h-4.4C11.1 9 9 11.1 9 13.7s2.1 4.7 4.8 4.7h4.4c2.7 0 4.8 2.1 4.8 4.7s-2.1 4.7-4.8 4.7h-4.4c-2.2 0-3.8-.8-4.8-2.5" stroke="#39ff88" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="23" cy="9" r="2" fill="#00d9ff" />
    </svg>
  );
}
