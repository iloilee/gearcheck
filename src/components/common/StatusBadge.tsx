import { useLanguage } from '../../app/providers/AppProviders';
import type { MeasurementSource, TestStatus } from '../../types';

export function StatusBadge({ status }: { status: TestStatus }) {
  const { t } = useLanguage();

  const styles: Record<TestStatus, string> = {
    passed: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    warning: 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    not_tested: 'border-[var(--gc-border)] bg-[var(--gc-surface-2)] text-[var(--gc-muted)]',
    not_supported: 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  };

  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}>
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'passed'
            ? 'bg-emerald-500'
            : status === 'warning'
              ? 'bg-amber-500'
              : status === 'not_supported'
                ? 'bg-rose-500'
                : 'bg-[var(--gc-muted)]'
        }`}
      />
      {t.status[status]}
    </span>
  );
}

export function SourceBadge({ source }: { source: MeasurementSource }) {
  const { t } = useLanguage();
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded border px-2 py-0.5 text-[11px] font-medium ${
        source === 'automated'
          ? 'border-[color-mix(in_srgb,var(--gc-accent)_35%,transparent)] bg-[var(--gc-accent-soft)] text-[var(--gc-accent-text)]'
          : 'border-indigo-400/35 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
      }`}
    >
      {t.status[source]}
    </span>
  );
}
