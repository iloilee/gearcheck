import { useId } from 'react';

export function GearCheckLogo({ className = 'h-7 w-7' }: { className?: string }) {
  const gradId = useId();

  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill={`url(#${gradId})`} />
      <rect x="13" y="15" width="38" height="26" rx="5.5" fill="#ffffff" />
      <polyline
        points="23,28 29.5,34.5 41.5,22"
        fill="none"
        stroke="#1d4ed8"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="23"
        y1="48"
        x2="41"
        y2="48"
        stroke="#ffffff"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
