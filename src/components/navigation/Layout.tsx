import { useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ClipboardList, Keyboard, Menu, Monitor, Mouse, X } from 'lucide-react';
import { useLanguage } from '../../app/providers/AppProviders';
import { LanguageToggle, ThemeToggle } from '../common/Controls';
import { GearCheckLogo } from '../common/GearCheckLogo';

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
    <div className="min-h-screen flex flex-col gc-page">
      <header
        className="no-print sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          borderColor: 'var(--gc-border)',
          backgroundColor: 'color-mix(in srgb, var(--gc-bg) 88%, transparent)',
        }}
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <GearCheckLogo className="h-8 w-8 shrink-0 transition-transform duration-150 group-hover:scale-105" />
            <span className="text-sm font-bold tracking-tight">GearCheck</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                style={({ isActive }) =>
                  isActive
                    ? {
                        backgroundColor: 'var(--gc-accent-soft)',
                        color: 'var(--gc-accent)',
                      }
                    : { color: 'var(--gc-muted)' }
                }
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition hover:text-[var(--gc-text)]"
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
              className="inline-flex md:hidden items-center justify-center rounded-lg border p-1.5"
              style={{
                borderColor: 'var(--gc-border)',
                backgroundColor: 'var(--gc-surface)',
                color: 'var(--gc-text)',
              }}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            className="md:hidden border-t px-4 py-3"
            style={{ borderColor: 'var(--gc-border)', backgroundColor: 'var(--gc-bg)' }}
          >
            <div className="flex flex-col gap-1">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  style={({ isActive }) =>
                    isActive
                      ? { backgroundColor: 'var(--gc-accent-soft)', color: 'var(--gc-accent)' }
                      : { color: 'var(--gc-text)' }
                  }
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium"
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
              <div
                className="mt-2 flex gap-4 border-t pt-2.5 text-xs"
                style={{ borderColor: 'var(--gc-border)', color: 'var(--gc-muted)' }}
              >
                <Link to="/guide" onClick={() => setMobileOpen(false)}>{t.nav.guide}</Link>
                <Link to="/about" onClick={() => setMobileOpen(false)}>{t.nav.about}</Link>
                <Link to="/privacy" onClick={() => setMobileOpen(false)}>{t.nav.privacy}</Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 gc-grid-backdrop">{children}</main>

      <footer
        className="no-print border-t py-6"
        style={{
          borderColor: 'var(--gc-border)',
          backgroundColor: 'color-mix(in srgb, var(--gc-surface) 75%, var(--gc-bg))',
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <p className="text-xs" style={{ color: 'var(--gc-muted)' }}>
            © 2026 <strong className="font-semibold" style={{ color: 'var(--gc-text)' }}>GearCheck</strong> - Developed by{' '}
            <strong className="font-semibold" style={{ color: 'var(--gc-text)' }}>iloilee</strong>
          </p>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium" style={{ color: 'var(--gc-muted)' }}>
            <Link to="/guide" className="transition hover:text-[var(--gc-accent)]">{t.nav.guide}</Link>
            <Link to="/about" className="transition hover:text-[var(--gc-accent)]">{t.nav.about}</Link>
            <Link to="/privacy" className="transition hover:text-[var(--gc-accent)]">{t.nav.privacy}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
