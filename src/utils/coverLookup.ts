import {normalizeText} from './libraryEngine';
import {
  GoogleBooksItem,
  buildBookLookupKey,
  cleanBookTitleForSearch,
  extractAuthorLastName,
} from './summaryLookup';

export {cleanBookTitleForSearch, extractAuthorLastName};

const LEGACY_COVER_CACHE_KEY = 'bibliotheque_garance_cover_cache_v1';
export const COVER_CACHE_KEY = 'bibliotheque_garance_cover_cache_v2';
export const COVER_CACHE_CLEARED_EVENT = 'bibliotheque:cover-cache-cleared';

const MAX_CONCURRENT_REQUESTS = 2;
const STAGGER_DELAY_MS = 300;
const RATE_LIMIT_BACKOFF_MS = 1500;

type CoverCacheMap = Record<string, string>;

let memoryCache: CoverCacheMap | null = null;
/** Canonical cover URL -> owning book cache key (prevents duplicates even across concurrent lookups). */
const reservedUrlOwners = new Map<string, string>();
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
 * Produces a canonical identifier for a cover image URL so that two slightly
 * different variants of the exact same cover (e.g. zoom=1 vs zoom=2 or http vs https
 * for the same Google Books volume ID, or the same Open Library cover_i) are
 * recognized as duplicates and never assigned to two different books.
 */
export function normalizeCoverUrlForDedup(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();

    // Google Books cover images share the same `id` parameter across zoom/edge variants
    if (host.includes('books.google.') && parsed.pathname.includes('/books/content')) {
      const volId = parsed.searchParams.get('id');
      if (volId) {
        return `googlebooks:${volId.toLowerCase()}`;
      }
    }

    // Open Library covers share the same numeric cover ID across -S/-M/-L sizes
    if (host.includes('covers.openlibrary.org')) {
      const match = parsed.pathname.match(/\/b\/id\/(\d+)(?:-[sml])?\.jpg/i);
      if (match) {
        return `openlibrary:${match[1]}`;
      }
    }

    return `${host}${parsed.pathname}${parsed.search}`.toLowerCase().replace(/\/+$/, '');
  } catch {
    return trimmed
      .replace(/^https?:\/\//i, '')
      .replace(/&edge=curl/gi, '')
      .replace(/([?&])zoom=\d+\b/gi, '')
      .toLowerCase()
      .replace(/\/+$/, '');
  }
}

function syncReservedOwnersFromCache(cache: CoverCacheMap): void {
  for (const [key, url] of Object.entries(cache)) {
    const canonical = normalizeCoverUrlForDedup(url);
    if (!reservedUrlOwners.has(canonical)) {
      reservedUrlOwners.set(canonical, key);
    }
  }
}

/**
 * Checks whether a cover image URL is already cached or reserved by a different book.
 */
export function isCoverUrlUsedByAnotherBook(
  url: string,
  currentBookKey: string,
): boolean {
  if (!isValidCoverUrl(url)) return false;
  const cache = loadCache();
  const canonical = normalizeCoverUrlForDedup(url);

  const reservedOwner = reservedUrlOwners.get(canonical);
  if (reservedOwner && reservedOwner !== currentBookKey) {
    return true;
  }

  for (const [existingKey, existingUrl] of Object.entries(cache)) {
    if (
      existingKey !== currentBookKey &&
      normalizeCoverUrlForDedup(existingUrl) === canonical
    ) {
      reservedUrlOwners.set(canonical, existingKey);
      return true;
    }
  }
  return false;
}

/**
 * Loads cached valid cover URLs from localStorage, drops any legacy v1 cache
 * containing duplicate or truncated-title matches, and strictly deduplicates URLs.
 */
