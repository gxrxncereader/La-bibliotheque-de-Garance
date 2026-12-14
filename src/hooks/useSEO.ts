import {useEffect} from 'react';

export const SITE_URL = 'https://gxrxncereader.github.io/PickMyNextRead/';
export const SITE_NAME = 'Pick My Next Read';

export interface SEOOptions {
  title: string;
  description: string;
  image?: string;
  path?: string;
  type?: 'website' | 'book' | 'article';
  robots?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[] | null;
}

export function buildAbsoluteSiteUrl(path = ''): string {
  const cleaned = path.trim().replace(/^\/+/, '');
  if (!cleaned) return SITE_URL;
  if (/^https?:\/\//i.test(cleaned)) return cleaned;
  return `${SITE_URL}${cleaned}`;
}

export function resolveAbsoluteImageUrl(image?: string): string | undefined {
  const trimmed = image?.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return buildAbsoluteSiteUrl(trimmed.replace(/^\.\//, ''));
}

export function truncateMetaDescription(text: string, maxLength = 155): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return '';
  if (normalized.length <= maxLength) return normalized;
  const sliced = normalized.slice(0, maxLength - 1).trimEnd();
  return `${sliced}…`;
}

function upsertMeta(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string,
): void {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(selector: string): void {
  const el = document.head.querySelector(selector);
  if (el) el.remove();
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function useSEO({
  title,
  description,
  image,
  path = '',
  type = 'website',
  robots,
  jsonLd,
}: SEOOptions): void {
  const jsonLdSerialized = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const canonicalUrl = buildAbsoluteSiteUrl(path);
    const resolvedImage = resolveAbsoluteImageUrl(image);

    document.title = title;

    upsertMeta('meta[name="description"]', 'name', 'description', description);
    upsertCanonical(canonicalUrl);

    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
    upsertMeta(
      'meta[property="og:description"]',
      'property',
      'og:description',
      description,
    );
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', type);
    upsertMeta('meta[property="og:locale"]', 'property', 'og:locale', 'fr_FR');
    upsertMeta(
      'meta[property="og:site_name"]',
      'property',
      'og:site_name',
      SITE_NAME,
    );

    upsertMeta(
      'meta[name="twitter:card"]',
      'name',
      'twitter:card',
      'summary_large_image',
    );
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    upsertMeta(
      'meta[name="twitter:description"]',
      'name',
      'twitter:description',
      description,
    );

    if (resolvedImage) {
      upsertMeta(
        'meta[property="og:image"]',
        'property',
        'og:image',
        resolvedImage,
      );
      upsertMeta(
        'meta[name="twitter:image"]',
        'name',
        'twitter:image',
        resolvedImage,
      );
    } else {
      removeMeta('meta[property="og:image"]');
      removeMeta('meta[name="twitter:image"]');
    }

    if (robots) {
      upsertMeta('meta[name="robots"]', 'name', 'robots', robots);
    } else {
      removeMeta('meta[name="robots"]');
    }
  }, [title, description, image, path, type, robots]);

  useEffect(() => {
    if (!jsonLdSerialized) return;

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-seo-jsonld', 'true');
    script.textContent = jsonLdSerialized;
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [jsonLdSerialized]);
}
