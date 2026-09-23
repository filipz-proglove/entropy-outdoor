export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--brand-navy)" />
      <path d="M4 25 13 11l4 6 3-4 8 12Z" fill="var(--brand-sun)" />
      <path d="m13 11 2.2 3.4-2.2 1.6-2.1-1.4Z" fill="var(--brand-ivory)" />
    </svg>
  )
}
