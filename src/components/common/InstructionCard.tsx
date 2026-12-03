import { Info } from 'lucide-react';
import { useLanguage } from '../../app/providers/AppProviders';

interface InstructionCardProps {
  title?: string;
  steps: string[];
}

export function InstructionCard({ title, steps }: InstructionCardProps) {
  const { t } = useLanguage();

  return (
    <div className="rounded-xl border border-slate-200 bg-white/90 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-cyan-700 dark:text-cyan-400">
        <Info className="h-4 w-4 shrink-0" />
        <span>{title ?? t.common.instructions}</span>
      </div>
      <ul className="space-y-1.5 text-sm text-slate-700 dark:text-zinc-300">
        {steps.map((step, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className="mt-0.5 font-mono text-xs text-slate-400 dark:text-zinc-500">
              {String(idx + 1).padStart(2, '0')}.
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
