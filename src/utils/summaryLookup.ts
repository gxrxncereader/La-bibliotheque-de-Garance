import {normalizeText} from './libraryEngine';

const SUMMARY_CACHE_KEY = 'bibliotheque_garance_summary_cache_v1';
const MIN_VALID_SUMMARY_LENGTH = 40;

type SummaryCacheMap = Record<string, string>;

let memoryCache: SummaryCacheMap | null = null;
const inFlight = new Map<string, Promise<string | null>>();

export interface GoogleBooksItem {
  id?: string;
  volumeInfo?: {
    title?: string;
    subtitle?: string;
    authors?: string[];
    publisher?: string;
    description?: string;
    language?: string;
    imageLinks?: Record<string, string>;
  };
}

export function buildBookLookupKey(titre: string, auteur: string): string {
  return `${normalizeText(titre)}::${normalizeText(auteur)}`;
}

/**
 * Cleans book titles before querying APIs:
 * - removes anything following a colon (":"), en-dash ("–"), or em-dash ("—")
 * - removes volume/book/year markers (e.g. ", tome 1", ", livre 2", "année 1")
 */
export function cleanBookTitleForSearch(titre: string): string {
  return titre
    .replace(/\s*\(exemple\)\s*/gi, '')
    .split(/[:–—]/)[0]
    .replace(/,?\s*\b(tome|livre|ann[eé]e|vol\.?|volume|t\.?)\s*\d+.*$/gi, '')
    .replace(/,?\s*#\s*\d+.*$/gi, '')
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

function isValidSummary(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length >= MIN_VALID_SUMMARY_LENGTH
  );
}

const NAMED_HTML_ENTITIES: Record<string, string> = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  laquo: '«',
  raquo: '»',
  rsquo: '’',
  lsquo: '’',
  ldquo: '« ',
  rdquo: ' »',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  eacute: 'é',
  egrave: 'è',
  ecirc: 'ê',
  euml: 'ë',
  agrave: 'à',
  acirc: 'â',
  auml: 'ä',
  ccedil: 'ç',
  icirc: 'î',
  iuml: 'ï',
  ocirc: 'ô',
  ouml: 'ö',
  oelig: 'œ',
  ugrave: 'ù',
  ucirc: 'û',
  uuml: 'ü',
  Eacute: 'É',
  Egrave: 'È',
  Ecirc: 'Ê',
  Agrave: 'À',
  Acirc: 'Â',
  Ccedil: 'Ç',
  OElig: 'Œ',
};

/**
 * Cleans HTML tags and entities that Google Books descriptions sometimes include.
 */
export function cleanHtmlDescription(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';

  const decoded = raw
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\/\s*(p|div|li|h[1-6]|blockquote)\s*>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCharCode(parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCharCode(parseInt(dec, 10)),
    )
    .replace(/&([a-zA-Z]+);/g, (full, name: string) =>
      NAMED_HTML_ENTITIES[name] ?? NAMED_HTML_ENTITIES[name.toLowerCase()] ?? full,
    );

  return decoded
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function loadCache(): SummaryCacheMap {
  if (memoryCache) return memoryCache;
  const cleaned: SummaryCacheMap = {};
  let hadInvalidEntries = false;

  try {
    const raw = localStorage.getItem(SUMMARY_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        for (const [key, entry] of Object.entries(parsed as Record<string, unknown>)) {
          if (isValidSummary(entry)) {
            cleaned[key] = entry.trim();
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

function persistCache(cache: SummaryCacheMap): void {
  try {
    localStorage.setItem(SUMMARY_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
  loadCache();
}

export function getCachedOfficialSummary(
  titre: string,
  auteur: string,
): string | null {
  if (!titre.trim()) return null;
  const cache = loadCache();
  const key = buildBookLookupKey(titre, auteur);
  const hit = cache[key];
  return isValidSummary(hit) ? hit : null;
}

export function saveOfficialSummaryCache(
  titre: string,
  auteur: string,
  summary: string | null,
): void {
  if (!isValidSummary(summary)) return;
  const cache = loadCache();
  const key = buildBookLookupKey(titre, auteur);
  cache[key] = summary.trim();
  persistCache(cache);
}

function scoreGoogleBookMatch(
  item: GoogleBooksItem,
  normTitle: string,
  normAuthorLast: string,
): number {
  const info = item.volumeInfo;
  if (!info?.description) return -1;

  const cleanedDesc = cleanHtmlDescription(info.description);
  if (!isValidSummary(cleanedDesc)) return -1;

  let relevance = 0;

  const itemTitle = normalizeText(
    `${info.title ?? ''} ${info.subtitle ?? ''}`,
  );
  if (normTitle && itemTitle.includes(normTitle)) {
    relevance += 10;
  } else if (normTitle) {
    const titleWords = normTitle.split(/\s+/).filter((w) => w.length >= 3);
    const matchingWords = titleWords.filter((w) => itemTitle.includes(w));
    if (titleWords.length > 0 && matchingWords.length / titleWords.length >= 0.5) {
      relevance += 5;
    }
  }

  const authorsText = normalizeText((info.authors ?? []).join(' '));
  if (normAuthorLast && authorsText.includes(normAuthorLast)) {
    relevance += 10;
  }

  // Reject unrelated results that match neither the title nor the author
  if (relevance === 0) return -1;

  const langBonus = info.language === 'fr' ? 5 : 0;
  return relevance + langBonus;
}

export function extractBestGoogleDescription(
  items: GoogleBooksItem[],
  titreNettoye: string,
  nomAuteur: string,
): string | null {
  const normTitle = normalizeText(titreNettoye);
  const normAuthorLast = normalizeText(nomAuteur);

  let bestText: string | null = null;
  let bestScore = -1;

  for (const item of items) {
    const rawDesc = item?.volumeInfo?.description;
    if (!rawDesc) continue;
    const cleaned = cleanHtmlDescription(rawDesc);
    if (!isValidSummary(cleaned)) continue;

    const score = scoreGoogleBookMatch(item, normTitle, normAuthorLast);
    if (score > bestScore) {
      bestScore = score;
      bestText = cleaned;
    }
  }

  if (bestText && bestScore >= 10) {
    return bestText;
  }
  return null;
}

/**
 * Fetches the official French synopsis from Google Books API:
 * https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(titreNettoye + ' ' + nomAuteur)}&langRestrict=fr&maxResults=3
 * Strips HTML tags, caches valid results in localStorage, and returns null if unavailable.
 */
export async function fetchOfficialBookSummary(
  titre: string,
  auteur: string,
  options?: {force?: boolean},
): Promise<string | null> {
  const titreNettoye = cleanBookTitleForSearch(titre);
  const nomAuteur = extractAuthorLastName(auteur);
  if (!titreNettoye) return null;

  if (!options?.force) {
    const cached = getCachedOfficialSummary(titre, auteur);
    if (cached) return cached;
  }

  const key = buildBookLookupKey(titre, auteur);
  if (!options?.force && inFlight.has(key)) {
    return inFlight.get(key)!;
  }

  const query = nomAuteur ? `${titreNettoye} ${nomAuteur}` : titreNettoye;
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(
    query,
  )}&langRestrict=fr&maxResults=3`;

  const task = (async () => {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const json = await res.json();
      if (!Array.isArray(json?.items) || json.items.length === 0) return null;

      const best = extractBestGoogleDescription(
        json.items as GoogleBooksItem[],
        titreNettoye,
        nomAuteur,
      );

      if (best) {
        saveOfficialSummaryCache(titre, auteur, best);
        return best;
      }
      return null;
    } catch {
      return null;
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, task);
  return task;
}
