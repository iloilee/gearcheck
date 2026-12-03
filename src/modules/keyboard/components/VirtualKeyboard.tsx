import { useLanguage } from '../../../app/providers/AppProviders';
import {
  getKeyDisplayLabel,
  getMainBlockRows,
  isCodeInGroup,
  NAV_CLUSTER_ROWS,
  NUMPAD_ROWS,
  type KeyCapDef,
  type KeyGroupFilter,
  type KeyboardLayoutId,
  type OsLegendMode,
} from '../utils/keyboardLayouts';

interface VirtualKeyboardProps {
  layout: KeyboardLayoutId;
  osMode: OsLegendMode;
  activeCodes: string[];
  testedCodes: string[];
  stuckCodes: string[];
  chatterWarnings: Record<string, number>;
  groupFilter?: KeyGroupFilter;
}

export function VirtualKeyboard({
  layout,
  osMode,
  activeCodes,
  testedCodes,
  stuckCodes,
  chatterWarnings,
  groupFilter = 'all',
}: VirtualKeyboardProps) {
  const { t } = useLanguage();
  const mainRows = getMainBlockRows(layout);
  const showNav = layout === 'ansi-full' || layout === 'ansi-tkl' || layout === 'iso-full';
  const showNumpad = layout === 'ansi-full' || layout === 'iso-full';

  const activeSet = new Set(activeCodes);
  const testedSet = new Set(testedCodes);
  const stuckSet = new Set(stuckCodes);

  const renderKey = (keyDef: KeyCapDef, idx: number) => {
    const isActive = activeSet.has(keyDef.code);
    const isTested = testedSet.has(keyDef.code);
    const isStuck = stuckSet.has(keyDef.code);
    const hasChatter = (chatterWarnings[keyDef.code] ?? 0) > 0;
    const highlighted = isCodeInGroup(keyDef.code, groupFilter);

    let stateStyle =
      'border-slate-300 bg-slate-100 text-slate-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';

    if (isStuck || hasChatter) {
      stateStyle =
        'border-amber-500 bg-amber-500/20 text-amber-800 dark:border-amber-400 dark:bg-amber-500/25 dark:text-amber-200 ring-1 ring-amber-400/50';
    } else if (isActive) {
      stateStyle =
        'border-cyan-400 bg-cyan-500 text-zinc-950 font-bold shadow-[0_0_12px_rgba(34,211,238,0.45)] scale-[0.97]';
    } else if (isTested) {
      stateStyle =
        'border-emerald-500/50 bg-emerald-500/15 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/20 dark:text-emerald-200';
    }

    const dimClass = !highlighted && groupFilter !== 'all' ? 'opacity-25' : 'opacity-100';
    const flexGrow = keyDef.width ?? 1;

    return (
      <div
        key={`${keyDef.code}-${idx}`}
        data-key-code={keyDef.code}
        style={{
          flexGrow,
          flexBasis: 0,
          marginLeft: keyDef.spacer ? `${keyDef.spacer * 1.4}rem` : undefined,
        }}
        title={keyDef.code}
        className={`flex h-9 sm:h-10 min-w-[24px] select-none items-center justify-center rounded-md border px-1 text-[10px] sm:text-[11px] font-mono transition-all duration-75 ${stateStyle} ${dimClass}`}
      >
        <span className="truncate">{getKeyDisplayLabel(keyDef, osMode)}</span>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/90 sm:p-4">
        <div className="flex min-w-[680px] gap-3">
          {/* Main block */}
          <div className="flex flex-[15] flex-col gap-1.5">
            {mainRows.map((row, rIdx) => (
              <div key={rIdx} className="flex gap-1.5">
                {row.map((k, kIdx) => renderKey(k, kIdx))}
              </div>
            ))}
          </div>

          {/* Navigation + Arrows */}
          {showNav && (
            <div className="flex flex-[3] flex-col gap-1.5">
              {NAV_CLUSTER_ROWS.map((row, rIdx) =>
                row.length === 0 ? (
                  <div key={rIdx} className="h-9 sm:h-10" />
                ) : (
                  <div key={rIdx} className="flex gap-1.5">
                    {row.map((k, kIdx) => renderKey(k, kIdx))}
                  </div>
                )
              )}
            </div>
          )}

          {/* Numpad */}
          {showNumpad && (
            <div className="flex flex-[4] flex-col gap-1.5">
              <div className="h-9 sm:h-10" />
              {NUMPAD_ROWS.map((row, rIdx) => (
                <div key={rIdx} className="flex gap-1.5">
                  {row.map((k, kIdx) => renderKey(k, kIdx))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-slate-300 bg-slate-100 dark:border-zinc-700 dark:bg-zinc-900" />
          {t.keyboard.legendUntested}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-cyan-400 bg-cyan-500" />
          {t.keyboard.legendActive}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-emerald-500/50 bg-emerald-500/20" />
          {t.keyboard.legendTested}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-amber-500 bg-amber-500/25" />
          {t.keyboard.legendWarning}
        </span>
      </div>
    </div>
  );
}
