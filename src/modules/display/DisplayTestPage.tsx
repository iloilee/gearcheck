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
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm transition gc-accent-btn"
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
            <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-5">
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--gc-muted)]">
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
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--gc-border)] bg-[var(--gc-surface-2)] px-3 py-2 text-xs font-medium text-[var(--gc-text)] transition hover:border-[var(--gc-accent)] hover:text-[var(--gc-accent)]"
                  >
                    <Play className="h-3 w-3 text-[var(--gc-accent)]" />
                    {p.label}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-xs text-[var(--gc-muted)]">{t.display.shortcutsHint}</p>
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
