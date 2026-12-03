import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../../app/providers/AppProviders';

interface TestShellProps {
  hubPath: string;
  hubLabel: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function TestShell({ hubPath, hubLabel, title, description, actions, children }: TestShellProps) {
  const { t } = useLanguage();

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to={hubPath}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-cyan-600 dark:text-zinc-400 dark:hover:text-cyan-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.common.backToHub}: {hubLabel}
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">{description}</p>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>

      {children}
    </div>
  );
}
