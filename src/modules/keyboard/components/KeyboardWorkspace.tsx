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
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [chatterThreshold, setChatterThreshold] = useState(80);
  const [groupFilter, setGroupFilter] = useState<KeyGroupFilter>('all');

  const engine = useKeyboardEngine({
    enabled: true,
    preventDefaults,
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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/90 p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium">
            <span className="text-slate-500 dark:text-zinc-400">{t.keyboard.layoutLabel}:</span>
            <select
              value={layout}
              onChange={(e) => setLayout(e.target.value as KeyboardLayoutId)}
              data-testid="keyboard-layout-select"
              className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="ansi-full">ANSI Fullsize (104)</option>
              <option value="ansi-tkl">ANSI TKL (87)</option>
              <option value="ansi-60">ANSI 60% (61)</option>
              <option value="iso-full">ISO Fullsize (105)</option>
            </select>
          </label>

          <div className="inline-flex rounded-lg border border-slate-300 p-0.5 text-xs dark:border-zinc-700">
            {(['windows', 'mac'] as OsLegendMode[]).map((os) => (
              <button
                key={os}
                type="button"
                onClick={() => setOsMode(os)}
                className={`rounded-md px-2.5 py-1 font-medium capitalize transition ${
                  osMode === os
                    ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-zinc-950'
                    : 'text-slate-600 dark:text-zinc-400'
                }`}
              >
                {os}
              </button>
            ))}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={preventDefaults}
              onChange={(e) => setPreventDefaults(e.target.checked)}
              className="h-3.5 w-3.5 accent-cyan-500"
            />
            <span>{t.keyboard.captureToggle}</span>
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              soundEnabled
                ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                : 'border-slate-300 text-slate-600 dark:border-zinc-700 dark:text-zinc-300'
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
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <span className="font-medium text-slate-700 dark:text-zinc-300">
              {locale === 'vi' ? 'Ngưỡng phát hiện Double-Press:' : 'Double-Press Alert Threshold:'}
            </span>
            <input
              type="range"
              min={20}
              max={200}
              step={5}
              value={chatterThreshold}
              onChange={(e) => setChatterThreshold(Number(e.target.value))}
              className="w-36 accent-cyan-500"
            />
            <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">{chatterThreshold} ms</span>
          </div>
          <span className="text-slate-500 dark:text-zinc-400">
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
                  ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      )}

      {/* Telemetry Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <p className="text-xs text-slate-500 dark:text-zinc-400">{t.keyboard.totalPressed}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums" data-testid="kb-tested-count">
            {engine.testedCodes.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <p className="text-xs text-slate-500 dark:text-zinc-400">{t.keyboard.activeNow}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400" data-testid="kb-active-count">
            {engine.activeCodes.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <p className="text-xs text-slate-500 dark:text-zinc-400">{t.keyboard.peakRollover}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums" data-testid="kb-peak-rollover">
            {engine.peakRollover}KRO
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <p className="text-xs text-slate-500 dark:text-zinc-400">{locale === 'vi' ? 'Tổng lượt nhấn' : 'Total Presses'}</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums" data-testid="kb-total-presses">
            {engine.totalPresses}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <p className="text-xs text-slate-500 dark:text-zinc-400">{t.keyboard.doublePressCount}</p>
          <p
            className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
              engine.totalChatterWarnings > 0 ? 'text-amber-500' : ''
            }`}
          >
            {engine.totalChatterWarnings}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <p className="text-xs text-slate-500 dark:text-zinc-400">{t.keyboard.lastResponse}</p>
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
        groupFilter={groupFilter}
      />

      {/* Event History & Live Details */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            {locale === 'vi' ? 'Phím vừa nhận & Thống kê độ trễ' : 'Last Event & Timing Stats'}
          </h3>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-zinc-400">event.code</span>
              <span className="font-mono font-semibold" data-testid="kb-last-code">
                {engine.lastKeyInfo?.code ?? '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-zinc-400">event.key</span>
              <span className="font-mono font-semibold">{engine.lastKeyInfo?.key ?? '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-zinc-400">Min / Avg / Max</span>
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

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60 lg:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            {locale === 'vi' ? 'Lịch sử sự kiện phím (30 gần nhất)' : 'Key Event History (Latest 30)'}
          </h3>
          <div className="mt-3 max-h-40 overflow-y-auto font-mono text-xs" data-testid="kb-history-list">
            {engine.history.length === 0 ? (
              <p className="text-slate-400 dark:text-zinc-500">
                {locale === 'vi' ? 'Hãy nhấn một phím bất kỳ trên bàn phím...' : 'Press any physical key to begin...'}
              </p>
            ) : (
              <div className="space-y-1">
                {engine.history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded border border-slate-100 px-2.5 py-1 dark:border-zinc-800/80"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          item.type === 'down'
                            ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                            : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {item.type}
                      </span>
                      <span className="font-semibold">{item.code}</span>
                      <span className="text-slate-400">({item.key})</span>
                      {item.chatter && (
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-600 dark:text-amber-300">
                          DOUBLE-PRESS
                        </span>
                      )}
                    </div>
                    <span className="text-slate-400">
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
