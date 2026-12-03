import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useLanguage, useTheme } from '../../app/providers/AppProviders';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? t.common.themeLight : t.common.themeDark}
      title={theme === 'dark' ? t.common.themeLight : t.common.themeDark}
      data-testid="theme-toggle"
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-cyan-500 hover:text-cyan-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
    >
      {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-indigo-600" />}
      <span className="hidden sm:inline">{theme === 'dark' ? 'Dark' : 'Light'}</span>
    </button>
  );
}

export function LanguageToggle() {
  const { locale, toggleLocale } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label="Toggle language"
      data-testid="lang-toggle"
      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-700 transition hover:border-cyan-500 hover:text-cyan-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
    >
      <span className={locale === 'vi' ? 'text-cyan-600 dark:text-cyan-400' : 'opacity-50'}>VI</span>
      <span className="opacity-40">/</span>
      <span className={locale === 'en' ? 'text-cyan-600 dark:text-cyan-400' : 'opacity-50'}>EN</span>
    </button>
  );
}

export function BackToHubLink({ to }: { to: string }) {
  const { t } = useLanguage();
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-600 hover:text-cyan-500 dark:text-cyan-400 dark:hover:text-cyan-300"
    >
      ← {t.common.backToHub}
    </Link>
  );
}