function loadCache(): CoverCacheMap {
  if (memoryCache) return memoryCache;
  const cleaned: CoverCacheMap = {};
  const seenCanonicalUrls = new Set<string>();
  let hadInvalidOrDuplicateEntries = false;

  try {
    if (typeof localStorage !== 'undefined') {
      // Purge legacy v1 cache once so previously duplicated/wrong-tome covers are refreshed
      if (localStorage.getItem(LEGACY_COVER_CACHE_KEY) !== null) {
        localStorage.removeItem(LEGACY_COVER_CACHE_KEY);
      }

      const raw = localStorage.getItem(COVER_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          for (const [key, entry] of Object.entries(parsed as Record<string, unknown>)) {
            let candidateUrl: string | null = null;
            if (isValidCoverUrl(entry)) {
              candidateUrl = entry.trim();
            } else if (
              entry &&
              typeof entry === 'object' &&
              'url' in entry &&
              isValidCoverUrl((entry as {url?: unknown}).url)
            ) {
              candidateUrl = String((entry as {url: string}).url).trim();
              hadInvalidOrDuplicateEntries = true;
            } else {
              hadInvalidOrDuplicateEntries = true;
            }

            if (candidateUrl) {
              const canonical = normalizeCoverUrlForDedup(candidateUrl);
              if (seenCanonicalUrls.has(canonical)) {
                // Zero-duplicate guarantee: never keep the same cover URL for two books
                hadInvalidOrDuplicateEntries = true;
              } else {
                seenCanonicalUrls.add(canonical);
                cleaned[key] = candidateUrl;
              }
            }
          }
        }
      }
    }
  } catch {
    hadInvalidOrDuplicateEntries = true;
  }

  memoryCache = cleaned;
  syncReservedOwnersFromCache(cleaned);

  if (hadInvalidOrDuplicateEntries) {
    persistCache(cleaned);
  }
  return memoryCache;
}

function persistCache(cache: CoverCacheMap): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(COVER_CACHE_KEY, JSON.stringify(cache));
    }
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

/**
 * Caches a validated cover URL for a book, strictly refusing to save if the
 * exact same cover URL is already cached for another book in the catalog.
 */
export function saveCoverCacheEntry(
  titre: string,
  auteur: string,
  url: string | null,
): boolean {
  // Never cache failed or empty lookups
  if (!isValidCoverUrl(url)) return false;
  const cache = loadCache();
  const key = buildCoverCacheKey(titre, auteur);
  const trimmedUrl = url.trim();

  if (isCoverUrlUsedByAnotherBook(trimmedUrl, key)) {
    return false;
  }

  // Release any previous URL owned by this same book if it changed
  const previousUrl = cache[key];
  if (previousUrl && normalizeCoverUrlForDedup(previousUrl) !== normalizeCoverUrlForDedup(trimmedUrl)) {
    const prevCanonical = normalizeCoverUrlForDedup(previousUrl);
    if (reservedUrlOwners.get(prevCanonical) === key) {
      reservedUrlOwners.delete(prevCanonical);
    }
  }

  cache[key] = trimmedUrl;
  reservedUrlOwners.set(normalizeCoverUrlForDedup(trimmedUrl), key);
  persistCache(cache);
  return true;
}

export function removeCoverCacheEntry(titre: string, auteur: string): void {
  const cache = loadCache();
  const key = buildCoverCacheKey(titre, auteur);
  if (key in cache) {
    const existingUrl = cache[key];
    if (existingUrl) {
      const canonical = normalizeCoverUrlForDedup(existingUrl);
      if (reservedUrlOwners.get(canonical) === key) {
        reservedUrlOwners.delete(canonical);
      }
    }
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
  reservedUrlOwners.clear();
  inFlight.clear();
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(COVER_CACHE_KEY);
      localStorage.removeItem(LEGACY_COVER_CACHE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(COVER_CACHE_CLEARED_EVENT));
  }
}

/**
 * Keeps the FULL volume title intact (including "tome 2", "livre 3", "partie 2"
 * and subtitles after ":") so each volume of a saga resolves to its own cover.
 */
