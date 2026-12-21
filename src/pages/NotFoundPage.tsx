import { Link } from 'react-router-dom';
import { useLanguage } from '../app/providers/AppProviders';

export function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--gc-accent)]">404</p>
      <h1 className="mt-2 text-2xl font-bold">{t.common.notFoundTitle}</h1>
      <p className="mt-2 text-sm text-[var(--gc-muted)]">{t.common.notFoundDesc}</p>
      <Link
        to="/"
        className="mt-6 inline-flex rounded-xl px-4 py-2.5 text-sm font-semibold transition gc-accent-btn"
      >
        {t.common.goHome}
      </Link>
    </div>
  );
}
