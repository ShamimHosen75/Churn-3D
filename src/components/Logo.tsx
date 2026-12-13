export function Drop({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 10 14" aria-hidden="true">
      <path d="M5 0.4C6.9 3.6 9.4 6.4 9.4 9.2a4.4 4.4 0 0 1-8.8 0C0.6 6.4 3.1 3.6 5 0.4z" fill="currentColor" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <span className="logo__word">CHURN</span>
      <Drop className="logo__drop" />
    </span>
  );
}
