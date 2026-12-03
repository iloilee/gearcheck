import { Link } from 'react-router-dom';
import { useLanguage } from '../../app/providers/AppProviders';
import { DisclaimerBanner } from '../../components/common/DisclaimerBanner';
import { InstructionCard } from '../../components/common/InstructionCard';
import { SeoHead } from '../../components/common/SeoHead';
import { TestShell } from '../../components/common/TestShell';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { KeyboardWorkspace } from './components/KeyboardWorkspace';
import { getKeyboardTestBySlug, KEYBOARD_TEST_CATALOG, type KeyboardTestSlug } from './utils/keyboardMetrics';

export function KeyboardTestPage({ slug }: { slug: KeyboardTestSlug }) {
  const { locale, t } = useLanguage();
  const meta = getKeyboardTestBySlug(slug);

  if (!meta) return <NotFoundPage />;

  return (
    <>
      <SeoHead title={meta.title[locale]} description={meta.description[locale]} path={`/keyboard/${meta.slug}`} />
      <TestShell
        hubPath="/keyboard"
        hubLabel={t.nav.keyboard}
        title={meta.title[locale]}
        description={meta.description[locale]}
      >
        <InstructionCard steps={meta.instructions[locale]} />

        {meta.disclaimer && <DisclaimerBanner message={meta.disclaimer[locale]} />}

        <KeyboardWorkspace mode={slug} />

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            {locale === 'vi' ? 'Các bài kiểm tra bàn phím khác' : 'Other Keyboard Tests'}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {KEYBOARD_TEST_CATALOG.map((item) => (
              <Link
                key={item.slug}
                to={`/keyboard/${item.slug}`}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  item.slug === slug
                    ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                }`}
              >
                {item.title[locale]}
              </Link>
            ))}
          </div>
        </div>
      </TestShell>
    </>
  );
}
