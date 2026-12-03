import { Link } from 'react-router-dom';
import { ArrowRight, Mouse } from 'lucide-react';
import { useLanguage } from '../../app/providers/AppProviders';
import { DisclaimerBanner } from '../../components/common/DisclaimerBanner';
import { SeoHead } from '../../components/common/SeoHead';
import { MouseWorkspace } from './components/MouseWorkspace';
import { MOUSE_TEST_CATALOG, type MouseGroupKey } from './utils/mouseMetrics';

const GROUP_ORDER: MouseGroupKey[] = ['buttons', 'clicks', 'scroll', 'movement'];

export function MouseHubPage() {
  const { locale, t } = useLanguage();

  return (
    <>
      <SeoHead title={t.mouse.hubTitle} description={t.mouse.hubDesc} path="/mouse" />
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
        <section className="rounded-2xl border border-slate-200 bg-white/90 p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <Mouse className="h-4 w-4" />
            <span>Mouse Diagnostics · 9 Routes</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{t.mouse.hubTitle}</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-zinc-400">{t.mouse.hubDesc}</p>
        </section>

        <MouseWorkspace mode="hub" />

        <div className="grid gap-4 md:grid-cols-2">
          <DisclaimerBanner message={t.mouse.pollingDisclaimer} />
          <DisclaimerBanner message={t.mouse.webhidNote} variant="info" />
        </div>

        {GROUP_ORDER.map((groupKey) => {
          const items = MOUSE_TEST_CATALOG.filter((item) => item.group === groupKey);
          return (
            <section key={groupKey} className="space-y-3">
              <h2 className="text-base font-bold tracking-tight text-slate-800 dark:text-zinc-200">
                {t.mouse.groups[groupKey]}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <Link
                    key={item.slug}
                    to={`/mouse/${item.slug}`}
                    className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-emerald-500/60 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-emerald-400/50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                        {item.title[locale]}
                      </h3>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-500" />
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-zinc-400">{item.description[locale]}</p>
                    <p className="mt-3 font-mono text-[11px] text-slate-400 dark:text-zinc-500">
                      /mouse/{item.slug}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
