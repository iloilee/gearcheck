import { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description: string;
  path?: string;
  rawTitle?: boolean;
}

export function SeoHead({ title, description, path = '/', rawTitle = false }: SeoHeadProps) {
  useEffect(() => {
    document.title = rawTitle ? title : `Anubis GearCheck | ${title}`;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `https://gear.anubis.id.vn${path}`);
  }, [title, description, path, rawTitle]);

  return null;
}
