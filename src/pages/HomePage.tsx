import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Cpu,
  Keyboard,
  Monitor,
  Mouse,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../app/providers/AppProviders';
import { SeoHead } from '../components/common/SeoHead';
import { getScreenInfo } from '../modules/display/utils/displayMetrics';

export function HomePage() {
  const { t, locale } = useLanguage();
  const [screenInfo, setScreenInfo] = useState(() => getScreenInfo());

  useEffect(() => {
    const onResize = () => setScreenInfo(getScreenInfo());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const modules = [
    {
      to: '/display',
      icon: Monitor,
      title: t.home.modules.displayTitle,
      desc: t.home.modules.displayDesc,
      badge: t.home.modules.displayCount,
      quickLinks: [
        { to: '/display/pixel-test', label: 'Dead Pixel' },
        { to: '/display/backlight-bleed', label: 'Backlight Bleed' },
        { to: '/display/uniformity', label: 'Uniformity' },
        { to: '/display/refresh-rate', label: 'Refresh Rate' },
      ],
    },
    {
      to: '/keyboard',
      icon: Keyboard,
      title: t.home.modules.keyboardTitle,
      desc: t.home.modules.keyboardDesc,
      badge: t.home.modules.keyboardCount,
      quickLinks: [
        { to: '/keyboard/key-test', label: 'Key Matrix' },
        { to: '/keyboard/rollover', label: 'NKRO' },
        { to: '/keyboard/double-press', label: 'Double-Press' },
        { to: '/keyboard/layout', label: 'ANSI / ISO' },
      ],
    },
    {
      to: '/mouse',
      icon: Mouse,
      title: t.home.modules.mouseTitle,
      desc: t.home.modules.mouseDesc,
      badge: t.home.modules.mouseCount,
      quickLinks: [
        { to: '/mouse/button-test', label: '3 / 5+ Buttons' },
        { to: '/mouse/double-click', label: 'Double-Click' },
        { to: '/mouse/scroll-jump', label: 'Scroll Jump' },
        { to: '/mouse/polling-rate', label: 'Polling Rate' },
      ],
    },
  ];

  const pillars = [
    { title: t.home.pillars.zeroInstallTitle, desc: t.home.pillars.zeroInstallDesc },
    { title: t.home.pillars.privacyTitle, desc: t.home.pillars.privacyDesc },
    { title: t.home.pillars.honestTitle, desc: t.home.pillars.honestDesc },
  ];

  return (
    <>
      <SeoHead
        rawTitle
        title={
          locale === 'vi'
            ? 'Anubis GearCheck | Kiểm tra Màn hình, Bàn phím & Chuột Online'
            : 'Anubis GearCheck | Online PC Hardware Testing Toolkit'
        }
        description={t.home.heroDesc}
        path="/"
      />
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 sm:py-14">
        {/* Asymmetric Precision Instrument Hero */}
        <section
          className="grid gap-8 rounded-2xl border p-6 sm:p-10 lg:grid-cols-12 lg:items-center"
          style={{
            borderColor: 'var(--gc-border)',
            backgroundColor: 'var(--gc-surface)',
          }}
        >
          <div className="space-y-6 lg:col-span-7">
            <h1 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl lg:text-[2.85rem] lg:leading-[1.12]">
              {t.home.heroTitle}
            </h1>

            <p className="max-w-[62ch] text-base leading-relaxed sm:text-lg" style={{ color: 'var(--gc-muted)' }}>
              {t.home.heroDesc}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/full-test"
                className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold shadow-sm transition gc-accent-btn"
              >
                <ClipboardCheck className="h-4 w-4" />
                {t.home.ctaFullTest}
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/guide"
                className="inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition hover:border-[var(--gc-accent)]"
                style={{
                  borderColor: 'var(--gc-border)',
                  backgroundColor: 'var(--gc-surface-2)',
                  color: 'var(--gc-text)',
                }}
              >
                <BookOpen className="h-4 w-4" style={{ color: 'var(--gc-accent)' }} />
                {t.home.ctaQuickStart}
              </Link>
            </div>
          </div>

          {/* Right: Live Local Environment Telemetry Snapshot */}
          <div
            className="rounded-xl border p-5 lg:col-span-5"
            style={{
              borderColor: 'var(--gc-border)',
              backgroundColor: 'var(--gc-bg)',
            }}
          >
            <div
              className="flex items-center justify-between border-b pb-3 text-xs font-mono"
              style={{ borderColor: 'var(--gc-border)' }}
            >
              <span className="inline-flex items-center gap-2 font-semibold">
                <Cpu className="h-3.5 w-3.5" style={{ color: 'var(--gc-accent)' }} />
                {locale === 'vi' ? 'Thông số trình duyệt hiện tại' : 'Live Session Environment'}
              </span>
              <span
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                style={{ backgroundColor: 'var(--gc-accent-soft)', color: 'var(--gc-accent-text)' }}
              >
                <ShieldCheck className="h-3 w-3" />
                Local Only
              </span>
            </div>

            <dl className="mt-3 divide-y text-xs font-mono tabular-nums" style={{ borderColor: 'var(--gc-border)' }}>
              <div className="flex items-center justify-between py-2.5" style={{ borderColor: 'var(--gc-border)' }}>
                <dt style={{ color: 'var(--gc-muted)' }}>{locale === 'vi' ? 'Màn hình' : 'Screen'}</dt>
                <dd className="font-semibold">
                  {screenInfo.screenWidth} × {screenInfo.screenHeight} ({screenInfo.aspectRatio})
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5" style={{ borderColor: 'var(--gc-border)' }}>
                <dt style={{ color: 'var(--gc-muted)' }}>DPR / Color Depth</dt>
                <dd className="font-semibold">
                  {screenInfo.devicePixelRatio}x · {screenInfo.colorDepth}-bit
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5" style={{ borderColor: 'var(--gc-border)' }}>
                <dt style={{ color: 'var(--gc-muted)' }}>{locale === 'vi' ? 'Số bài test' : 'Diagnostics'}</dt>
                <dd className="font-semibold">31 {locale === 'vi' ? 'route chuyên sâu' : 'dedicated routes'}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5" style={{ borderColor: 'var(--gc-border)' }}>
                <dt style={{ color: 'var(--gc-muted)' }}>{locale === 'vi' ? 'Dữ liệu gửi đi' : 'Outbound Telemetry'}</dt>
                <dd className="font-semibold" style={{ color: 'var(--gc-accent-text)' }}>0 bytes</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Three Diagnostic Workspaces */}
        <section className="space-y-5">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{t.home.modulesHeading}</h2>
          <div className="grid gap-5 lg:grid-cols-3">
            {modules.map(({ to, icon: Icon, title, desc, badge, quickLinks }) => (
              <div
                key={to}
                className="gc-card-interactive group relative flex cursor-pointer flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border"
                      style={{
                        borderColor: 'color-mix(in srgb, var(--gc-accent) 35%, transparent)',
                        backgroundColor: 'var(--gc-accent-soft)',
                        color: 'var(--gc-accent)',
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span
                      className="rounded-md border px-2 py-0.5 font-mono text-[11px]"
                      style={{
                        borderColor: 'var(--gc-border)',
                        backgroundColor: 'var(--gc-surface-2)',
                        color: 'var(--gc-muted)',
                      }}
                    >
                      {badge}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-bold transition-colors group-hover:text-[var(--gc-accent)]">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--gc-muted)' }}>
                    {desc}
                  </p>

                  <div className="relative z-10 mt-4 flex flex-wrap gap-1.5">
                    {quickLinks.map((ql) => (
                      <Link
                        key={ql.to}
                        to={ql.to}
                        className="rounded-md border px-2 py-1 font-mono text-[11px] transition hover:border-[var(--gc-accent)] hover:text-[var(--gc-accent)]"
                        style={{
                          borderColor: 'var(--gc-border)',
                          backgroundColor: 'var(--gc-surface-2)',
                          color: 'var(--gc-muted)',
                        }}
                      >
                        {ql.label}
                      </Link>
                    ))}
                  </div>
                </div>

                <Link
                  to={to}
                  className="mt-5 inline-flex items-center gap-1.5 py-1 text-xs font-bold transition hover:underline after:absolute after:inset-0 after:rounded-2xl after:content-['']"
                  style={{ color: 'var(--gc-accent-text)' }}
                >
                  {t.common.startTest}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Engineering Pillars */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold tracking-tight sm:text-xl">{t.home.pillarsHeading}</h2>
          <div
            className="grid divide-y rounded-2xl border md:grid-cols-3 md:divide-x md:divide-y-0"
            style={{
              borderColor: 'var(--gc-border)',
              backgroundColor: 'var(--gc-surface)',
            }}
          >
            {pillars.map((pillar) => (
              <div key={pillar.title} className="p-5 sm:p-6" style={{ borderColor: 'var(--gc-border)' }}>
                <h3 className="text-sm font-bold">{pillar.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--gc-muted)' }}>
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
