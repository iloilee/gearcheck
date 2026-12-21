import { useState } from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../../../app/providers/AppProviders';
import { DisclaimerBanner } from '../../../components/common/DisclaimerBanner';
import { useKeyboardEngine } from '../hooks/useKeyboardEngine';
import type { KeyGroupFilter, KeyboardLayoutId, OsLegendMode } from '../utils/keyboardLayouts';
import type { KeyboardTestSlug } from '../utils/keyboardMetrics';
import { VirtualKeyboard } from './VirtualKeyboard';

interface KeyboardWorkspaceProps {
  mode?: KeyboardTestSlug | 'hub';
}

export function KeyboardWorkspace({ mode = 'hub' }: KeyboardWorkspaceProps) {
  const { locale, t } = useLanguage();
  const [layout, setLayout] = useState<KeyboardLayoutId>('ansi-full');
  const [osMode, setOsMode] = useState<OsLegendMode>('windows');
  const [preventDefaults, setPreventDefaults] = useState(true);
  const [preventTab, setPreventTab] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [chatterThreshold, setChatterThreshold] = useState(50);
  const [groupFilter, setGroupFilter] = useState<KeyGroupFilter>('all');

  const engine = useKeyboardEngine({
    enabled: true,
    preventDefaults,
    preventTab,
    soundEnabled,
    chatterThresholdMs: chatterThreshold,
  });

  const groupButtons: { id: KeyGroupFilter; label: string }[] = [
    { id: 'all', label: locale === 'vi' ? 'Tất cả' : 'All Keys' },
    { id: 'wasd', label: 'WASD' },
    { id: 'arrows', label: locale === 'vi' ? 'Mũi tên' : 'Arrows' },
    { id: 'function', label: 'F1–F12 / Esc' },
    { id: 'numpad', label: 'Numpad' },
    { id: 'special', label: locale === 'vi' ? 'Phím đặc biệt' : 'Modifiers' },
  ];

  return (
    <div className="space-y-5">
      <DisclaimerBanner message={t.keyboard.imeWarning} variant="info" />

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium">
            <span className="text-[var(--gc-muted)]">{t.keyboard.layoutLabel}:</span>
            <select
              value={layout}
              onChange={(e) => setLayout(e.target.value as KeyboardLayoutId)}
              data-testid="keyboard-layout-select"
              className="rounded-lg border border-[var(--gc-border)] bg-[var(--gc-bg)] px-2.5 py-1.5 font-mono text-xs text-[var(--gc-text)]"
            >
              <option value="ansi-full">ANSI Fullsize (104)</option>
              <option value="ansi-tkl">ANSI TKL (87)</option>
              <option value="ansi-60">ANSI 60% (61)</option>
              <option value="iso-full">ISO Fullsize (105)</option>
            </select>
          </label>

          <div className="inline-flex rounded-lg border border-[var(--gc-border)] bg-[var(--gc-bg)] p-0.5 text-xs">
            {(['windows', 'mac'] as OsLegendMode[]).map((os) => (
              <button
                key={os}
                type="button"
                onClick={() => setOsMode(os)}
                className={`rounded-md px-2.5 py-1 font-medium capitalize transition ${
                  osMode === os
                    ? 'gc-accent-btn'
                    : 'text-[var(--gc-muted)] hover:text-[var(--gc-text)]'
                }`}
              >
                {os}
              </button>
            ))}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--gc-muted)]">
            <input
              type="checkbox"
              checked={preventDefaults}
              onChange={(e) => setPreventDefaults(e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--gc-accent)]"
            />
            <span>{t.keyboard.captureToggle}</span>
          </label>

          {preventDefaults && (
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--gc-muted)]">
              <input
                type="checkbox"
                checked={preventTab}
                onChange={(e) => setPreventTab(e.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--gc-accent)]"
              />
              <span>{t.keyboard.captureTabToggle}</span>
            </label>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              soundEnabled
                ? 'border-[var(--gc-accent)] bg-[var(--gc-accent-soft)] text-[var(--gc-accent-text)]'
                : 'border-[var(--gc-border)] bg-[var(--gc-surface-2)] text-[var(--gc-muted)] hover:border-[var(--gc-accent)] hover:text-[var(--gc-text)]'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {t.keyboard.soundToggle}
          </button>

          <button
            type="button"
            onClick={engine.reset}
            data-testid="keyboard-reset"
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-500/20 dark:text-rose-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.common.reset}
          </button>
        </div>
      </div>

      {/* Mode-specific extra controls */}
      {(mode === 'double-press' || mode === 'hub') && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] px-4 py-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-medium text-[var(--gc-text)]">
              {locale === 'vi' ? 'Ngưỡng phát hiện Double-Press:' : 'Double-Press Alert Threshold:'}
            </span>
            <input
              type="range"
              min={20}
              max={200}
              step={5}
              value={chatterThreshold}
              aria-label={locale === 'vi' ? 'Ngưỡng phát hiện Double-Press (ms)' : 'Double-Press Alert Threshold (ms)'}
              onChange={(e) => setChatterThreshold(Number(e.target.value))}
              className="w-36 accent-[var(--gc-accent)]"
            />
            <span className="shrink-0 whitespace-nowrap font-mono font-bold text-[var(--gc-accent-text)]">{chatterThreshold} ms</span>
          </div>
          <span className="text-[var(--gc-muted)]">
            {locale === 'vi'
              ? 'Nhấn cùng 1 phím chậm rãi 1 nhịp/giây để phát hiện switch lỗi lặp.'
              : 'Tap one key steadily once per second to spot switch chatter bounce.'}
          </span>
        </div>
      )}

      {(mode === 'key-groups' || mode === 'hub') && (
        <div className="flex flex-wrap items-center gap-2">
          {groupButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setGroupFilter(btn.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                groupFilter === btn.id
                  ? 'border-[var(--gc-accent)] bg-[var(--gc-accent-soft)] text-[var(--gc-accent-text)]'
                  : 'border-[var(--gc-border)] bg-[var(--gc-surface)] text-[var(--gc-muted)] hover:border-[var(--gc-accent)] hover:text-[var(--gc-text)]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      )}

      {/* Telemetry Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-3.5">
          <p className="text-xs text-[var(--gc-muted)]">{t.keyboard.totalPressed}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums" data-testid="kb-tested-count">
            {engine.testedCodes.length}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-3.5">
          <p className="text-xs text-[var(--gc-muted)]">{t.keyboard.activeNow}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--gc-accent-text)]" data-testid="kb-active-count">
            {engine.activeCodes.length}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-3.5">
          <p className="text-xs text-[var(--gc-muted)]">{t.keyboard.peakRollover}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums" data-testid="kb-peak-rollover">
            {engine.peakRollover}KRO
          </p>
        </div>
        <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-3.5">
          <p className="text-xs text-[var(--gc-muted)]">{locale === 'vi' ? 'Tổng lượt nhấn' : 'Total Presses'}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums" data-testid="kb-total-presses">
            {engine.totalPresses}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-3.5">
          <p className="text-xs text-[var(--gc-muted)]">{t.keyboard.doublePressCount}</p>
          <p
            className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
              engine.totalChatterWarnings > 0 ? 'text-amber-700 dark:text-amber-400' : ''
            }`}
          >
            {engine.totalChatterWarnings}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-3.5">
          <p className="text-xs text-[var(--gc-muted)]">{t.keyboard.lastResponse}</p>
          <p className="mt-1 font-mono text-lg font-bold tabular-nums">
            {engine.intervalStats.count > 0 ? `${engine.intervalStats.avgMs} ms` : '—'}
          </p>
        </div>
      </div>

      {/* Virtual Keyboard */}
      <VirtualKeyboard
        layout={layout}
        osMode={osMode}
        activeCodes={engine.activeCodes}
        testedCodes={engine.testedCodes}
        stuckCodes={engine.stuckCodes}
        chatterWarnings={engine.chatterWarnings}
        chatterThresholdMs={chatterThreshold}
        groupFilter={groupFilter}
      />

      {/* Event History & Live Details */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--gc-muted)]">
            {locale === 'vi' ? 'Phím vừa nhận & Thống kê độ trễ' : 'Last Event & Timing Stats'}
          </h2>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--gc-muted)]">event.code</span>
              <span className="font-mono font-semibold" data-testid="kb-last-code">
                {engine.lastKeyInfo?.code ?? '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--gc-muted)]">event.key</span>
              <span className="font-mono font-semibold">{engine.lastKeyInfo?.key ?? '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--gc-muted)]">Min / Avg / Max</span>
              <span className="font-mono text-xs">
                {engine.intervalStats.count > 0
                  ? `${engine.intervalStats.minMs} / ${engine.intervalStats.avgMs} / ${engine.intervalStats.maxMs} ms`
                  : '—'}
              </span>
            </div>
            {engine.stuckCodes.length > 0 && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-xs text-amber-600 dark:text-amber-300">
                {locale === 'vi' ? 'Phím giữ lâu (>4s):' : 'Long-held / Stuck (>4s):'} {engine.stuckCodes.join(', ')}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-4 lg:col-span-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--gc-muted)]">
            {locale === 'vi' ? 'Lịch sử sự kiện phím (30 gần nhất)' : 'Key Event History (Latest 30)'}
          </h2>
          <div className="mt-3 max-h-40 overflow-y-auto font-mono text-xs" data-testid="kb-history-list">
            {engine.history.length === 0 ? (
              <p className="text-[var(--gc-muted)]">
                {locale === 'vi' ? 'Hãy nhấn một phím bất kỳ trên bàn phím...' : 'Press any physical key to begin...'}
              </p>
            ) : (
              <div className="space-y-1">
                {engine.history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded border border-[var(--gc-border)] bg-[var(--gc-bg)] px-2.5 py-1"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          item.type === 'down'
                            ? 'bg-[var(--gc-accent-soft)] text-[var(--gc-accent-text)]'
                            : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {item.type}
                      </span>
                      <span className="font-semibold">{item.code}</span>
                      <span className="text-[var(--gc-muted)]">({item.key})</span>
                      {item.chatter && (
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-600 dark:text-amber-300">
                          DOUBLE-PRESS
                        </span>
                      )}
                    </div>
                    <span className="text-[var(--gc-muted)]">
                      {item.intervalMs !== null ? `${item.intervalMs}ms · ` : ''}
                      {item.timeLabel}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
