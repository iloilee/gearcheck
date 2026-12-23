import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Maximize2,
  Printer,
  RotateCcw,
  Save,
} from 'lucide-react';
import { useHistory, useLanguage } from '../app/providers/AppProviders';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { SeoHead } from '../components/common/SeoHead';
import { SourceBadge, StatusBadge } from '../components/common/StatusBadge';
import { getDisplayPatternsForSlug } from '../modules/display/components/DisplayCanvasPatterns';
import { DisplayStageEngine } from '../modules/display/components/DisplayStageEngine';
import { requestDocumentFullscreen } from '../components/fullscreen/useFullscreen';
import { estimateRefreshRate, getScreenInfo } from '../modules/display/utils/displayMetrics';
import { VirtualKeyboard } from '../modules/keyboard/components/VirtualKeyboard';
import { useKeyboardEngine } from '../modules/keyboard/hooks/useKeyboardEngine';
import { InteractiveMouseSvg } from '../modules/mouse/components/InteractiveMouseSvg';
import { useMouseEngine } from '../modules/mouse/hooks/useMouseEngine';
import type { TestResultItem, TestStatus } from '../types';

export function FullTestPage() {
  const { locale, t } = useLanguage();
  const { optIn, setOptIn, addEntry } = useHistory();

  const [step, setStep] = useState(0); // 0: Display, 1: Keyboard, 2: Mouse, 3: Report
  const [stageOpen, setStageOpen] = useState(false);
  const [kbPreventDefaults, setKbPreventDefaults] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);
  const [reportGeneratedAt, setReportGeneratedAt] = useState(() => new Date().toLocaleString());

  // Display visual checklist (manual user confirmation)
  const [pixelStatus, setPixelStatus] = useState<TestStatus>('not_tested');
  const [bleedStatus, setBleedStatus] = useState<TestStatus>('not_tested');
  const [colorStatus, setColorStatus] = useState<TestStatus>('not_tested');

  // Automated Display Info + brief rAF sample
  const [screenInfo] = useState(() => getScreenInfo());
  const [measuredHz, setMeasuredHz] = useState<number>(0);

  // Report metadata
  const [deviceName, setDeviceName] = useState('');
  const [testerNotes, setTesterNotes] = useState('');
  const [savedFlag, setSavedFlag] = useState(false);

  const kbEngine = useKeyboardEngine({
    enabled: step === 1,
    preventDefaults: kbPreventDefaults,
    preventTab: false,
    chatterThresholdMs: 50,
  });
  const mouseEngine = useMouseEngine(80);

  useEffect(() => {
    if (step === 3) {
      setReportGeneratedAt(new Date().toLocaleString());
    }
  }, [step]);

  useEffect(() => {
    if (!confirmReset) return;
    const id = window.setTimeout(() => setConfirmReset(false), 4000);
    return () => window.clearTimeout(id);
  }, [confirmReset]);

  // Sample refresh rate briefly during step 0
  useEffect(() => {
    if (step !== 0 || typeof window.requestAnimationFrame !== 'function') return;
    const stamps: number[] = [];
    let rafId = 0;
    const sample = (ts: number) => {
      stamps.push(ts);
      if (stamps.length < 45) {
        rafId = window.requestAnimationFrame(sample);
      } else {
        setMeasuredHz(estimateRefreshRate(stamps).hz);
      }
    };
    rafId = window.requestAnimationFrame(sample);
    return () => window.cancelAnimationFrame(rafId);
  }, [step]);

  const displayPatterns = useMemo(() => {
    return [
      ...getDisplayPatternsForSlug('pixel-test', locale).slice(0, 9),
      ...getDisplayPatternsForSlug('gradient', locale).slice(0, 1),
    ];
  }, [locale]);

  // Derived statuses
  const displayOverall: TestStatus = useMemo(() => {
    const manual = [pixelStatus, bleedStatus, colorStatus];
    if (manual.includes('warning')) return 'warning';
    if (manual.every((s) => s === 'passed')) return 'passed';
    return 'not_tested';
  }, [pixelStatus, bleedStatus, colorStatus]);

  const keyboardOverall: TestStatus = useMemo(() => {
    if (kbEngine.totalPresses === 0) return 'not_tested';
    if (kbEngine.totalChatterWarnings > 0 || kbEngine.stuckCodes.length > 0) return 'warning';
    return 'passed';
  }, [kbEngine.totalPresses, kbEngine.totalChatterWarnings, kbEngine.stuckCodes.length]);

  const mouseOverall: TestStatus = useMemo(() => {
    const interacted =
      mouseEngine.totalClicks > 0 ||
      mouseEngine.scrollUpCount > 0 ||
      mouseEngine.scrollDownCount > 0 ||
      mouseEngine.totalMovePixels > 20;
    if (!interacted) return 'not_tested';
    if (mouseEngine.totalDoubleClickWarnings > 0 || mouseEngine.scrollJumps > 0) return 'warning';
    return 'passed';
  }, [
    mouseEngine.totalClicks,
    mouseEngine.scrollUpCount,
    mouseEngine.scrollDownCount,
    mouseEngine.totalMovePixels,
    mouseEngine.totalDoubleClickWarnings,
    mouseEngine.scrollJumps,
  ]);

  const displayItems: TestResultItem[] = [
    {
      id: 'display-res',
      label: locale === 'vi' ? 'Độ phân giải & DPR' : 'Resolution & DPR',
      status: 'passed',
      source: 'automated',
      detail: `${screenInfo.screenWidth}×${screenInfo.screenHeight} (${screenInfo.aspectRatio}) · ${screenInfo.devicePixelRatio}x DPR`,
    },
    {
      id: 'display-hz',
      label: locale === 'vi' ? 'Tần số quét ước tính (rAF)' : 'Est. Refresh Rate (rAF)',
      status: measuredHz > 0 ? 'passed' : 'not_supported',
      source: 'automated',
      detail: measuredHz > 0 ? `~${measuredHz} Hz` : 'N/A',
    },
    {
      id: 'display-pixel',
      label: locale === 'vi' ? 'Điểm chết & Kẹt màu' : 'Dead / Stuck Pixels',
      status: pixelStatus,
      source: 'manual',
    },
    {
      id: 'display-bleed',
      label: locale === 'vi' ? 'Hở sáng & Đồng đều' : 'Backlight Bleed & Uniformity',
      status: bleedStatus,
      source: 'manual',
    },
    {
      id: 'display-color',
      label: locale === 'vi' ? 'Màu sắc & Dải chuyển màu' : 'Color & Gradients',
      status: colorStatus,
      source: 'manual',
    },
  ];

  const keyboardItems: TestResultItem[] = [
    {
      id: 'kb-detect',
      label: locale === 'vi' ? 'Số phím đã nhận diện' : 'Keys Detected',
      status: kbEngine.testedCodes.length > 0 ? 'passed' : 'not_tested',
      source: 'automated',
      detail: `${kbEngine.testedCodes.length} keys (${kbEngine.totalPresses} presses)`,
    },
    {
      id: 'kb-rollover',
      label: 'Peak Rollover',
      status: kbEngine.peakRollover > 0 ? 'passed' : 'not_tested',
      source: 'automated',
      detail: `${kbEngine.peakRollover}KRO`,
    },
    {
      id: 'kb-chatter',
      label: locale === 'vi' ? 'Kiểm tra Double-Press / Phím kẹt' : 'Double-Press / Stuck Check',
      status:
        kbEngine.totalPresses === 0
          ? 'not_tested'
          : kbEngine.totalChatterWarnings > 0 || kbEngine.stuckCodes.length > 0
            ? 'warning'
            : 'passed',
      source: 'automated',
      detail: `${kbEngine.totalChatterWarnings} chatter · ${kbEngine.stuckCodes.length} stuck`,
    },
  ];

  const mouseItems: TestResultItem[] = [
    {
      id: 'mouse-buttons',
      label: locale === 'vi' ? 'Nút bấm & Lượt click' : 'Mouse Buttons & Clicks',
      status: mouseEngine.totalClicks > 0 ? 'passed' : 'not_tested',
      source: 'automated',
      detail: `L:${mouseEngine.buttonCounts[0] ?? 0} M:${mouseEngine.buttonCounts[1] ?? 0} R:${mouseEngine.buttonCounts[2] ?? 0}`,
    },
    {
      id: 'mouse-double',
      label: locale === 'vi' ? 'Lỗi Double-Click (Chatter)' : 'Double-Click Chatter',
      status:
        mouseEngine.totalClicks === 0
          ? 'not_tested'
          : mouseEngine.totalDoubleClickWarnings > 0
            ? 'warning'
            : 'passed',
      source: 'automated',
      detail: `${mouseEngine.totalDoubleClickWarnings} alerts`,
    },
    {
      id: 'mouse-scroll',
      label: locale === 'vi' ? 'Con lăn & Scroll Jump' : 'Scroll Wheel & Jump Check',
      status:
        mouseEngine.scrollUpCount + mouseEngine.scrollDownCount === 0
          ? 'not_tested'
          : mouseEngine.scrollJumps > 0
            ? 'warning'
            : 'passed',
      source: 'automated',
      detail: `↑${mouseEngine.scrollUpCount} ↓${mouseEngine.scrollDownCount} · ${mouseEngine.scrollJumps} jumps`,
    },
    {
      id: 'mouse-polling',
      label: locale === 'vi' ? 'Chuyển động & Polling Rate' : 'Movement & Est. Polling',
      status: mouseEngine.totalMovePixels > 20 ? 'passed' : 'not_tested',
      source: 'automated',
      detail: `${Math.round(mouseEngine.totalMovePixels)} px · ~${mouseEngine.pollingStats.hz} Hz`,
    },
  ];

  const anomalies: string[] = [];
  if (pixelStatus === 'warning') anomalies.push(locale === 'vi' ? 'Màn hình: Có dấu hiệu điểm chết / kẹt màu (người dùng đánh dấu)' : 'Display: Dead/stuck pixel reported by user');
  if (bleedStatus === 'warning') anomalies.push(locale === 'vi' ? 'Màn hình: Hở sáng / không đồng đều (người dùng đánh dấu)' : 'Display: Backlight bleed / non-uniformity reported by user');
  if (colorStatus === 'warning') anomalies.push(locale === 'vi' ? 'Màn hình: Lệch màu / banding (người dùng đánh dấu)' : 'Display: Color/gradient warning reported by user');
  if (kbEngine.totalChatterWarnings > 0) anomalies.push(locale === 'vi' ? `Bàn phím: Phát hiện ${kbEngine.totalChatterWarnings} cảnh báo Double-Press` : `Keyboard: ${kbEngine.totalChatterWarnings} double-press alerts`);
  if (kbEngine.stuckCodes.length > 0) anomalies.push(locale === 'vi' ? `Bàn phím: Phím giữ lâu (${kbEngine.stuckCodes.join(', ')})` : `Keyboard: Long-held keys (${kbEngine.stuckCodes.join(', ')})`);
  if (mouseEngine.totalDoubleClickWarnings > 0) anomalies.push(locale === 'vi' ? `Chuột: ${mouseEngine.totalDoubleClickWarnings} cảnh báo Double-Click` : `Mouse: ${mouseEngine.totalDoubleClickWarnings} double-click alerts`);
  if (mouseEngine.scrollJumps > 0) anomalies.push(locale === 'vi' ? `Chuột: ${mouseEngine.scrollJumps} lần nhảy cuộn (Scroll Jump)` : `Mouse: ${mouseEngine.scrollJumps} scroll jump events`);

  const handleSaveHistory = () => {
    if (!optIn) setOptIn(true);
    const overall: TestStatus =
      [displayOverall, keyboardOverall, mouseOverall].includes('warning')
        ? 'warning'
        : [displayOverall, keyboardOverall, mouseOverall].every((s) => s === 'passed')
          ? 'passed'
          : 'warning';
    addEntry({
      module: 'full',
      deviceName: deviceName.trim() || 'PC / Laptop',
      status: overall,
      summary: `Display:${displayOverall} · KB:${kbEngine.testedCodes.length}keys · Mouse:${mouseEngine.totalClicks}clicks`,
    });
    setSavedFlag(true);
  };

  const resetAll = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setPixelStatus('not_tested');
    setBleedStatus('not_tested');
    setColorStatus('not_tested');
    kbEngine.reset();
    mouseEngine.reset();
    setDeviceName('');
    setTesterNotes('');
    setSavedFlag(false);
    setConfirmReset(false);
    setStep(0);
  };

  const renderManualChecklistRow = (
    label: string,
    value: TestStatus,
    onChange: (next: TestStatus) => void,
    testIdPrefix: string
  ) => (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--gc-border)] bg-[var(--gc-bg)] p-3.5">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">{label}</span>
        <SourceBadge source="manual" />
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          data-testid={`${testIdPrefix}-passed`}
          aria-pressed={value === 'passed'}
          onClick={() => onChange(value === 'passed' ? 'not_tested' : 'passed')}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
            value === 'passed'
              ? 'border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
              : 'border-[var(--gc-border)] bg-[var(--gc-surface-2)] text-[var(--gc-muted)] hover:border-[var(--gc-accent)]'
          }`}
        >
          {t.common.markPassed}
        </button>
        <button
          type="button"
          data-testid={`${testIdPrefix}-warning`}
          aria-pressed={value === 'warning'}
          onClick={() => onChange(value === 'warning' ? 'not_tested' : 'warning')}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
            value === 'warning'
              ? 'border-amber-500 bg-amber-500/20 text-amber-700 dark:text-amber-300'
              : 'border-[var(--gc-border)] bg-[var(--gc-surface-2)] text-[var(--gc-muted)] hover:border-[var(--gc-accent)]'
          }`}
        >
          {t.common.markWarning}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <SeoHead title={t.fullTest.title} description={t.fullTest.subtitle} path="/full-test" />
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        {/* Header & Stepper */}
        <section className="no-print rounded-2xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--gc-accent-text)]">
                <ClipboardCheck className="h-4 w-4" />
                <span>4-Step Diagnostic Suite</span>
              </div>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">{t.fullTest.title}</h1>
              <p className="mt-1 text-sm text-[var(--gc-muted)]">{t.fullTest.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 self-start rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {confirmReset
                ? (locale === 'vi' ? 'Bấm lại để xác nhận' : 'Click again to reset')
                : t.common.reset}
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {t.fullTest.steps.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setStep(idx)}
                data-testid={`fulltest-step-${idx}`}
                className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                  step === idx
                    ? 'border-[var(--gc-accent)] bg-[var(--gc-accent-soft)] text-[var(--gc-accent-text)]'
                    : idx < step
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-[var(--gc-border)] bg-[var(--gc-bg)] text-[var(--gc-muted)] hover:border-[var(--gc-accent)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* STEP 0: DISPLAY */}
        {step === 0 && (
          <section className="space-y-5 rounded-2xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">{t.fullTest.steps[0]}</h2>
                <p className="text-sm text-[var(--gc-muted)]">{t.common.visualConfirmHint}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  requestDocumentFullscreen();
                  setStageOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm transition gc-accent-btn"
              >
                <Maximize2 className="h-4 w-4" />
                {t.display.quickFullscreen}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-bg)] p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--gc-muted)]">Resolution</span>
                  <SourceBadge source="automated" />
                </div>
                <p className="mt-1.5 font-mono text-sm font-bold">
                  {screenInfo.screenWidth} × {screenInfo.screenHeight} ({screenInfo.aspectRatio})
                </p>
              </div>
              <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-bg)] p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--gc-muted)]">Scale / Depth</span>
                  <SourceBadge source="automated" />
                </div>
                <p className="mt-1.5 font-mono text-sm font-bold">
                  {screenInfo.devicePixelRatio}x DPR · {screenInfo.colorDepth}-bit
                </p>
              </div>
              <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-bg)] p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--gc-muted)]">Refresh Est.</span>
                  <SourceBadge source="automated" />
                </div>
                <p className="mt-1.5 font-mono text-sm font-bold">{measuredHz > 0 ? `~${measuredHz} Hz` : '...'}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {renderManualChecklistRow(
                locale === 'vi' ? 'Điểm chết & Kẹt màu (Dead / Stuck Pixel)' : 'Dead & Stuck Pixel Inspection',
                pixelStatus,
                setPixelStatus,
                'display-pixel'
              )}
              {renderManualChecklistRow(
                locale === 'vi' ? 'Hở sáng viền & Độ đồng đều (Bleed / Uniformity)' : 'Backlight Bleed & Uniformity',
                bleedStatus,
                setBleedStatus,
                'display-bleed'
              )}
              {renderManualChecklistRow(
                locale === 'vi' ? 'Màu sắc, Gradient & Độ nét' : 'Color Purity, Gradient & Sharpness',
                colorStatus,
                setColorStatus,
                'display-color'
              )}
            </div>
          </section>
        )}

        {/* STEP 1: KEYBOARD */}
        {step === 1 && (
          <section className="space-y-4 rounded-2xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">{t.fullTest.steps[1]}</h2>
                <p className="text-sm text-[var(--gc-muted)]">
                  {locale === 'vi'
                    ? 'Nhấn thử các phím trên bàn phím vật lý của bạn — hệ thống tự động ghi nhận số phím và cảnh báo chatter.'
                    : 'Press keys on your physical keyboard — Anubis GearCheck automatically records detected keys and chatter alerts.'}
                </p>
              </div>
              <StatusBadge status={keyboardOverall} />
            </div>

            <DisclaimerBanner message={t.keyboard.imeWarning} variant="info" />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-4 font-mono text-xs">
                <span>Tested: <strong>{kbEngine.testedCodes.length}</strong></span>
                <span>Presses: <strong>{kbEngine.totalPresses}</strong></span>
                <span>Peak Rollover: <strong>{kbEngine.peakRollover}KRO</strong></span>
                <span>Chatter: <strong>{kbEngine.totalChatterWarnings}</strong></span>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--gc-muted)]">
                <input
                  type="checkbox"
                  checked={kbPreventDefaults}
                  onChange={(e) => setKbPreventDefaults(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[var(--gc-accent)]"
                />
                <span>{t.keyboard.captureToggle}</span>
              </label>
            </div>

            <VirtualKeyboard
              layout="ansi-full"
              osMode="windows"
              activeCodes={kbEngine.activeCodes}
              testedCodes={kbEngine.testedCodes}
              stuckCodes={kbEngine.stuckCodes}
              chatterWarnings={kbEngine.chatterWarnings}
            />
          </section>
        )}

        {/* STEP 2: MOUSE */}
        {step === 2 && (
          <section className="space-y-4 rounded-2xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">{t.fullTest.steps[2]}</h2>
                <p className="text-sm text-[var(--gc-muted)]">
                  {locale === 'vi'
                    ? 'Click nút trái/giữa/phải/nút phụ, cuộn con lăn và di chuyển chuột bên trong khung dưới đây.'
                    : 'Click left/middle/right/side buttons, roll the wheel, and move the cursor inside the pad below.'}
                </p>
              </div>
              <StatusBadge status={mouseOverall} />
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--gc-border)] bg-[var(--gc-bg)] p-4">
                <InteractiveMouseSvg
                  layoutMode="5-btn"
                  activeButtons={mouseEngine.activeButtons}
                  buttonCounts={mouseEngine.buttonCounts}
                  lastScrollDir={mouseEngine.lastScrollDir}
                  detectedExtraButtons={mouseEngine.detectedExtraButtons}
                />
              </div>

              <div
                data-testid="fulltest-mouse-pad"
                onContextMenu={(e) => e.preventDefault()}
                onMouseDown={(e) => {
                  e.preventDefault();
                  mouseEngine.handleMouseDown(e.button);
                }}
                onMouseUp={(e) => mouseEngine.handleMouseUp(e.button)}
                onWheel={(e) => {
                  e.preventDefault();
                  mouseEngine.handleWheel(e.deltaY);
                }}
                onPointerMove={(e) => mouseEngine.handlePointerMove(e.clientX, e.clientY, e.movementX, e.movementY)}
                className="flex min-h-60 cursor-crosshair select-none flex-col items-center justify-center rounded-xl border-2 border-dashed border-[color-mix(in_srgb,var(--gc-accent)_45%,transparent)] bg-[var(--gc-accent-soft)] p-6 text-center transition hover:border-[var(--gc-accent)] md:col-span-2"
              >
                <p className="text-sm font-semibold text-[var(--gc-accent-text)]">
                  {locale === 'vi' ? 'Vùng kiểm tra chuột tổng hợp' : 'Unified Mouse Test Pad'}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-4 font-mono text-xs sm:grid-cols-4">
                  <span>Clicks: {mouseEngine.totalClicks}</span>
                  <span>Double Alerts: {mouseEngine.totalDoubleClickWarnings}</span>
                  <span>Scroll: ↑{mouseEngine.scrollUpCount} ↓{mouseEngine.scrollDownCount}</span>
                  <span>Jumps: {mouseEngine.scrollJumps}</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* STEP 3: FINAL REPORT */}
        {step === 3 && (
          <section className="space-y-6 rounded-2xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-6 print-card" data-testid="fulltest-report">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--gc-border)] pb-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-[var(--gc-accent-text)]">
                  Anubis GearCheck Diagnostic Report
                </p>
                <h2 className="mt-1 text-2xl font-bold">{deviceName.trim() || 'PC / Laptop Hardware Check'}</h2>
                <p className="mt-1 font-mono text-xs text-[var(--gc-muted)]">
                  {t.fullTest.reportGeneratedAt}: {reportGeneratedAt}
                </p>
              </div>

              <div className="no-print flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleSaveHistory}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savedFlag ? t.common.savedToHistory : t.common.saveResult}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition gc-accent-btn"
                >
                  <Printer className="h-3.5 w-3.5" />
                  {t.common.printPdf}
                </button>
              </div>
            </div>

            {/* Metadata inputs */}
            <div className="no-print grid gap-4 md:grid-cols-2">
              <label className="space-y-1 text-xs">
                <span className="font-semibold text-[var(--gc-muted)]">{t.fullTest.deviceNameLabel}</span>
                <input
                  type="text"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  placeholder={t.fullTest.deviceNamePlaceholder}
                  className="w-full rounded-xl border border-[var(--gc-border)] bg-[var(--gc-bg)] px-3 py-2 text-sm text-[var(--gc-text)] placeholder:text-[var(--gc-muted)]"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-semibold text-[var(--gc-muted)]">{t.fullTest.notesLabel}</span>
                <input
                  type="text"
                  value={testerNotes}
                  onChange={(e) => setTesterNotes(e.target.value)}
                  placeholder={t.fullTest.notesPlaceholder}
                  className="w-full rounded-xl border border-[var(--gc-border)] bg-[var(--gc-bg)] px-3 py-2 text-sm text-[var(--gc-text)] placeholder:text-[var(--gc-muted)]"
                />
              </label>
            </div>

            {testerNotes.trim() && (
              <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-bg)] p-3 text-sm">
                <strong>{t.fullTest.notesLabel}:</strong> {testerNotes}
              </div>
            )}

            {/* Module Sections */}
            <div className="grid gap-4 lg:grid-cols-3">
              {[
                { title: locale === 'vi' ? 'Màn hình (Display)' : 'Display', overall: displayOverall, items: displayItems },
                { title: locale === 'vi' ? 'Bàn phím (Keyboard)' : 'Keyboard', overall: keyboardOverall, items: keyboardItems },
                { title: locale === 'vi' ? 'Chuột (Mouse)' : 'Mouse', overall: mouseOverall, items: mouseItems },
              ].map((sec) => (
                <div key={sec.title} className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-bg)] p-4 print-card">
                  <div className="flex items-center justify-between border-b border-[var(--gc-border)] pb-2.5">
                    <h3 className="font-bold">{sec.title}</h3>
                    <StatusBadge status={sec.overall} />
                  </div>
                  <div className="mt-3 space-y-2.5 text-xs">
                    {sec.items.map((item) => (
                      <div key={item.id} className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium">{item.label}</span>
                          <StatusBadge status={item.status} />
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[var(--gc-muted)]">
                          <SourceBadge source={item.source} />
                          {item.detail && <span className="font-mono">{item.detail}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Anomalies */}
            <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-bg)] p-4 print-card">
              <h3 className="text-sm font-bold">{t.fullTest.anomalies}</h3>
              {anomalies.length === 0 ? (
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  {t.fullTest.noAnomalies}
                </p>
              ) : (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-600 dark:text-amber-300">
                  {anomalies.map((a, idx) => (
                    <li key={idx}>{a}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        {/* Step Navigation Footer */}
        <div className="no-print flex items-center justify-between">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--gc-text)] transition hover:border-[var(--gc-accent)] disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            {t.common.previous}
          </button>

          {step < 3 && (
            <button
              type="button"
              data-testid="fulltest-next"
              onClick={() => setStep((s) => Math.min(3, s + 1))}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm transition gc-accent-btn"
            >
              {t.common.next}
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <DisplayStageEngine patterns={displayPatterns} isOpen={stageOpen} onClose={() => setStageOpen(false)} />
    </>
  );
}
