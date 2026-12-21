import { Link } from 'react-router-dom';
import { useLanguage } from '../app/providers/AppProviders';
import { SeoHead } from '../components/common/SeoHead';

export function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <>
      <SeoHead title={t.common.notFoundTitle} description={t.common.notFoundDesc} path="/404" />
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--gc-accent-text)]">404</p>
        <h1 className="mt-2 text-2xl font-bold">{t.common.notFoundTitle}</h1>
        <p className="mt-2 text-sm text-[var(--gc-muted)]">{t.common.notFoundDesc}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            to="/"
            className="inline-flex rounded-xl px-4 py-2.5 text-sm font-semibold transition gc-accent-btn"
          >
            {t.common.goHome}
          </Link>
          <Link
            to="/display"
            className="inline-flex rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--gc-text)] transition hover:border-[var(--gc-accent)]"
          >
            {t.nav.display}
          </Link>
          <Link
            to="/keyboard"
            className="inline-flex rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--gc-text)] transition hover:border-[var(--gc-accent)]"
          >
            {t.nav.keyboard}
          </Link>
          <Link
            to="/mouse"
            className="inline-flex rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--gc-text)] transition hover:border-[var(--gc-accent)]"
          >
            {t.nav.mouse}
          </Link>
        </div>
      </div>
    </>
  );
}
