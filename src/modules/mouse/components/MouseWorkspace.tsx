import { useRef, useState } from 'react';
import { Lock, Move, RotateCcw, Ruler } from 'lucide-react';
import { useLanguage } from '../../../app/providers/AppProviders';
import { useMouseEngine } from '../hooks/useMouseEngine';
import {
  estimateDpi,
  type MouseButtonLayout,
  type MouseTestSlug,
} from '../utils/mouseMetrics';
import { InteractiveMouseSvg } from './InteractiveMouseSvg';

interface MouseWorkspaceProps {
  mode?: MouseTestSlug | 'hub';
}

export function MouseWorkspace({ mode = 'hub' }: MouseWorkspaceProps) {
  const { locale, t } = useLanguage();
  const [layoutMode, setLayoutMode] = useState<MouseButtonLayout>('5-btn');
  const [thresholdMs, setThresholdMs] = useState(80);
  const [dragState, setDragState] = useState<'idle' | 'dragging' | 'dropped' | 'failed'>('idle');
  const [pointerLocked, setPointerLocked] = useState(false);

  const [dpiDistanceInput, setDpiDistanceInput] = useState(5);
  const [dpiUnit, setDpiUnit] = useState<'cm' | 'inch'>('cm');

  const movePadRef = useRef<HTMLDivElement | null>(null);
  const engine = useMouseEngine(thresholdMs);

  const dpiResult = estimateDpi(engine.dpiAccumulatedPx, dpiDistanceInput, dpiUnit);

  const requestLock = () => {
    const el = movePadRef.current;
    if (!el || !el.requestPointerLock) return;
    try {
      el.requestPointerLock();
      setPointerLocked(true);
      const onLockChange = () => {
        setPointerLocked(document.pointerLockElement === el);
      };
      document.addEventListener('pointerlockchange', onLockChange, { once: false });
    } catch {
      // Ignore if blocked
    }
  };

  const buttonRows = [
    { id: 0, label: t.mouse.leftBtn },
    { id: 1, label: t.mouse.middleBtn },
    { id: 2, label: t.mouse.rightBtn },
    ...(layoutMode !== '3-btn'
      ? [
          { id: 3, label: t.mouse.backBtn },
          { id: 4, label: t.mouse.forwardBtn },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/90 p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">{t.mouse.layoutMode}:</span>
          <div className="inline-flex rounded-lg border border-slate-300 p-0.5 text-xs dark:border-zinc-700">
            {(
              [
                ['3-btn', t.mouse.btn3],
                ['5-btn', t.mouse.btn5],
                ['custom', t.mouse.btnCustom],
              ] as [MouseButtonLayout, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setLayoutMode(key)}
                className={`rounded-md px-2.5 py-1 font-medium transition ${
                  layoutMode === key
                    ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-zinc-950'
                    : 'text-slate-600 dark:text-zinc-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            engine.reset();
            setDragState('idle');
          }}
          data-testid="mouse-reset"
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-500/20 dark:text-rose-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t.common.reset}
        </button>
      </div>

      {/* Double-Click Threshold Control */}
      {(mode === 'double-click' || mode === 'hub') && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs">
              <span className="font-semibold">{t.mouse.doubleClickThreshold}:</span>
              <input
                type="range"
                min={20}
                max={250}
                step={5}
                value={thresholdMs}
                onChange={(e) => setThresholdMs(Number(e.target.value))}
                className="w-36 accent-emerald-500"
              />
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{thresholdMs} ms</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400">{t.mouse.doubleClickNote}</p>
          </div>
        </div>
      )}

      {/* Main Interactive Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: SVG Mouse + Button Table */}
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white/90 p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <InteractiveMouseSvg
            layoutMode={layoutMode}
            activeButtons={engine.activeButtons}
            buttonCounts={engine.buttonCounts}
            lastScrollDir={engine.lastScrollDir}
            detectedExtraButtons={engine.detectedExtraButtons}
          />

          <div className="w-full divide-y divide-slate-100 text-xs dark:divide-zinc-800">
            {buttonRows.map((row) => (
              <div key={row.id} className="flex items-center justify-between py-2">
                <span className="font-medium text-slate-700 dark:text-zinc-300">{row.label}</span>
                <div className="flex items-center gap-3 font-mono">
                  <span data-testid={`mouse-btn-count-${row.id}`}>{engine.buttonCounts[row.id] ?? 0}</span>
                  {(engine.doubleClickWarnings[row.id] ?? 0) > 0 && (
                    <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-600 dark:text-amber-300">
                      DBL: {engine.doubleClickWarnings[row.id]}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Click/Scroll Test Pad & Stats */}
        <div className="space-y-4 lg:col-span-2">
          <div
            data-testid="mouse-test-pad"
            onContextMenu={(e) => e.preventDefault()}
            onMouseDown={(e) => {
              e.preventDefault();
              engine.handleMouseDown(e.button);
            }}
            onMouseUp={(e) => engine.handleMouseUp(e.button)}
            onWheel={(e) => {
              e.preventDefault();
              engine.handleWheel(e.deltaY);
            }}
            className="flex h-48 cursor-crosshair select-none flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-500/40 bg-emerald-500/5 p-6 text-center transition hover:border-emerald-400"
          >
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              {locale === 'vi'
                ? 'Nhấn chuột Trái / Phải / Giữa / Nút phụ hoặc Cuộn con lăn tại đây'
                : 'Click Left / Right / Middle / Side Buttons or Scroll Wheel inside this pad'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
              {locale === 'vi'
                ? 'Menu chuột phải đã được vô hiệu hóa trong khung này để bạn test nút phải thoải mái.'
                : 'Right-click context menu is suppressed inside this pad for uninterrupted testing.'}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-4 font-mono text-xs">
              <span data-testid="mouse-total-clicks">Clicks: {engine.totalClicks}</span>
              <span>CPS: {engine.cps}</span>
              <span>
                Interval: {engine.lastClickIntervalMs !== null ? `${engine.lastClickIntervalMs} ms` : '—'}
              </span>
              <span data-testid="mouse-scroll-up">↑ {engine.scrollUpCount}</span>
              <span data-testid="mouse-scroll-down">↓ {engine.scrollDownCount}</span>
            </div>
          </div>

          {/* Live Metrics Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
              <p className="text-xs text-slate-500 dark:text-zinc-400">{locale === 'vi' ? 'Tổng Click' : 'Total Clicks'}</p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums">{engine.totalClicks}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
              <p className="text-xs text-slate-500 dark:text-zinc-400">{locale === 'vi' ? 'Cảnh báo Double-Click' : 'Double-Click Alerts'}</p>
              <p
                data-testid="mouse-double-warnings"
                className={`mt-1 font-mono text-xl font-bold tabular-nums ${
                  engine.totalDoubleClickWarnings > 0 ? 'text-amber-500' : ''
                }`}
              >
                {engine.totalDoubleClickWarnings}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
              <p className="text-xs text-slate-500 dark:text-zinc-400">{t.mouse.scrollJump}</p>
              <p
                data-testid="mouse-scroll-jumps"
                className={`mt-1 font-mono text-xl font-bold tabular-nums ${
                  engine.scrollJumps > 0 ? 'text-amber-500' : ''
                }`}
              >
                {engine.scrollJumps}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
              <p className="text-xs text-slate-500 dark:text-zinc-400">{locale === 'vi' ? 'Tốc độ Click' : 'Click Rate'}</p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums">{engine.cps} CPS</p>
            </div>
          </div>

          {/* Movement & Polling Tracker */}
          {(mode === 'hub' || mode === 'movement' || mode === 'polling-rate' || mode === 'dpi-test') && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Move className="h-4 w-4 text-emerald-500" />
                  <span>{locale === 'vi' ? 'Vùng đo chuyển động & Polling Rate' : 'Movement & Polling Rate Pad'}</span>
                </div>
                <button
                  type="button"
                  onClick={requestLock}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium hover:border-cyan-500 dark:border-zinc-700"
                >
                  <Lock className="h-3.5 w-3.5" />
                  {pointerLocked
                    ? locale === 'vi'
                      ? 'Đang khóa con trỏ (Esc để thoát)'
                      : 'Pointer Locked (Esc to exit)'
                    : locale === 'vi'
                      ? 'Bật Pointer Lock (Tùy chọn)'
                      : 'Enable Pointer Lock (Optional)'}
                </button>
              </div>

              <div
                ref={movePadRef}
                onPointerMove={(e) => {
                  const native = e.nativeEvent as PointerEvent;
                  const coalesced =
                    typeof native.getCoalescedEvents === 'function'
                      ? native.getCoalescedEvents().map((ev) => ev.timeStamp)
                      : undefined;
                  engine.handlePointerMove(e.clientX, e.clientY, e.movementX, e.movementY, coalesced);
                }}
                className="relative flex h-44 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-4 text-center dark:border-zinc-800 dark:bg-zinc-950"
              >
                <p className="font-mono text-xs text-slate-500 dark:text-zinc-400">
                  X: {engine.pointerCoords.x} · Y: {engine.pointerCoords.y} · Dist: {Math.round(engine.totalMovePixels)} px
                </p>
                <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4 font-mono text-xs">
                  <div>
                    <span className="block text-slate-400">Polling Est.</span>
                    <span className="text-base font-bold text-cyan-600 dark:text-cyan-400">
                      {engine.pollingStats.hz} Hz
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-400">Avg Interval</span>
                    <span className="text-base font-bold">{engine.pollingStats.avgIntervalMs} ms</span>
                  </div>
                  <div>
                    <span className="block text-slate-400">Samples</span>
                    <span className="text-base font-bold">{engine.pollingStats.sampleCount}</span>
                  </div>
                  <div>
                    <span className="block text-slate-400">Stability</span>
                    <span className="text-base font-bold">{engine.pollingStats.stabilityPct}%</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Drag & Drop Pad */}
          {(mode === 'hub' || mode === 'drag-test') && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold">
                  {locale === 'vi' ? 'Bài test nhấn giữ & kéo thả (Drag & Drop)' : 'Hold & Drag-and-Drop Test'}
                </span>
                <span className="font-mono text-xs">
                  {dragState === 'dropped' && (
                    <span className="text-emerald-500">
                      {locale === 'vi' ? '✓ Kéo thả thành công' : '✓ Drag completed cleanly'}
                    </span>
                  )}
                  {dragState === 'failed' && (
                    <span className="text-amber-500">
                      {locale === 'vi' ? '⚠ Nhả chuột trước khi tới đích' : '⚠ Dropped before reaching target'}
                    </span>
                  )}
                </span>
              </div>
              <div
                onMouseUp={() => {
                  if (dragState === 'dragging') setDragState('failed');
                }}
                className="grid grid-cols-2 gap-4"
              >
                <div
                  onMouseDown={() => setDragState('dragging')}
                  className={`flex h-20 cursor-grab select-none items-center justify-center rounded-xl border text-xs font-semibold transition ${
                    dragState === 'dragging'
                      ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300'
                      : 'border-slate-300 bg-slate-100 dark:border-zinc-700 dark:bg-zinc-950'
                  }`}
                >
                  {locale === 'vi' ? '1. Nhấn giữ khối này và kéo →' : '1. Hold here & drag →'}
                </div>
                <div
                  onMouseUp={(e) => {
                    e.stopPropagation();
                    if (dragState === 'dragging') setDragState('dropped');
                  }}
                  className="flex h-20 items-center justify-center rounded-xl border-2 border-dashed border-emerald-500/40 bg-emerald-500/5 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                >
                  {locale === 'vi' ? '2. Thả chuột vào đây' : '2. Drop inside here'}
                </div>
              </div>
            </div>
          )}

          {/* DPI Ruler Estimator */}
          {(mode === 'hub' || mode === 'dpi-test') && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Ruler className="h-4 w-4 text-cyan-500" />
                  <span>{locale === 'vi' ? 'Ước tính DPI (theo thước đo thực tế)' : 'Ruler-Calibrated DPI Estimator'}</span>
                </div>
                <button
                  type="button"
                  onClick={engine.resetDpiDistance}
                  className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium hover:border-cyan-500 dark:border-zinc-700"
                >
                  {locale === 'vi' ? 'Đặt lại quãng đường' : 'Reset Distance'}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="flex items-center gap-2">
                  <span>{locale === 'vi' ? 'Quãng đường đo bằng thước:' : 'Physical ruler distance:'}</span>
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={dpiDistanceInput}
                    onChange={(e) => setDpiDistanceInput(Math.max(0.1, Number(e.target.value)))}
                    className="w-20 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 font-mono dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </label>
                <select
                  value={dpiUnit}
                  onChange={(e) => setDpiUnit(e.target.value as 'cm' | 'inch')}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 font-mono dark:border-zinc-700 dark:bg-zinc-950"
                >
                  <option value="cm">cm</option>
                  <option value="inch">inch</option>
                </select>
                <span className="font-mono text-slate-500 dark:text-zinc-400">
                  Recorded: {Math.round(engine.dpiAccumulatedPx)} px
                </span>
                <span className="font-mono text-sm font-bold text-cyan-600 dark:text-cyan-400">
                  ≈ {dpiResult.dpi} DPI
                </span>
              </div>
            </div>
          )}

          {/* Event History */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              {locale === 'vi' ? 'Nhật ký sự kiện chuột' : 'Mouse Event History'}
            </h3>
            <div className="mt-2 max-h-36 overflow-y-auto font-mono text-xs">
              {engine.history.length === 0 ? (
                <p className="text-slate-400 dark:text-zinc-500">
                  {locale === 'vi' ? 'Chưa có sự kiện nào...' : 'No mouse events recorded yet...'}
                </p>
              ) : (
                <div className="space-y-1">
                  {engine.history.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded border border-slate-100 px-2.5 py-1 dark:border-zinc-800/80"
                    >
                      <span className={item.warning ? 'font-semibold text-amber-500' : ''}>
                        [{item.label}] {item.detail}
                      </span>
                      <span className="text-slate-400">{item.timeLabel}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
