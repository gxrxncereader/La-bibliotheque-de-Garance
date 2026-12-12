import {
  GoogleBooksItem,
  buildBookLookupKey,
  cleanBookTitleForSearch,
  extractAuthorLastName,
  extractBestGoogleDescription,
  saveOfficialSummaryCache,
} from './summaryLookup';

export {cleanBookTitleForSearch, extractAuthorLastName};

export const COVER_CACHE_KEY = 'bibliotheque_garance_cover_cache_v1';
export const COVER_CACHE_CLEARED_EVENT = 'bibliotheque:cover-cache-cleared';

const MAX_CONCURRENT_REQUESTS = 2;
const STAGGER_DELAY_MS = 300;
const RATE_LIMIT_BACKOFF_MS = 1500;

type CoverCacheMap = Record<string, string>;

let memoryCache: CoverCacheMap | null = null;
const inFlight = new Map<string, Promise<string | null>>();

let activeRequests = 0;
let lastDispatchTime = 0;
let backoffUntil = 0;
let queueTimer: ReturnType<typeof setTimeout> | null = null;
const waitQueue: Array<() => void> = [];

function pumpQueue(): void {
  if (activeRequests >= MAX_CONCURRENT_REQUESTS || waitQueue.length === 0) {
    return;
  }

  const now = Date.now();
  const nextAllowedTime = Math.max(lastDispatchTime + STAGGER_DELAY_MS, backoffUntil);

  if (now < nextAllowedTime) {
    if (!queueTimer) {
      queueTimer = setTimeout(() => {
        queueTimer = null;
        pumpQueue();
      }, nextAllowedTime - now);
    }
    return;
  }

  const next = waitQueue.shift();
  if (!next) return;
  activeRequests += 1;
  lastDispatchTime = Date.now();
  next();

  if (waitQueue.length > 0 && activeRequests < MAX_CONCURRENT_REQUESTS) {
    pumpQueue();
  }
}

function acquireSlot(): Promise<void> {
  return new Promise((resolve) => {
    waitQueue.push(resolve);
    pumpQueue();
  });
}

function releaseSlot(): void {
  activeRequests = Math.max(0, activeRequests - 1);
  pumpQueue();
}

function noteRateLimited(): void {
  backoffUntil = Math.max(backoffUntil, Date.now() + RATE_LIMIT_BACKOFF_MS);
}

function isValidCoverUrl(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    /^https?:\/\//i.test(value.trim())
  );
}

/**
 * Loads cached valid cover URLs from localStorage and immediately purges any
 * legacy empty, null, or invalid entries so failed lookups can be retried.
 */
function loadCache(): CoverCacheMap {
  if (memoryCache) return memoryCache;
  const cleaned: CoverCacheMap = {};
  let hadInvalidEntries = false;

  try {
    const raw = localStorage.getItem(COVER_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        for (const [key, entry] of Object.entries(parsed as Record<string, unknown>)) {
          if (isValidCoverUrl(entry)) {
            cleaned[key] = entry.trim();
          } else if (
            entry &&
            typeof entry === 'object' &&
            'url' in entry &&
            isValidCoverUrl((entry as {url?: unknown}).url)
          ) {
            cleaned[key] = String((entry as {url: string}).url).trim();
            hadInvalidEntries = true;
          } else {
            hadInvalidEntries = true;
          }
        }
      }
    }
  } catch {
    hadInvalidEntries = true;
  }

  memoryCache = cleaned;
  if (hadInvalidEntries) {
    persistCache(cleaned);
  }
  return memoryCache;
}

