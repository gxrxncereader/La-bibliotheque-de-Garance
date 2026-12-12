import {normalizeText} from './libraryEngine';

const COVER_CACHE_KEY = 'bibliotheque_garance_cover_cache_v1';
const MAX_CONCURRENT_REQUESTS = 3;
const STAGGER_DELAY_MS = 250;

type CoverCacheMap = Record<string, string>;

let memoryCache: CoverCacheMap | null = null;
const inFlight = new Map<string, Promise<string | null>>();

let activeRequests = 0;
let lastDispatchTime = 0;
let queueTimer: ReturnType<typeof setTimeout> | null = null;
const waitQueue: Array<() => void> = [];

function pumpQueue(): void {
  if (activeRequests >= MAX_CONCURRENT_REQUESTS || waitQueue.length === 0) {
    return;
  }

  const now = Date.now();
  const elapsed = now - lastDispatchTime;

  if (elapsed < STAGGER_DELAY_MS) {
    if (!queueTimer) {
      queueTimer = setTimeout(() => {
        queueTimer = null;
        pumpQueue();
      }, STAGGER_DELAY_MS - elapsed);
    }
    return;
  }

  const next = waitQueue.shift();
  if (!next) return;
  activeRequests += 1;
  lastDispatchTime = Date.now();
  next();

  // Schedule next slot if more requests are queued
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
            // Migrate valid URLs from previous {url, ts} format
            cleaned[key] = String((entry as {url: string}).url).trim();
            hadInvalidEntries = true;
          } else {
            // Discard null, empty string, or malformed entries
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

// Purge empty/stale entries immediately upon module load in browser environments
if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
  loadCache();
}

export function buildCoverCacheKey(titre: string, auteur: string): string {
  return `${normalizeText(titre)}::${normalizeText(auteur)}`;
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
  // Never cache failures or empty strings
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
 * Cleans book titles before querying APIs:
 * - removes anything following a colon (":")
 * - removes volume/book/year markers (e.g. ", tome 1", ", livre 2", "année 1")
 */
export function cleanBookTitleForSearch(titre: string): string {
  return titre
    .replace(/\s*\(exemple\)\s*/gi, '')
    .split(':')[0]
    .replace(/,?\s*\b(tome|livre|ann[eé]e|vol\.?|volume)\s*\d+.*$/gi, '')
    .replace(/[,;\-–—\s]+$/g, '')
    .trim();
}

const SURNAME_PARTICLES = new Set([
  'st',
  'st.',
  'saint',
  'sainte',
  'de',
  'du',
  'des',
  'da',
  'del',
  'la',
  'le',
  'van',
  'von',
  'mc',
  'mac',
]);

/**
 * Extracts only the primary author's surname to broaden API recall.
 */
export function extractAuthorLastName(auteur: string): string {
  const cleaned = auteur
    .replace(/\s*\(exemple\)\s*/gi, '')
    .split(/\s+et\s+|&|,/i)[0]
    .trim();
  if (!cleaned) return '';

  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return parts[0] ?? '';

  const last = parts[parts.length - 1];
  const prev = parts[parts.length - 2];
  if (prev && SURNAME_PARTICLES.has(prev.toLowerCase())) {
    return `${prev} ${last}`;
  }
  return last;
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
    if (isValidCoverUrl(candidate)) {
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

async function queryOpenLibrary(
  titreNettoye: string,
  nomAuteur: string,
): Promise<string | null> {
  const url = `https://openlibrary.org/search.json?title=${encodeURIComponent(
    titreNettoye,
  )}&author=${encodeURIComponent(nomAuteur)}&limit=1`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const json = await res.json();
  const doc = Array.isArray(json?.docs) ? json.docs[0] : null;
  if (typeof doc?.cover_i === 'number' && doc.cover_i > 0) {
    return `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`;
  }
  return null;
}

/**
 * Cascading cover search:
 * 1. Flexible Google Books query (cleaned title + author surname, no strict intitle/inauthor)
 * 2. Immediate Open Library fallback if Google Books returns no cover image
 * Rate-limited to max 3 concurrent requests spaced by 250ms; only valid URLs are cached.
 */
export async function fetchAutoBookCover(
  titre: string,
  auteur: string,
  options?: {force?: boolean},
): Promise<string | null> {
  const titreNettoye = cleanBookTitleForSearch(titre);
  const nomAuteur = extractAuthorLastName(auteur);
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
      const flexibleQuery = nomAuteur
        ? `${titreNettoye} ${nomAuteur}`
        : titreNettoye;

      try {
        found = await queryGoogleBooks(flexibleQuery);
      } catch {
        // Proceed immediately to Open Library fallback
      }

      if (!found) {
        try {
          found = await queryOpenLibrary(titreNettoye, nomAuteur);
        } catch {
          // Network failure: do not cache failure so it can retry later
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
