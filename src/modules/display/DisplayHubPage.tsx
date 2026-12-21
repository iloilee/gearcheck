import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Maximize, Monitor } from 'lucide-react';
import { useLanguage } from '../../app/providers/AppProviders';
import { DisclaimerBanner } from '../../components/common/DisclaimerBanner';
import { SeoHead } from '../../components/common/SeoHead';
import { DisplayStageEngine } from './components/DisplayStageEngine';
import { requestDocumentFullscreen } from '../../components/fullscreen/useFullscreen';
import { getDisplayPatternsForSlug } from './components/DisplayCanvasPatterns';
import { DISPLAY_TEST_CATALOG, type DisplayGroupKey } from './utils/displayMetrics';

const GROUP_ORDER: DisplayGroupKey[] = ['pixel', 'color', 'quality', 'physical', 'motion'];

export function DisplayHubPage() {
  const { locale, t } = useLanguage();
  const [quickOpen, setQuickOpen] = useState(false);

  const quickPatterns = getDisplayPatternsForSlug('pixel-test', locale);

  return (
    <>
      <SeoHead
        title={t.display.hubTitle}
        description={t.display.hubDesc}
        path="/display"
      />
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
        <section className="rounded-2xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--gc-accent)]">
                <Monitor className="h-4 w-4" />
                <span>Display Diagnostics · 14 Routes</span>
              </div>
              <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{t.display.hubTitle}</h1>
              <p className="mt-1.5 max-w-2xl text-sm text-[var(--gc-muted)]">{t.display.hubDesc}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                requestDocumentFullscreen();
                setQuickOpen(true);
              }}
              data-testid="quick-display-fullscreen"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold shadow-sm transition gc-accent-btn"
            >
              <Maximize className="h-4 w-4" />
              {t.display.quickFullscreen}
            </button>
          </div>

          <p className="mt-4 rounded-lg border border-[var(--gc-border)] bg-[var(--gc-surface-2)] px-3 py-2 font-mono text-xs text-[var(--gc-muted)]">
            {t.display.shortcutsHint}
          </p>
        </section>

        <DisclaimerBanner variant="info" message={t.display.multiMonitorNote} />

        {GROUP_ORDER.map((groupKey) => {
          const items = DISPLAY_TEST_CATALOG.filter((item) => item.group === groupKey);
          return (
            <section key={groupKey} className="space-y-3">
              <h2 className="text-base font-bold tracking-tight text-[var(--gc-text)]">
                {t.display.groups[groupKey]}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <Link
                    key={item.slug}
                    to={`/display/${item.slug}`}
                    className="gc-card-interactive group rounded-xl p-5 hover:-translate-y-0.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold transition-colors group-hover:text-[var(--gc-accent)]">
                        {item.title[locale]}
                      </h3>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[var(--gc-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--gc-accent)]" />
                    </div>
                    <p className="mt-1.5 text-xs text-[var(--gc-muted)]">
                      {item.description[locale]}
                    </p>
                    <p className="mt-3 font-mono text-[11px] text-[var(--gc-muted)] opacity-75">
                      /display/{item.slug}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <DisplayStageEngine
        patterns={quickPatterns}
        isOpen={quickOpen}
        onClose={() => setQuickOpen(false)}
      />
    </>
  );
}