export function normalizeFullTitleForCoverSearch(titre: string): string {
  return titre
    .replace(/\s*\(exemple\)\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const ROMAN_NUMERALS: Record<string, string> = {
  i: '1',
  ii: '2',
  iii: '3',
  iv: '4',
  v: '5',
  vi: '6',
  vii: '7',
  viii: '8',
  ix: '9',
  x: '10',
  xi: '11',
  xii: '12',
};

const FRENCH_WORD_NUMERALS: Record<string, string> = {
  premier: '1',
  premiere: '1',
  un: '1',
  deux: '2',
  second: '2',
  seconde: '2',
  deuxieme: '2',
  trois: '3',
  troisieme: '3',
  quatre: '4',
  quatrieme: '4',
  cinq: '5',
  cinquieme: '5',
  six: '6',
  sept: '7',
  huit: '8',
  neuf: '9',
  dix: '10',
};

function normalizeNumericVolume(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase().replace(',', '.');
  if (cleaned in ROMAN_NUMERALS) return ROMAN_NUMERALS[cleaned];
  if (cleaned in FRENCH_WORD_NUMERALS) return FRENCH_WORD_NUMERALS[cleaned];
  if (/^\d+(?:\.\d+)?$/.test(cleaned)) {
    const num = Number(cleaned);
    if (!Number.isFinite(num) || num <= 0 || num > 50) return null;
    return String(num);
  }
  return null;
}

/**
 * Extracts the volume/tome number from a title or volume label (e.g. "tome 2" -> "2",
 * "livre 3" -> "3", "année 4" -> "4", "tome 3.5" -> "3.5", "Partie 2" -> "2", "T. II" -> "2").
 */
export function extractVolumeNumber(text?: string | null): string | null {
  if (!text) return null;
  const norm = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  // 1. Explicit volume markers: tome 2, livre 3, année 1, vol. 2, partie 2, book 2, t.2, #2
  const explicitMatch = norm.match(
    /(?:^|[\s,;:(\-–—])(?:tome|livre|annee|volume|vol\.?|partie|book|part|t\.?)\s*(?:n[°o]?\.?\s*)?(\d+(?:[.,]\d+)?|xii|xi|ix|x|viii|vii|vi|iv|v|iii|ii|i|premier|premiere|deuxieme|troisieme|quatrieme|cinquieme|second|seconde)\b/,
  );
  if (explicitMatch?.[1]) {
    return normalizeNumericVolume(explicitMatch[1]);
  }

  // 2. Hash marker like "#2" or "#3.5"
  const hashMatch = norm.match(/#\s*(\d+(?:[.,]\d+)?)\b/);
  if (hashMatch?.[1]) {
    return normalizeNumericVolume(hashMatch[1]);
  }

  // 3. Pure numeric value (e.g. infosComplementaires.tome = "2")
  const pureNumeric = norm.trim();
  if (/^\d+(?:[.,]\d+)?$/.test(pureNumeric)) {
    return normalizeNumericVolume(pureNumeric);
  }

  // 4. Trailing standalone small volume number (e.g. "Savage Lands 2" or "Hadès et Perséphone - 3")
  const trailingMatch = norm.match(/(?:^|[\s,\-–—:])(\d{1,2}(?:[.,]\d)?)\s*(?:$|:|–|—)/);
  if (trailingMatch?.[1]) {
    // Guard against French prepositions/articles preceding a number in regular titles (e.g. "les 7 miroirs")
    const before = norm.slice(0, trailingMatch.index ?? 0).trim();
    if (!/\b(les|des|aux|de|du|en|le|la|un|une)$/.test(before)) {
      return normalizeNumericVolume(trailingMatch[1]);
    }
  }

  return null;
}

const STOP_WORDS = new Set([
  'le',
  'la',
  'les',
  'l',
  'de',
  'du',
  'des',
  'd',
  'un',
  'une',
  'et',
  'en',
  'au',
  'aux',
  'a',
  'dans',
  'sur',
  'par',
  'pour',
  'avec',
  'sans',
  'sous',
  'vers',
  'tome',
  'livre',
  'volume',
  'vol',
  'annee',
  'partie',
  'book',
  'part',
  'the',
  'of',
  'and',
  'in',
  'an',
  'to',
  'for',
  'with',
]);

function extractSignificantWords(text: string): string[] {
  return normalizeText(text)
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));
}

function extractDistinctiveSubtitle(titreComplet: string): string {
  const match = titreComplet.match(/[:–—]\s*(.+)$/);
  if (!match?.[1]) return '';
  const sub = match[1].trim();
  // Ignore pure volume markers like "Partie 2" or "Tome 1" as subtitles
  if (/^(tome|livre|partie|volume|vol\.?|ann[eé]e)\s*\d+$/i.test(sub)) {
    return '';
  }
  return sub;
}

function extractBaseSeriesTitle(titreComplet: string): string {
  return titreComplet
    .split(/[:–—]/)[0]
    .replace(/,?\s*\b(tome|livre|ann[eé]e|vol\.?|volume|partie|t\.?)\s*[\divxlcdm.,]+.*$/gi, '')
    .replace(/,?\s*#\s*[\d.,]+.*$/gi, '')
    .replace(/[,;\-–—\s]+$/g, '')
    .trim();
}

function cleanPublisherForSearch(editeur?: string): string {
  if (!editeur) return '';
  const cleaned = editeur
    .replace(/\b([eé]ditions?|ed\.?)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || /^non pr[eé]cis[eé]$/i.test(cleaned)) return '';
  return cleaned;
}

function matchesPublisher(candidatePublisher: string | undefined, targetPublisher: string): boolean {
  if (!candidatePublisher || !targetPublisher) return false;
  const candNorm = normalizeText(candidatePublisher);
  const targetTokens = normalizeText(targetPublisher)
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
  if (targetTokens.length === 0) return false;
  return targetTokens.some((tok) => candNorm.includes(tok));
}

function matchesAuthor(
  candidateAuthors: string[] | undefined,
  nomAuteur: string,
  fullAuthor: string,
): 'match' | 'mismatch' | 'unknown' {
  if (!nomAuteur && !fullAuthor) return 'unknown';
  if (!candidateAuthors || candidateAuthors.length === 0) return 'unknown';
  const candText = normalizeText(candidateAuthors.join(' '));
  const normLast = normalizeText(nomAuteur);
  if (normLast && candText.includes(normLast)) {
    return 'match';
  }
  const authorWords = normalizeText(fullAuthor)
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  if (authorWords.some((w) => candText.includes(w))) {
    return 'match';
  }
  return 'mismatch';
}

function isBoxSetOrOmnibus(candidateFullTitle: string): boolean {
  const norm = normalizeText(candidateFullTitle);
  return (
    /\b(coffret|integrale|omnibus|box\s*set|bundle|collection\s*complete)\b/.test(norm) ||
    /\btomes?\s+\d+\s*(a|et|&|-)\s*\d+\b/.test(norm) ||
    /\blivres?\s+\d+\s*(a|et|&|-)\s*\d+\b/.test(norm)
  );
}

const DISALLOWED_FOREIGN_LANGUAGES = new Set([
  'de',
  'ger',
  'deu',
  'es',
  'spa',
  'it',
  'ita',
  'pt',
  'por',
  'pl',
  'pol',
  'ru',
  'rus',
  'ja',
  'jpn',
  'zh',
  'chi',
  'zho',
  'nl',
  'dut',
  'nld',
  'tr',
  'tur',
  'ar',
  'ara',
  'ko',
  'kor',
  'sv',
  'swe',
  'cs',
  'cze',
  'hu',
  'hun',
  'ro',
  'rum',
  'el',
  'gre',
]);

interface CandidateEvalContext {
  titreComplet: string;
  baseSeries: string;
  subtitle: string;
  expectedVol: string | null;
  nomAuteur: string;
  fullAuthor: string;
  editeurNettoye: string;
  requireFrench: boolean;
}

interface CandidateMeta {
  title: string;
  subtitle?: string;
  authors?: string[];
  publisher?: string;
  languages: string[];
  coverUrl: string;
}

/**
 * Scores a cover candidate against the requested full volume title, volume number,
 * author, French language priority, and French publisher.
 * Returns -1 when the candidate must be rejected (wrong volume, wrong author, omnibus, etc.).
 */
function scoreCoverCandidate(
  candidate: CandidateMeta,
  ctx: CandidateEvalContext,
): number {
  const candidateFullTitle = `${candidate.title} ${candidate.subtitle ?? ''}`.trim();
  if (!candidateFullTitle) return -1;

  // Reject multi-volume boxsets / intégrales for individual volume lookups
  if (isBoxSetOrOmnibus(candidateFullTitle) && !isBoxSetOrOmnibus(ctx.titreComplet)) {
    return -1;
  }

  // 1. Language check (strict priority to French editions)
  const langs = candidate.languages.map((l) => l.toLowerCase());
  const isFrench = langs.some((l) => l === 'fr' || l === 'fre' || l === 'fra' || l.startsWith('fr-'));
  const hasOnlyDisallowedForeign =
    langs.length > 0 && !isFrench && langs.every((l) => DISALLOWED_FOREIGN_LANGUAGES.has(l));

  if (hasOnlyDisallowedForeign) {
    return -1;
  }
  if (ctx.requireFrench && langs.length > 0 && !isFrench) {
    return -1;
  }

  // 2. Author check
  const authorStatus = matchesAuthor(candidate.authors, ctx.nomAuteur, ctx.fullAuthor);
  if (authorStatus === 'mismatch') {
    return -1;
  }

  const candNorm = normalizeText(candidateFullTitle);
  const fullTitleNorm = normalizeText(ctx.titreComplet);
  const baseWords = extractSignificantWords(ctx.baseSeries);
  const subtitleWords = extractSignificantWords(ctx.subtitle);
  const allTitleWords = extractSignificantWords(ctx.titreComplet);

  const subtitleNorm = normalizeText(ctx.subtitle);
  const subtitleMatchRatio =
    subtitleWords.length > 0
      ? subtitleWords.filter((w) => candNorm.includes(w)).length / subtitleWords.length
      : 0;
  const hasStrongSubtitleMatch =
    Boolean(subtitleNorm) &&
    (candNorm.includes(subtitleNorm) ||
      (subtitleWords.length >= 2 && subtitleMatchRatio >= 0.65) ||
      (subtitleWords.length === 1 && candNorm.split(/\s+/).includes(subtitleWords[0])));

  const baseMatchRatio =
    baseWords.length > 0
      ? baseWords.filter((w) => candNorm.includes(w)).length / baseWords.length
      : 0;

  const fullMatchRatio =
    allTitleWords.length > 0
      ? allTitleWords.filter((w) => candNorm.includes(w)).length / allTitleWords.length
      : 0;

  // 3. Strict volume/tome number check (NEVER assign Tome 1 to Tome 2 or vice versa)
  const candidateVol = extractVolumeNumber(candidateFullTitle);

  let volumeScore = 0;
  if (ctx.expectedVol !== null) {
    if (candidateVol !== null && candidateVol !== ctx.expectedVol) {
      // Explicit conflicting volume number -> hard reject!
      return -1;
    }

    if (candidateVol === ctx.expectedVol) {
      volumeScore += 40;
    } else {
      // candidateVol is null (no explicit volume number in API title)
      if (hasStrongSubtitleMatch) {
        // E.g. French edition titled simply "La Reine d'éternité" for "Le Royaume éternel, tome 2 : La Reine d'éternité"
        volumeScore += 28;
      } else if (ctx.expectedVol !== '1') {
        // For Tome 2+, refuse a generic unnumbered title that doesn't match the volume subtitle
        return -1;
      } else if (!ctx.subtitle) {
        // For Tome 1 without subtitle, an unnumbered first edition is acceptable (lower score than explicit Tome 1)
        volumeScore += 10;
      } else {
        // Tome 1 WITH a specific subtitle that doesn't match and no volume number -> too risky
        return -1;
      }
    }
  } else {
    // Requested book has no volume number (standalone or unnumbered first volume)
    if (candidateVol !== null && candidateVol !== '1') {
      return -1;
    }
    if (candidateVol === null) {
      volumeScore += 15;
    } else {
      volumeScore += 8;
    }
  }

  // 4. Title relevance check
  let titleScore = 0;
  if (candNorm === fullTitleNorm || candNorm.includes(fullTitleNorm)) {
    titleScore += 35;
  } else if (hasStrongSubtitleMatch) {
    titleScore += 25;
    if (baseMatchRatio >= 0.5) titleScore += 10;
  } else if (baseMatchRatio >= 0.6 || fullMatchRatio >= 0.55) {
    titleScore += Math.round(Math.max(baseMatchRatio, fullMatchRatio) * 25);
  } else {
    // Insufficient title similarity -> reject
    return -1;
  }

  // 5. Combine score with absolute French + publisher priority
  let score = volumeScore + titleScore;

  if (isFrench) {
    score += 45;
  }
  if (authorStatus === 'match') {
    score += 25;
  }
  if (matchesPublisher(candidate.publisher, ctx.editeurNettoye)) {
    score += 30;
  }

  return score;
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

function extractItemCoverUrl(item: GoogleBooksItem): string | null {
  const links = item?.volumeInfo?.imageLinks;
  if (!links) return null;
  const candidate =
    links.extraLarge ||
    links.large ||
    links.medium ||
    links.thumbnail ||
    links.smallThumbnail;
  return isValidCoverUrl(candidate) ? upgradeGoogleBooksUrl(candidate) : null;
}

function selectBestGoogleCover(
  items: GoogleBooksItem[],
  ctx: CandidateEvalContext,
  currentBookKey: string,
): string | null {
  const ranked: Array<{url: string; score: number; isFrench: boolean}> = [];

  for (const item of items) {
    const info = item?.volumeInfo;
    if (!info?.title) continue;
    const coverUrl = extractItemCoverUrl(item);
    if (!coverUrl) continue;

    // Never reuse a cover image URL already assigned to another book
    if (isCoverUrlUsedByAnotherBook(coverUrl, currentBookKey)) {
      continue;
    }

    const langs = info.language ? [info.language] : [];
    const score = scoreCoverCandidate(
      {
        title: info.title,
        subtitle: info.subtitle,
        authors: info.authors,
        publisher: info.publisher,
        languages: langs,
        coverUrl,
      },
      ctx,
    );

    if (score >= 0) {
      ranked.push({
        url: coverUrl,
        score,
        isFrench: info.language?.toLowerCase() === 'fr',
      });
    }
  }

  if (ranked.length === 0) return null;

  // Strictly prioritize French records before falling back to any non-French match
  ranked.sort((a, b) => {
    if (a.isFrench !== b.isFrench) return a.isFrench ? -1 : 1;
    return b.score - a.score;
  });

  return ranked[0].url;
}

async function fetchGoogleBooksUrl(url: string): Promise<GoogleBooksItem[]> {
  const res = await fetch(url);
  if (res.status === 429) {
    noteRateLimited();
    return [];
  }
  if (!res.ok) return [];
  const json = await res.json();
  return Array.isArray(json?.items) ? (json.items as GoogleBooksItem[]) : [];
}

interface OpenLibraryDoc {
  title?: string;
  subtitle?: string;
  author_name?: string[];
  publisher?: string[];
  language?: string[];
  cover_i?: number;
}

async function queryOpenLibrary(
  ctx: CandidateEvalContext,
  currentBookKey: string,
): Promise<string | null> {
  const params = new URLSearchParams({
    title: ctx.titreComplet,
    limit: '5',
    fields: 'title,subtitle,author_name,publisher,language,cover_i',
  });
  if (ctx.nomAuteur) {
    params.set('author', ctx.nomAuteur);
  }
  const url = `https://openlibrary.org/search.json?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const json = await res.json();
  const docs: OpenLibraryDoc[] = Array.isArray(json?.docs) ? json.docs : [];

  const ranked: Array<{url: string; score: number; isFrench: boolean}> = [];

  for (const doc of docs) {
    if (typeof doc?.cover_i !== 'number' || doc.cover_i <= 0 || !doc.title) {
      continue;
    }
    const coverUrl = `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`;
    if (isCoverUrlUsedByAnotherBook(coverUrl, currentBookKey)) {
      continue;
    }

    const langs = Array.isArray(doc.language) ? doc.language : [];
    const publisherStr = Array.isArray(doc.publisher) ? doc.publisher.join(' ') : undefined;
    const score = scoreCoverCandidate(
      {
        title: doc.title,
        subtitle: doc.subtitle,
        authors: doc.author_name,
        publisher: publisherStr,
        languages: langs,
        coverUrl,
      },
      {...ctx, requireFrench: false},
    );

    if (score >= 0) {
      const isFrench = langs.some(
        (l) => l.toLowerCase() === 'fre' || l.toLowerCase() === 'fr' || l.toLowerCase() === 'fra',
      );
      ranked.push({url: coverUrl, score, isFrench});
    }
  }

  if (ranked.length === 0) return null;

  ranked.sort((a, b) => {
    if (a.isFrench !== b.isFrench) return a.isFrench ? -1 : 1;
    return b.score - a.score;
  });

  return ranked[0].url;
}

/**
 * 3-step cascading cover lookup preserving the FULL volume title and prioritizing
 * French editions with strict volume matching & zero duplicate URLs:
 *
 * 1. Google Books FR exact:
 *    intitle:{titreComplet}+inauthor:{nomAuteur}&langRestrict=fr&maxResults=5
 *    (verifies matching volume number and ideally French publisher)
 * 2. Google Books with French publisher:
 *    q={titreComplet + ' ' + nomAuteur + ' ' + editeur}&maxResults=5
 *    (prioritizing `language === 'fr'`, matching volume number and publisher)
 * 3. Open Library with full volume title (strictly volume-checked & deduplicated),
 *    or returns null to render the bespoke engraved binding rather than a wrong volume's cover.
 */
export async function fetchAutoBookCover(
  titre: string,
  auteur: string,
  options?: {editeur?: string; tome?: string; force?: boolean},
): Promise<string | null> {
  const titreComplet = normalizeFullTitleForCoverSearch(titre);
  const nomAuteur = extractAuthorLastName(auteur);
  const editeurBrut = (options?.editeur ?? '').trim();
  const editeurNettoye = cleanPublisherForSearch(editeurBrut);

  if (!titreComplet) return null;

  const key = buildCoverCacheKey(titreComplet, auteur);

  if (!options?.force) {
    const cached = getCachedCoverUrl(titreComplet, auteur);
    if (cached.hit && cached.url) return cached.url;
  }

  if (!options?.force && inFlight.has(key)) {
    return inFlight.get(key)!;
  }

  const evalCtx: CandidateEvalContext = {
    titreComplet,
    baseSeries: extractBaseSeriesTitle(titreComplet),
    subtitle: extractDistinctiveSubtitle(titreComplet),
    expectedVol:
      extractVolumeNumber(titreComplet) ?? extractVolumeNumber(options?.tome),
    nomAuteur,
    fullAuthor: auteur,
    editeurNettoye,
    requireFrench: true,
  };

  const task = (async () => {
    await acquireSlot();
    try {
      let found: string | null = null;

      // Tentative 1: Google Books FR exact (intitle + inauthor + langRestrict=fr)
      try {
        const qExact = nomAuteur
          ? `intitle:${encodeURIComponent(titreComplet)}+inauthor:${encodeURIComponent(nomAuteur)}`
          : `intitle:${encodeURIComponent(titreComplet)}`;
        const url1 = `https://www.googleapis.com/books/v1/volumes?q=${qExact}&langRestrict=fr&maxResults=5`;
        const items1 = await fetchGoogleBooksUrl(url1);
        if (items1.length > 0) {
          found = selectBestGoogleCover(items1, evalCtx, key);
        }
      } catch {
        // Proceed to Tentative 2
      }

      // Tentative 2: Google Books avec éditeur français (privilégiant les fiches FR)
      if (!found) {
        try {
          const query2 = [titreComplet, nomAuteur, editeurNettoye || editeurBrut]
            .filter(Boolean)
            .join(' ');
          const url2 = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(
            query2,
          )}&maxResults=5`;
          const items2 = await fetchGoogleBooksUrl(url2);
          if (items2.length > 0) {
            // Prefer French items first, then allow non-foreign verified match if no FR cover exists
            found = selectBestGoogleCover(
              items2,
              {...evalCtx, requireFrench: false},
              key,
            );
          }
        } catch {
          // Proceed to Tentative 3
        }
      }

      // Tentative 3: Open Library avec titre complet du tome (sinon fallback reliure personnalisée)
      if (!found) {
        try {
          found = await queryOpenLibrary(evalCtx, key);
        } catch {
          // Fall back cleanly to bespoke binding
        }
      }

      if (isValidCoverUrl(found)) {
        const saved = saveCoverCacheEntry(titreComplet, auteur, found);
        // If another concurrent request claimed this exact URL first, do not return a duplicate
        if (saved) {
          return found;
        }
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
