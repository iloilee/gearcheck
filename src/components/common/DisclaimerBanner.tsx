import { AlertTriangle } from 'lucide-react';
import { useLanguage } from '../../app/providers/AppProviders';

interface DisclaimerBannerProps {
  title?: string;
  message: string;
  variant?: 'info' | 'warning';
}

export function DisclaimerBanner({ title, message, variant = 'warning' }: DisclaimerBannerProps) {
  const { t } = useLanguage();
  const isWarn = variant === 'warning';

  return (
    <div
      className={`rounded-xl border p-3.5 text-sm ${
        isWarn
          ? 'border-amber-500/30 bg-amber-50 text-amber-900 dark:bg-amber-500/10 dark:text-amber-200'
          : 'border-[color-mix(in_srgb,var(--gc-accent)_35%,transparent)] bg-[var(--gc-accent-soft)] text-[var(--gc-text)]'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle
          className={`mt-0.5 h-4 w-4 shrink-0 ${
            isWarn ? 'text-amber-600 dark:text-amber-400' : 'text-[var(--gc-accent-text)]'
          }`}
        />
        <div>
          <p className="font-semibold">{title ?? t.common.technicalNote}</p>
          <p className="mt-0.5 opacity-90">{message}</p>
        </div>
      </div>
    </div>
  );
}
