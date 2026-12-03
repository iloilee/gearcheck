import { useState } from 'react';
import { Maximize, Play } from 'lucide-react';
import { useLanguage } from '../../app/providers/AppProviders';
import { DisclaimerBanner } from '../../components/common/DisclaimerBanner';
import { InstructionCard } from '../../components/common/InstructionCard';
import { SeoHead } from '../../components/common/SeoHead';
import { TestShell } from '../../components/common/TestShell';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { DisplayStageEngine } from './components/DisplayStageEngine';
import { requestDocumentFullscreen } from '../../components/fullscreen/useFullscreen';
import { getDisplayPatternsForSlug } from './components/DisplayCanvasPatterns';
import {
  MotionPursuitPanel,
  RefreshRateEstimatorPanel,
  ResolutionInfoPanel,
} from './components/DisplayTelemetryViews';
import { getDisplayTestBySlug, type DisplayTestSlug } from './utils/displayMetrics';

export function DisplayTestPage({ slug }: { slug: DisplayTestSlug }) {
  const { locale, t } = useLanguage();
  const [stageOpen, setStageOpen] = useState(false);
  const [startIdx, setStartIdx] = useState(0);

  const meta = getDisplayTestBySlug(slug);
  if (!meta) return <NotFoundPage />;

  const patterns = meta.mode === 'stage' ? getDisplayPatternsForSlug(slug, locale) : [];

  return (
    <>
      <SeoHead
        title={meta.title[locale]}
        description={meta.description[locale]}
        path={`/display/${meta.slug}`}
      />
      <TestShell
        hubPath="/display"
        hubLabel={t.nav.display}
        title={meta.title[locale]}
        description={meta.description[locale]}
        actions={
          meta.mode === 'stage' ? (
            <button
              type="button"
              onClick={() => {
                requestDocumentFullscreen();
                setStartIdx(0);
                setStageOpen(true);
              }}
              data-testid="launch-display-stage"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-cyan-500 dark:bg-cyan-500 dark:text-zinc-950 dark:hover:bg-cyan-400"
            >
              <Maximize className="h-4 w-4" />
              {t.common.startTest}
            </button>
          ) : undefined
        }
      >
        <InstructionCard steps={meta.instructions[locale]} />

        {meta.disclaimer && <DisclaimerBanner message={meta.disclaimer[locale]} />}

        {meta.mode === 'stage' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
              <p className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                {locale === 'vi' ? 'Chọn nhanh mẫu kiểm tra' : 'Quick Pattern Launcher'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {patterns.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      requestDocumentFullscreen();
                      setStartIdx(idx);
                      setStageOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 transition hover:border-cyan-500 hover:text-cyan-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
                  >
                    <Play className="h-3 w-3 text-cyan-500" />
                    {p.label}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-xs text-slate-500 dark:text-zinc-400">{t.display.shortcutsHint}</p>
            </div>
          </div>
        )}

        {meta.mode === 'info' && <ResolutionInfoPanel />}
        {meta.mode === 'refresh' && <RefreshRateEstimatorPanel />}
        {meta.mode === 'motion' && <MotionPursuitPanel />}

        <DisclaimerBanner variant="info" message={t.display.multiMonitorNote} />
      </TestShell>

      {meta.mode === 'stage' && (
        <DisplayStageEngine
          patterns={patterns}
          isOpen={stageOpen}
          initialIndex={startIdx}
          onClose={() => setStageOpen(false)}
        />
      )}
    </>
  );
}
