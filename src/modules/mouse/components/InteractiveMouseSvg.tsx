import type { MouseButtonLayout } from '../utils/mouseMetrics';

interface InteractiveMouseSvgProps {
  layoutMode: MouseButtonLayout;
  activeButtons: number[];
  buttonCounts: Record<number, number>;
  lastScrollDir: 'up' | 'down' | null;
  detectedExtraButtons: number[];
}

export function InteractiveMouseSvg({
  layoutMode,
  activeButtons,
  buttonCounts,
  lastScrollDir,
  detectedExtraButtons,
}: InteractiveMouseSvgProps) {
  const isPressed = (btn: number) => activeButtons.includes(btn);
  const hasClicks = (btn: number) => (buttonCounts[btn] ?? 0) > 0;
  const showSide = layoutMode === '5-btn' || layoutMode === 'custom';

  const fillFor = (btn: number) => {
    if (isPressed(btn)) return '#2563eb';
    if (hasClicks(btn)) return 'rgba(16, 185, 129, 0.25)';
    return 'var(--gc-surface)';
  };

  const strokeFor = (btn: number) => {
    if (isPressed(btn)) return '#60a5fa';
    if (hasClicks(btn)) return '#10b981';
    return 'var(--gc-border)';
  };

  const labelColorFor = (btn: number) => (isPressed(btn) ? '#ffffff' : 'var(--gc-text)');

  return (
    <div className="flex flex-col items-center gap-3">
      <svg
        viewBox="0 0 240 330"
        className="h-64 w-48 select-none drop-shadow-md"
        aria-label="Interactive Mouse Diagram"
      >
        {/* Outer body */}
        <path
          d="M 55 95 C 55 38, 185 38, 185 95 L 192 225 C 192 290, 160 315, 120 315 C 80 315, 48 290, 48 225 Z"
          fill="var(--gc-surface-2)"
          stroke="var(--gc-border)"
          strokeWidth="3"
        />

        {/* Left Click (0) */}
        <path
          d="M 56 96 C 56 44, 117 42, 117 42 L 117 148 L 53 148 Z"
          fill={fillFor(0)}
          stroke={strokeFor(0)}
          strokeWidth="2.5"
        />
        <text
          x="84"
          y="102"
          textAnchor="middle"
          fill={labelColorFor(0)}
          className="font-mono text-[11px] font-bold"
        >
          L ({buttonCounts[0] ?? 0})
        </text>

        {/* Right Click (2) */}
        <path
          d="M 123 42 C 123 42, 184 44, 184 96 L 187 148 L 123 148 Z"
          fill={fillFor(2)}
          stroke={strokeFor(2)}
          strokeWidth="2.5"
        />
        <text
          x="155"
          y="102"
          textAnchor="middle"
          fill={labelColorFor(2)}
          className="font-mono text-[11px] font-bold"
        >
          R ({buttonCounts[2] ?? 0})
        </text>

        {/* Middle / Scroll Wheel (1) */}
        <rect
          x="109"
          y="64"
          width="22"
          height="56"
          rx="10"
          fill={fillFor(1)}
          stroke={strokeFor(1)}
          strokeWidth="2.5"
        />
        {lastScrollDir === 'up' && (
          <path d="M 120 71 L 115 79 L 125 79 Z" fill="var(--gc-accent-text)" />
        )}
        {lastScrollDir === 'down' && (
          <path d="M 120 113 L 115 105 L 125 105 Z" fill="var(--gc-accent-text)" />
        )}
        <text
          x="120"
          y="96"
          textAnchor="middle"
          fill={labelColorFor(1)}
          className="font-mono text-[10px] font-bold"
        >
          {buttonCounts[1] ?? 0}
        </text>

        {/* Side Buttons: Forward (4) & Back (3) */}
        {showSide && (
          <>
            <rect
              x="40"
              y="152"
              width="14"
              height="38"
              rx="6"
              fill={fillFor(4)}
              stroke={strokeFor(4)}
              strokeWidth="2"
            />
            <text x="27" y="175" textAnchor="middle" fill="var(--gc-muted)" className="font-mono text-[10px] font-semibold">
              F:{buttonCounts[4] ?? 0}
            </text>

            <rect
              x="40"
              y="196"
              width="14"
              height="38"
              rx="6"
              fill={fillFor(3)}
              stroke={strokeFor(3)}
              strokeWidth="2"
            />
            <text x="27" y="219" textAnchor="middle" fill="var(--gc-muted)" className="font-mono text-[10px] font-semibold">
              B:{buttonCounts[3] ?? 0}
            </text>
          </>
        )}

        {/* Anubis GearCheck badge on palm rest */}
        <text x="120" y="252" textAnchor="middle" fill="var(--gc-muted)" className="font-mono text-[9px] tracking-wider">
          ANUBIS GEARCHECK
        </text>
      </svg>

      {layoutMode === 'custom' && detectedExtraButtons.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1.5 text-xs font-mono">
          {detectedExtraButtons.map((b) => (
            <span
              key={b}
              className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-emerald-600 dark:text-emerald-300"
            >
              Btn #{b}: {buttonCounts[b] ?? 0}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
