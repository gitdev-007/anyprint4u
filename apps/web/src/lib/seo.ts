import { DEFAULT_SITE_URL } from './constants';

export interface SeoMetadata {
  title: string;
  description: string;
  canonicalUrl: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
}

export function buildCanonicalUrl(pathname: string, site?: URL): string {
  const base = site ? site.toString().replace(/\/$/, '') : DEFAULT_SITE_URL;
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${base}${normalizedPath}`;
}
