import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUp, ClipboardList, Keyboard, Menu, Monitor, Mouse, X } from 'lucide-react';
import { useLanguage } from '../../app/providers/AppProviders';
import { LanguageToggle, ThemeToggle } from '../common/Controls';
import { GearCheckLogo } from '../common/GearCheckLogo';

const READ_ROUTES = new Set(['/guide', '/about', '/privacy']);

export function Layout({ children }: { children: ReactNode }) {
  const { locale, t } = useLanguage();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const isReadRoute = READ_ROUTES.has(pathname);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 320);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const navItems = [
    { to: '/display', label: t.nav.display, icon: Monitor },
    { to: '/keyboard', label: t.nav.keyboard, icon: Keyboard },
    { to: '/mouse', label: t.nav.mouse, icon: Mouse },
    { to: '/full-test', label: t.nav.fullTest, icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen flex flex-col gc-page">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:px-3.5 focus:py-2 focus:text-xs focus:font-semibold gc-accent-btn"
      >
        {locale === 'vi' ? 'Bỏ qua đến nội dung chính' : 'Skip to main content'}
      </a>

      <header
        className="no-print sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          borderColor: 'var(--gc-border)',
          backgroundColor: 'color-mix(in srgb, var(--gc-bg) 88%, transparent)',
        }}
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 group py-1">
            <GearCheckLogo className="h-8 w-8 shrink-0 transition-transform duration-150 group-hover:scale-105" />
            <span className="whitespace-nowrap text-sm font-bold tracking-tight">Anubis GearCheck</span>
          </Link>

          <nav
            className="hidden md:flex items-center gap-1"
            aria-label={locale === 'vi' ? 'Điều hướng chính' : 'Main navigation'}
          >
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                style={({ isActive }) =>
                  isActive
                    ? {
                        backgroundColor: 'var(--gc-accent-soft)',
                        color: 'var(--gc-accent-text)',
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
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label={locale === 'vi' ? 'Mở hoặc đóng menu' : 'Toggle menu'}
              className="inline-flex md:hidden min-h-10 min-w-10 items-center justify-center rounded-lg border p-2"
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
            id="mobile-nav"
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
                      ? { backgroundColor: 'var(--gc-accent-soft)', color: 'var(--gc-accent-text)' }
                      : { color: 'var(--gc-text)' }
                  }
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium"
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
              <div
                className="mt-2 flex gap-4 border-t pt-2.5 text-xs"
                style={{ borderColor: 'var(--gc-border)', color: 'var(--gc-muted)' }}
              >
                <Link to="/guide" className="py-1.5" onClick={() => setMobileOpen(false)}>{t.nav.guide}</Link>
                <Link to="/about" className="py-1.5" onClick={() => setMobileOpen(false)}>{t.nav.about}</Link>
                <Link to="/privacy" className="py-1.5" onClick={() => setMobileOpen(false)}>{t.nav.privacy}</Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main id="main-content" className={`flex-1 ${isReadRoute ? '' : 'gc-grid-backdrop'}`}>
        {children}
      </main>

      <footer
        className="no-print border-t py-6"
        style={{
          borderColor: 'var(--gc-border)',
          backgroundColor: 'color-mix(in srgb, var(--gc-surface) 75%, var(--gc-bg))',
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <p className="text-xs" style={{ color: 'var(--gc-muted)' }}>
            © 2026 <strong className="font-semibold" style={{ color: 'var(--gc-text)' }}>Anubis GearCheck</strong> - Developed by{' '}
            <strong className="font-semibold" style={{ color: 'var(--gc-text)' }}>iloilee</strong>
          </p>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium" style={{ color: 'var(--gc-muted)' }}>
            <Link to="/guide" className="py-1.5 transition hover:text-[var(--gc-accent-text)]">{t.nav.guide}</Link>
            <Link to="/about" className="py-1.5 transition hover:text-[var(--gc-accent-text)]">{t.nav.about}</Link>
            <Link to="/privacy" className="py-1.5 transition hover:text-[var(--gc-accent-text)]">{t.nav.privacy}</Link>
          </div>
        </div>
      </footer>

      <button
        type="button"
        onClick={scrollToTop}
        aria-label={t.common.backToTop}
        title={t.common.backToTop}
        data-testid="back-to-top"
        className={`no-print fixed bottom-5 right-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border shadow-lg transition-all duration-200 ${
          showBackToTop
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-3 opacity-0'
        }`}
        style={{
          borderColor: 'var(--gc-border)',
          backgroundColor: 'var(--gc-surface)',
          color: 'var(--gc-accent-text)',
        }}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </div>
  );
}
