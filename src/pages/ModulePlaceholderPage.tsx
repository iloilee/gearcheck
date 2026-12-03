import { Link } from 'react-router-dom';
import { SeoHead } from '../components/common/SeoHead';

export function ModulePlaceholderPage({ title, path }: { title: string; path: string }) {
  return (
    <>
      <SeoHead title={title} description={title} path={path} />
      <div className="mx-auto max-w-4xl px-4 py-14">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400">Route: {path}</p>
        <Link to="/" className="mt-4 inline-block text-sm text-cyan-600 dark:text-cyan-400">
          ← Home
        </Link>
      </div>
    </>
  );
}
