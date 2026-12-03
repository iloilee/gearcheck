import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, ClipboardCheck, Keyboard, Monitor, Mouse, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../app/providers/AppProviders';
import { SeoHead } from '../components/common/SeoHead';

export function HomePage() {
  const { t, locale } = useLanguage();

  const modules = [
    {
      to: '/display',
      icon: Monitor,
      title: t.home.modules.displayTitle,
      desc: t.home.modules.displayDesc,
      badge: t.home.modules.displayCount,
      accent: 'from-cyan-500/20 to-sky-500/5 border-cyan-500/30',
      iconColor: 'text-cyan-600 dark:text-cyan-400',
    },
    {
      to: '/keyboard',
      icon: Keyboard,
      title: t.home.modules.keyboardTitle,
      desc: t.home.modules.keyboardDesc,
      badge: t.home.modules.keyboardCount,
      accent: 'from-indigo-500/20 to-violet-500/5 border-indigo-500/30',
      iconColor: 'text-indigo-600 dark:text-indigo-400',
    },
    {
      to: '/mouse',
      icon: Mouse,
      title: t.home.modules.mouseTitle,
      desc: t.home.modules.mouseDesc,
      badge: t.home.modules.mouseCount,
      accent: 'from-emerald-500/20 to-teal-500/5 border-emerald-500/30',
      iconColor: 'text-emerald-600 dark:text-emerald-400',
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
        title={locale === 'vi' ? 'Kiểm tra Màn hình, Bàn phím & Chuột Online' : 'Online PC Hardware Testing Toolkit'}
        description={t.home.heroDesc}
        path="/"
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <section className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-mono font-medium text-cyan-700 dark:text-cyan-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            {t.home.badge}
          </div>

          <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            {t.home.heroTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-600 dark:text-zinc-300 sm:text-lg">
            {t.home.heroDesc}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/full-test"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-500 dark:bg-cyan-500 dark:text-zinc-950 dark:hover:bg-cyan-400"
            >
              <ClipboardCheck className="h-4 w-4" />
              {t.home.ctaFullTest}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/guide"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-cyan-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-cyan-400"
            >
              <BookOpen className="h-4 w-4" />
              {t.home.ctaQuickStart}
            </Link>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold tracking-tight sm:text-xl">{t.home.modulesHeading}</h2>
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            {modules.map(({ to, icon: Icon, title, desc, badge, accent, iconColor }) => (
              <Link
                key={to}
                to={to}
                className={`group rounded-2xl border bg-gradient-to-br ${accent} bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-md dark:bg-zinc-900/80`}
              >
                <div className="flex items-center justify-between">
                  <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border border-current/20 bg-white/80 dark:bg-zinc-950/80 ${iconColor}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-mono text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                    {badge}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold group-hover:text-cyan-600 dark:group-hover:text-cyan-400">
                  {title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400">{desc}</p>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                  {t.common.startTest}
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold tracking-tight sm:text-xl">{t.home.pillarsHeading}</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <h3 className="text-sm font-bold">{pillar.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-zinc-400">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
