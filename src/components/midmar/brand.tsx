export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg className={`brand-mark ${className}`} viewBox="0 0 108 40" fill="none" aria-hidden="true">
      <path d="M5 35 38 5h41c5 0 8 2 10 6l13 24H91L80 14H42L19 35H5Z" fill="currentColor" />
      <path d="m27 35 19-17h30l9 17H74l-5-9H50l-10 9H27Z" fill="currentColor" />
      <path d="m49 35 6-6h10l4 6H49Z" fill="currentColor" />
    </svg>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  if (compact) return <BrandMark className="brand-compact" />;
  return (
    <div className="brand" aria-label="مِضمار MIDMAR">
      <BrandMark />
      <span className="brand-name">مِضمار</span>
      <span className="brand-english" lang="en" dir="ltr">MIDMAR</span>
    </div>
  );
}