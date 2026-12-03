import { useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Keyboard, Menu, Monitor, Mouse, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../../app/providers/AppProviders';
import { LanguageToggle, ThemeToggle } from '../common/Controls';

export function Layout({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/display', label: t.nav.display, icon: Monitor },
    { to: '/keyboard', label: t.nav.keyboard, icon: Keyboard },
    { to: '/mouse', label: t.nav.mouse, icon: Mouse },
    { to: '/full-test', label: t.nav.fullTest, icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/90 dark:bg-zinc-950/85">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 group-hover:border-cyan-400">
              <CheckCircle2 className="h-4.5 w-4.5" />
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight">GearCheck</span>
              <span className="hidden sm:block text-[10px] font-mono text-slate-500 dark:text-zinc-400">
                gear.anubis.id.vn
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="inline-flex md:hidden items-center justify-center rounded-lg border border-slate-300 p-1.5 text-slate-700 dark:border-zinc-700 dark:text-zinc-200"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-col gap-1">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                        : 'text-slate-700 dark:text-zinc-300'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
              <div className="mt-2 flex gap-3 border-t border-slate-200 pt-2 text-xs text-slate-500 dark:border-zinc-800 dark:text-zinc-400">
                <Link to="/guide" onClick={() => setMobileOpen(false)}>{t.nav.guide}</Link>
                <Link to="/about" onClick={() => setMobileOpen(false)}>{t.nav.about}</Link>
                <Link to="/privacy" onClick={() => setMobileOpen(false)}>{t.nav.privacy}</Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 tech-grid-bg">{children}</main>

      <footer className="no-print border-t border-slate-200/80 bg-white/80 py-6 dark:border-zinc-800/80 dark:bg-zinc-950/90">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              <span>{t.brand.clientOnlyBadge}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {t.brand.name} · {t.brand.slogan}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-zinc-400">
            <Link to="/guide" className="hover:text-cyan-600 dark:hover:text-cyan-400">{t.nav.guide}</Link>
            <Link to="/about" className="hover:text-cyan-600 dark:hover:text-cyan-400">{t.nav.about}</Link>
            <Link to="/privacy" className="hover:text-cyan-600 dark:hover:text-cyan-400">{t.nav.privacy}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
