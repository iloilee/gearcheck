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
        <section className="rounded-2xl border border-slate-200 bg-white/90 p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                <Monitor className="h-4 w-4" />
                <span>Display Diagnostics · 14 Routes</span>
              </div>
              <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{t.display.hubTitle}</h1>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-zinc-400">{t.display.hubDesc}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                requestDocumentFullscreen();
                setQuickOpen(true);
              }}
              data-testid="quick-display-fullscreen"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-cyan-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-500 dark:bg-cyan-500 dark:text-zinc-950 dark:hover:bg-cyan-400"
            >
              <Maximize className="h-4 w-4" />
              {t.display.quickFullscreen}
            </button>
          </div>

          <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
            {t.display.shortcutsHint}
          </p>
        </section>

        <DisclaimerBanner variant="info" message={t.display.multiMonitorNote} />

        {GROUP_ORDER.map((groupKey) => {
          const items = DISPLAY_TEST_CATALOG.filter((item) => item.group === groupKey);
          return (
            <section key={groupKey} className="space-y-3">
              <h2 className="text-base font-bold tracking-tight text-slate-800 dark:text-zinc-200">
                {t.display.groups[groupKey]}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <Link
                    key={item.slug}
                    to={`/display/${item.slug}`}
                    className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-cyan-500/60 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-cyan-400/50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold group-hover:text-cyan-600 dark:group-hover:text-cyan-400">
                        {item.title[locale]}
                      </h3>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-cyan-500" />
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-zinc-400">
                      {item.description[locale]}
                    </p>
                    <p className="mt-3 font-mono text-[11px] text-slate-400 dark:text-zinc-500">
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
