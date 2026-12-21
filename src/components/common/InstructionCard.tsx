import { Info } from 'lucide-react';
import { useLanguage } from '../../app/providers/AppProviders';

interface InstructionCardProps {
  title?: string;
  steps: string[];
}

export function InstructionCard({ title, steps }: InstructionCardProps) {
  const { t } = useLanguage();

  return (
    <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-4">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--gc-accent-text)]">
        <Info className="h-4 w-4 shrink-0" />
        <span>{title ?? t.common.instructions}</span>
      </div>
      <ul className="space-y-1.5 text-sm text-[var(--gc-text)]">
        {steps.map((step, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className="mt-0.5 font-mono text-xs text-[var(--gc-muted)]">
              {String(idx + 1).padStart(2, '0')}.
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
