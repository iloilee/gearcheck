import { Link } from 'react-router-dom';
import { ArrowRight, Keyboard } from 'lucide-react';
import { useLanguage } from '../../app/providers/AppProviders';
import { DisclaimerBanner } from '../../components/common/DisclaimerBanner';
import { SeoHead } from '../../components/common/SeoHead';
import { KeyboardWorkspace } from './components/KeyboardWorkspace';
import { KEYBOARD_TEST_CATALOG, type KeyboardGroupKey } from './utils/keyboardMetrics';

const GROUP_ORDER: KeyboardGroupKey[] = ['basic', 'multi', 'keyGroups', 'config'];

export function KeyboardHubPage() {
  const { locale, t } = useLanguage();

  return (
    <>
      <SeoHead title={t.keyboard.hubTitle} description={t.keyboard.hubDesc} path="/keyboard" />
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
        <section className="rounded-2xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--gc-accent)]">
            <Keyboard className="h-4 w-4" />
            <span>Keyboard Diagnostics · 8 Routes</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{t.keyboard.hubTitle}</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--gc-muted)]">{t.keyboard.hubDesc}</p>
        </section>

        <KeyboardWorkspace mode="hub" />

        <div className="grid gap-4 md:grid-cols-2">
          <DisclaimerBanner message={t.keyboard.fnDisclaimer} />
          <DisclaimerBanner message={t.keyboard.ghostingDisclaimer} />
        </div>

        {GROUP_ORDER.map((groupKey) => {
          const items = KEYBOARD_TEST_CATALOG.filter((item) => item.group === groupKey);
          return (
            <section key={groupKey} className="space-y-3">
              <h2 className="text-base font-bold tracking-tight text-[var(--gc-text)]">
                {t.keyboard.groups[groupKey]}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <Link
                    key={item.slug}
                    to={`/keyboard/${item.slug}`}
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
                      /keyboard/{item.slug}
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
