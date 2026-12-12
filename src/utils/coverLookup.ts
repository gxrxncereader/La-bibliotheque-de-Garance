import {normalizeText} from './libraryEngine';

const COVER_CACHE_KEY = 'bibliotheque_garance_cover_cache_v1';
const MISS_TTL_MS = 7 * 24 * 60 * 60 * 1000; // Retry misses after 7 days
const MAX_CONCURRENT_REQUESTS = 4;

interface CoverCacheEntry {
  url: string | null;
  ts: number;
}

type CoverCacheMap = Record<string, CoverCacheEntry>;

let memoryCache: CoverCacheMap | null = null;
const inFlight = new Map<string, Promise<string | null>>();

let activeRequests = 0;
const waitQueue: Array<() => void> = [];

function acquireSlot(): Promise<void> {
  if (activeRequests < MAX_CONCURRENT_REQUESTS) {
    activeRequests += 1;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    waitQueue.push(() => {
      activeRequests += 1;
      resolve();
    });
  });
}

function releaseSlot(): void {
  activeRequests = Math.max(0, activeRequests - 1);
  const next = waitQueue.shift();
  if (next) next();
}

function loadCache(): CoverCacheMap {
  if (memoryCache) return memoryCache;
  try {
    const raw = localStorage.getItem(COVER_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        memoryCache = parsed as CoverCacheMap;
        return memoryCache;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  memoryCache = {};
  return memoryCache;
}

function persistCache(cache: CoverCacheMap): void {
  try {
    localStorage.setItem(COVER_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

export function buildCoverCacheKey(titre: string, auteur: string): string {
  return `${normalizeText(titre)}::${normalizeText(auteur)}`;
}

export function getCachedCoverUrl(
  titre: string,
  auteur: string,
): {hit: boolean; url: string | null} {
  if (!titre.trim()) return {hit: true, url: null};
  const cache = loadCache();
  const key = buildCoverCacheKey(titre, auteur);
  const entry = cache[key];
  if (!entry) return {hit: false, url: null};
  if (entry.url === null && Date.now() - entry.ts > MISS_TTL_MS) {
    return {hit: false, url: null};
  }
  return {hit: true, url: entry.url};
}

export function saveCoverCacheEntry(
  titre: string,
  auteur: string,
  url: string | null,
): void {
  const cache = loadCache();
  const key = buildCoverCacheKey(titre, auteur);
  cache[key] = {url, ts: Date.now()};
  persistCache(cache);
}

function upgradeGoogleBooksUrl(rawUrl: string): string {
  return rawUrl
    .replace(/^http:\/\//i, 'https://')
    .replace(/&edge=curl/gi, '')
    .trim();
}

function extractBestGoogleCover(
  items: Array<{volumeInfo?: {imageLinks?: Record<string, string>}}>,
): string | null {
  for (const item of items) {
    const links = item?.volumeInfo?.imageLinks;
    if (!links) continue;
    const candidate =
      links.extraLarge ||
      links.large ||
      links.medium ||
      links.thumbnail ||
      links.smallThumbnail;
    if (candidate) {
      return upgradeGoogleBooksUrl(candidate);
    }
  }
  return null;
}

async function queryGoogleBooks(query: string): Promise<string | null> {
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(
    query,
  )}&maxResults=3`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const json = await res.json();
  if (!Array.isArray(json?.items) || json.items.length === 0) return null;
  return extractBestGoogleCover(json.items);
}

async function queryOpenLibrary(titre: string, auteur: string): Promise<string | null> {
  const params = new URLSearchParams({
    title: titre,
    limit: '3',
    fields: 'cover_i',
  });
  if (auteur.trim()) {
    params.set('author', auteur.trim());
  }
  const url = `https://openlibrary.org/search.json?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const json = await res.json();
  if (!Array.isArray(json?.docs)) return null;
  for (const doc of json.docs) {
    if (typeof doc?.cover_i === 'number' && doc.cover_i > 0) {
      return `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg?default=false`;
    }
  }
  return null;
}

function cleanQueryTitle(titre: string): string {
  return titre
    .replace(/,\s*(livre|tome)\s*\d+.*$/i, '')
    .replace(/\s*\(exemple\)\s*/gi, '')
    .trim();
}

function cleanQueryAuthor(auteur: string): string {
  return auteur
    .replace(/\s*\(exemple\)\s*/gi, '')
    .split(/\s+et\s+/i)[0]
    .trim();
}

/**
 * Automatically searches Google Books (then Open Library as fallback) for a real
 * book cover URL, upgrades it to HTTPS, and caches the result in localStorage.
 */
export async function fetchAutoBookCover(
  titre: string,
  auteur: string,
  options?: {force?: boolean},
): Promise<string | null> {
  const cleanTitle = cleanQueryTitle(titre);
  const cleanAuthor = cleanQueryAuthor(auteur);
  if (!cleanTitle) return null;

  if (!options?.force) {
    const cached = getCachedCoverUrl(titre, auteur);
    if (cached.hit) return cached.url;
  }

  const key = buildCoverCacheKey(titre, auteur);
  if (!options?.force && inFlight.has(key)) {
    return inFlight.get(key)!;
  }

  const task = (async () => {
    await acquireSlot();
    try {
      let found: string | null = null;

      try {
        const strictQuery = cleanAuthor
          ? `intitle:${cleanTitle}+inauthor:${cleanAuthor}`
          : `intitle:${cleanTitle}`;
        found = await queryGoogleBooks(strictQuery);

        if (!found && cleanAuthor) {
          found = await queryGoogleBooks(`${cleanTitle} ${cleanAuthor}`);
        }
      } catch {
        // Continue to Open Library fallback
      }

      if (!found) {
        try {
          found = await queryOpenLibrary(cleanTitle, cleanAuthor);
        } catch {
          // Ignore network errors and fall back to custom engraved binding
        }
      }

      saveCoverCacheEntry(titre, auteur, found);
      return found;
    } finally {
      releaseSlot();
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, task);
  return task;
}
