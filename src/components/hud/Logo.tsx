/** Placeholder ERN wordmark. [A] Replace with ERN's official logo files. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden>
        <defs>
          <linearGradient id="ern-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff2d55" />
            <stop offset="1" stopColor="#b5103a" />
          </linearGradient>
        </defs>
        <path d="M16 1.5 29 7v9.5c0 7-5.6 12.3-13 14-7.4-1.7-13-7-13-14V7Z" fill="url(#ern-g)" />
        <path d="M16 1.5 29 7v9.5c0 7-5.6 12.3-13 14" fill="none" stroke="#fff" strokeOpacity=".35" />
        <circle cx="16" cy="15" r="6.2" fill="none" stroke="#fff" strokeWidth="1.6" />
        <path d="m16 10.6 2.6 1.9-1 3h-3.2l-1-3Z" fill="#fff" />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight">
        ERN<span className="text-crimson">.</span>
      </span>
    </span>
  );
}
