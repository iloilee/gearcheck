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
        <section className="rounded-2xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--gc-accent)]">
            <Mouse className="h-4 w-4" />
            <span>Mouse Diagnostics · 9 Routes</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{t.mouse.hubTitle}</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--gc-muted)]">{t.mouse.hubDesc}</p>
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
              <h2 className="text-base font-bold tracking-tight text-[var(--gc-text)]">
                {t.mouse.groups[groupKey]}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <Link
                    key={item.slug}
                    to={`/mouse/${item.slug}`}
                    className="gc-card-interactive group rounded-xl p-5 hover:-translate-y-0.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold transition-colors group-hover:text-[var(--gc-accent)]">
                        {item.title[locale]}
                      </h3>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[var(--gc-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--gc-accent)]" />
                    </div>
                    <p className="mt-1.5 text-xs text-[var(--gc-muted)]">{item.description[locale]}</p>
                    <p className="mt-3 font-mono text-[11px] text-[var(--gc-muted)] opacity-75">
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
