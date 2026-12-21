import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useLanguage, useTheme } from '../../app/providers/AppProviders';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { locale, t } = useLanguage();

  const label = theme === 'dark'
    ? (locale === 'vi' ? 'Tối' : 'Dark')
    : (locale === 'vi' ? 'Sáng' : 'Light');

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? t.common.themeLight : t.common.themeDark}
      title={theme === 'dark' ? t.common.themeLight : t.common.themeDark}
      data-testid="theme-toggle"
      className="inline-flex min-h-9 min-w-9 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition hover:border-[var(--gc-accent)]"
      style={{
        borderColor: 'var(--gc-border)',
        backgroundColor: 'var(--gc-surface)',
        color: 'var(--gc-text)',
      }}
    >
      {theme === 'dark' ? (
        <Moon className="h-3.5 w-3.5" style={{ color: 'var(--gc-accent-text)' }} />
      ) : (
        <Sun className="h-3.5 w-3.5" style={{ color: 'var(--gc-accent-text)' }} />
      )}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

export function LanguageToggle() {
  const { locale, toggleLocale } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label={locale === 'vi' ? 'Chuyển sang tiếng Anh' : 'Switch to Vietnamese'}
      data-testid="lang-toggle"
      className="inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition hover:border-[var(--gc-accent)]"
      style={{
        borderColor: 'var(--gc-border)',
        backgroundColor: 'var(--gc-surface)',
        color: 'var(--gc-text)',
      }}
    >
      <span style={{ color: locale === 'vi' ? 'var(--gc-accent-text)' : 'var(--gc-muted)' }}>VI</span>
      <span style={{ color: 'var(--gc-muted)' }}>/</span>
      <span style={{ color: locale === 'en' ? 'var(--gc-accent-text)' : 'var(--gc-muted)' }}>EN</span>
    </button>
  );
}

export function BackToHubLink({ to }: { to: string }) {
  const { t } = useLanguage();
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
      style={{ color: 'var(--gc-accent)' }}
    >
      ← {t.common.backToHub}
    </Link>
  );
}
