export function GearCheckLogo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <rect
        x="4"
        y="6"
        width="24"
        height="16"
        rx="3"
        fill="var(--gc-accent-soft)"
        stroke="var(--gc-accent)"
        strokeWidth="2"
      />
      <path
        d="M12 22v4M20 22v4M10 26h12"
        stroke="var(--gc-accent)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect
        x="4"
        y="29"
        width="20"
        height="5"
        rx="1.5"
        fill="var(--gc-surface)"
        stroke="var(--gc-text)"
        strokeWidth="1.6"
      />
      <path
        d="M7.5 31.5h2M11.5 31.5h5M18.5 31.5h2"
        stroke="var(--gc-accent)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <rect
        x="28"
        y="19"
        width="8"
        height="14"
        rx="4"
        fill="var(--gc-surface)"
        stroke="var(--gc-text)"
        strokeWidth="1.7"
      />
      <line
        x1="32"
        y1="22"
        x2="32"
        y2="25"
        stroke="var(--gc-accent)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