function persistCache(cache: CoverCacheMap): void {
  try {
    localStorage.setItem(COVER_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
  loadCache();
}

export function buildCoverCacheKey(titre: string, auteur: string): string {
  return buildBookLookupKey(titre, auteur);
}

export function getCachedCoverUrl(
  titre: string,
  auteur: string,
): {hit: boolean; url: string | null} {
  if (!titre.trim()) return {hit: false, url: null};
  const cache = loadCache();
  const key = buildCoverCacheKey(titre, auteur);
  const url = cache[key];
  if (isValidCoverUrl(url)) {
    return {hit: true, url};
  }
  return {hit: false, url: null};
}

export function saveCoverCacheEntry(
  titre: string,
  auteur: string,
  url: string | null,
): void {
  // Never cache failed or empty lookups
  if (!isValidCoverUrl(url)) return;
  const cache = loadCache();
  const key = buildCoverCacheKey(titre, auteur);
  cache[key] = url.trim();
  persistCache(cache);
}

export function removeCoverCacheEntry(titre: string, auteur: string): void {
  const cache = loadCache();
  const key = buildCoverCacheKey(titre, auteur);
  if (key in cache) {
    delete cache[key];
    persistCache(cache);
  }
}

/**
 * Clears ONLY the book cover cache in localStorage (without touching library drafts
 * or official summaries) and notifies mounted BookCover components to re-fetch cleanly.
 */
export function clearAllCoverCache(): void {
  memoryCache = {};
  inFlight.clear();
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(COVER_CACHE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(COVER_CACHE_CLEARED_EVENT));
  }
}

function upgradeGoogleBooksUrl(rawUrl: string): string {
  let upgraded = rawUrl
    .replace(/^http:\/\//i, 'https://')
    .replace(/&edge=curl/gi, '')
    .trim();

  if (/[?&]zoom=1\b/i.test(upgraded)) {
    upgraded = upgraded.replace(/([?&])zoom=1\b/i, '$1zoom=2');
  }
  return upgraded;
}

function extractBestGoogleCover(items: GoogleBooksItem[]): string | null {
  for (const item of items) {
    const links = item?.volumeInfo?.imageLinks;
    if (!links) continue;
    const candidate =
      links.extraLarge ||
      links.large ||
      links.medium ||
      links.thumbnail ||
      links.smallThumbnail;
    if (isValidCoverUrl(candidate)) {
      return upgradeGoogleBooksUrl(candidate);
    }
  }
  return null;
}

function cleanPublisherForSearch(editeur?: string): string {
  if (!editeur) return '';
  const cleaned = editeur
    .replace(/\b([eé]ditions?|ed\.?)\b/gi, '')
    .trim();
  if (!cleaned || /^non pr[eé]cis[eé]$/i.test(cleaned)) return '';
  return cleaned;
}

async function queryGoogleBooks(query: string): Promise<GoogleBooksItem[]> {
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(
    query,
  )}&maxResults=5`;
  const res = await fetch(url);
  if (res.status === 429) {
    noteRateLimited();
    return [];
  }
  if (!res.ok) return [];
  const json = await res.json();
  return Array.isArray(json?.items) ? (json.items as GoogleBooksItem[]) : [];
}

async function queryOpenLibrary(
  titreNettoye: string,
  nomAuteur: string,
): Promise<string | null> {
  const params = new URLSearchParams({
    title: titreNettoye,
    limit: '3',
  });
  if (nomAuteur) {
    params.set('author', nomAuteur);
  }
  const url = `https://openlibrary.org/search.json?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const json = await res.json();
  const docs = Array.isArray(json?.docs) ? json.docs : [];
  for (const doc of docs) {
    if (typeof doc?.cover_i === 'number' && doc.cover_i > 0) {
      return `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`;
    }
  }
  return null;
}

/**
 * 3-step cascading multi-source cover search (before falling back to bespoke binding):
 * 1. Google Books (cleaned title + author surname, maxResults=5, no langRestrict)
 * 2. Open Library Search (cleaned title + author surname, limit=3 -> cover_i)
 * 3. Google Books (cleaned title + publisher, maxResults=5) if author blocked match
 *
 * Strictly throttled via a global 2-concurrent / 300ms queue to avoid HTTP 429.
 * Only valid image URLs are cached in localStorage.
 */
export async function fetchAutoBookCover(
  titre: string,
  auteur: string,
  options?: {editeur?: string; force?: boolean},
): Promise<string | null> {
  const titreNettoye = cleanBookTitleForSearch(titre);
  const nomAuteur = extractAuthorLastName(auteur);
  const editeurNettoye = cleanPublisherForSearch(options?.editeur);
  if (!titreNettoye) return null;

  if (!options?.force) {
    const cached = getCachedCoverUrl(titre, auteur);
    if (cached.hit && cached.url) return cached.url;
  }

  const key = buildCoverCacheKey(titre, auteur);
  if (!options?.force && inFlight.has(key)) {
    return inFlight.get(key)!;
  }

  const task = (async () => {
    await acquireSlot();
    try {
      let found: string | null = null;
      const step1Query = nomAuteur
        ? `${titreNettoye} ${nomAuteur}`
        : titreNettoye;

      // Step 1: Google Books (title + author surname, maxResults=5, no langRestrict)
      try {
        const items = await queryGoogleBooks(step1Query);
        if (items.length > 0) {
          // Opportunistically cache any French official description returned
          const frenchItems = items.filter((it) => it?.volumeInfo?.language === 'fr');
          if (frenchItems.length > 0) {
            const officialDesc = extractBestGoogleDescription(
              frenchItems,
              titreNettoye,
              nomAuteur,
            );
            if (officialDesc) {
              saveOfficialSummaryCache(titre, auteur, officialDesc);
            }
          }
          found = extractBestGoogleCover(items);
        }
      } catch {
        // Proceed to Step 2
      }

      // Step 2: Open Library Search (title + author surname, limit=3)
      if (!found) {
        try {
          found = await queryOpenLibrary(titreNettoye, nomAuteur);
        } catch {
          // Proceed to Step 3
        }
      }

      // Step 3: Google Books (cleaned title + publisher, or cleaned title alone)
      if (!found) {
        const step3Query = editeurNettoye
          ? `${titreNettoye} ${editeurNettoye}`
          : titreNettoye;
        if (step3Query !== step1Query) {
          try {
            const fallbackItems = await queryGoogleBooks(step3Query);
            if (fallbackItems.length > 0) {
              found = extractBestGoogleCover(fallbackItems);
            }
          } catch {
            // Do not cache failure
          }
        }
      }

      if (isValidCoverUrl(found)) {
        saveCoverCacheEntry(titre, auteur, found);
        return found;
      }

      return null;
    } finally {
      releaseSlot();
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, task);
  return task;
}
