import {
  OFFICIAL_AMBIANCES,
  OFFICIAL_CREATURES,
  OFFICIAL_GENRES,
  OFFICIAL_GEOGRAPHIE,
  OFFICIAL_PUBLICS,
  OFFICIAL_TROPES,
} from '../data/defaultLibrary';
import {
  DEFAULT_DOSSIERS,
  sanitizeDossier,
} from '../data/defaultDossiers';
import {
  DEFAULT_PUBLISHERS,
  matchesAnyPublisherTerm,
  sanitizePublisher,
} from '../data/defaultPublishers';
import {
  BibliothequeData,
  BindingMotif,
  BookFormatFilter,
  CatalogueFilters,
  DossierEditorial,
  Livre,
  TaxonomiePersonnalisee,
} from '../types/library';

export const DEFAULT_GENRES: string[] = [...OFFICIAL_GENRES];
export const DEFAULT_PUBLICS: string[] = [...OFFICIAL_PUBLICS];
export const DEFAULT_TROPES: string[] = [...OFFICIAL_TROPES];
export const DEFAULT_AMBIANCES: string[] = [...OFFICIAL_AMBIANCES];
export const DEFAULT_GEOGRAPHIE: string[] = [...OFFICIAL_GEOGRAPHIE];
export const DEFAULT_CREATURES: string[] = [...OFFICIAL_CREATURES];

export const EMPTY_FILTERS: CatalogueFilters = {
  recherche: '',
  genres: [],
  publics: [],
  tropes: [],
  ambiances: [],
  geographie: [],
  creatures: [],
  spicy: null,
  format: 'tous',
  coupDeCoeurUniquement: false,
  fantasyFrancophoneUniquement: false,
  editeurs: [],
  editeurNom: undefined,
  tags: [],
  tri: 'auteur',
};

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function formatPublicAuthor(auteur: string): string {
  return auteur.replace(/\s*\(exemple\)\s*/gi, '').trim();
}

export function slugify(value: string): string {
  const base = normalizeText(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `livre-${Date.now()}`;
}

export function createUniqueId(titre: string, existingIds: Set<string>): string {
  const base = slugify(titre);
  if (!existingIds.has(base)) return base;
  let counter = 2;
  while (existingIds.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

function uniqueSorted(values: string[]): string[] {
  const map = new Map<string, string>();
  for (const raw of values) {
    const cleaned = raw.trim();
    if (!cleaned) continue;
    const key = normalizeText(cleaned);
    if (!map.has(key)) {
      map.set(key, cleaned);
    }
  }
  return Array.from(map.values()).sort((a, b) => a.localeCompare(b, 'fr', {sensitivity: 'base'}));
}

export function filterToOfficialList(
  values: string[],
  officialList: readonly string[],
  maxItems?: number,
): string[] {
  const canonicalByNorm = new Map<string, string>();
  for (const item of officialList) {
    canonicalByNorm.set(normalizeText(item), item);
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of values) {
    const norm = normalizeText(String(raw));
    const canonical = canonicalByNorm.get(norm);
    if (canonical && !seen.has(norm)) {
      seen.add(norm);
      result.push(canonical);
      if (maxItems !== undefined && result.length >= maxItems) {
        break;
      }
    }
  }
  return result;
}

const LEGACY_GENRE_MAP: Record<string, string> = {
  'high fantasy': 'High Fantasy',
  'dark fantasy': 'Dark Fantasy',
  'cozy fantasy': 'Cozy Fantasy',
  'urban fantasy': 'Urban Fantasy',
  'fantasy urbaine': 'Urban Fantasy',
  romantasy: 'Romantasy',
  'medieval fantasy': 'Medieval Fantasy',
  'fantasy medievale': 'Medieval Fantasy',
  'epic fantasy': 'Epic Fantasy',
  'fantasy epique': 'Epic Fantasy',
  'low fantasy': 'Low Fantasy',
  steampunk: 'Steampunk',
  dystopie: 'Dystopie',
  dystopian: 'Dystopie',
  regency: 'Regency',
  regence: 'Regency',
  victorian: 'Victorian',
  victorien: 'Victorian',
  victorienne: 'Victorian',
  'young adult': 'Young Adult',
  ya: 'Young Adult',
  'fantasy gothique': 'Dark Fantasy',
  'fantasy botanique': 'Cozy Fantasy',
  'new adult': 'Romantasy',
};

export function normalizeOfficialGenre(raw?: string): string {
  if (!raw || !raw.trim()) return 'Romantasy';
  const norm = normalizeText(raw);
  return LEGACY_GENRE_MAP[norm] ?? 'High Fantasy';
}

export function normalizeSpicyLevel(raw: unknown): number {
  const num = Number(raw);
  if (Number.isNaN(num)) return 0;
  return Math.max(0, Math.min(3, Math.round(num)));
}

const OFFICIAL_GENRE_NORM_SET = new Set(OFFICIAL_GENRES.map(normalizeText));

/**
 * Returns the canonical target audience(s) ('Adulte' and/or 'Young Adult')
 * derived from infosComplementaires.publicCible, genrePrincipal, and tags.
 */
export function getBookPublics(livre: Livre): string[] {
  const result: string[] = [];
  const rawPublic = normalizeText(livre.infosComplementaires?.publicCible ?? '');
  const genreNorm = normalizeText(livre.genrePrincipal ?? '');
  const tagNorms = new Set((livre.tags ?? []).map(normalizeText));

  const isYoungAdult =
    rawPublic.includes('young adult') ||
    rawPublic === 'ya' ||
    genreNorm === 'young adult' ||
    tagNorms.has('young adult') ||
    tagNorms.has('ya');

  const withoutYoungAdult = rawPublic.replace(/young\s+adult/g, '').trim();
  const isAdulte =
    withoutYoungAdult.includes('adulte') ||
    withoutYoungAdult.includes('adult') ||
    rawPublic.includes('new adult') ||
    tagNorms.has('adulte') ||
    tagNorms.has('new adult');

  if (isAdulte) result.push('Adulte');
  if (isYoungAdult) result.push('Young Adult');
  return result;
}

/**
 * Returns all official genres associated with a book: its primary genre,
 * any official sub-genres listed in its tags, and 'Young Adult' when the book
 * targets a Young Adult readership.
 */
export function getBookGenres(livre: Livre): string[] {
  const list: string[] = [normalizeOfficialGenre(livre.genrePrincipal)];
  for (const tag of livre.tags ?? []) {
    const norm = normalizeText(tag);
    if (OFFICIAL_GENRE_NORM_SET.has(norm)) {
      const canonical = LEGACY_GENRE_MAP[norm];
      if (canonical && !list.includes(canonical)) {
        list.push(canonical);
      }
    }
  }
  if (getBookPublics(livre).includes('Young Adult') && !list.includes('Young Adult')) {
    list.push('Young Adult');
  }
  return list;
}

/**
 * Generates taxonomy lists while keeping Genres, Public, Tropes, Ambiances,
 * Géographie, and Créatures strictly locked to the official closed lists.
 */
export function buildTaxonomy(
  livres: Livre[],
  custom?: Partial<TaxonomiePersonnalisee>,
): TaxonomiePersonnalisee {
  return {
    genres: [...OFFICIAL_GENRES],
    publics: [...OFFICIAL_PUBLICS],
    tropes: [...OFFICIAL_TROPES],
    ambiances: [...OFFICIAL_AMBIANCES],
    geographie: [...OFFICIAL_GEOGRAPHIE],
    creatures: [...OFFICIAL_CREATURES],
    tags: uniqueSorted([
      ...(custom?.tags ?? []),
      ...livres.flatMap((l) => l.tags),
    ]),
  };
}

export function matchesSearch(livre: Livre, recherche: string): boolean {
  const query = normalizeText(recherche);
  if (!query) return true;
  const tokens = query.split(/\s+/).filter(Boolean);
  const haystack = normalizeText(
    [
      livre.titre,
      livre.auteur,
      livre.editeur,
      livre.genrePrincipal,
      ...getBookPublics(livre),
      livre.infosComplementaires?.publicCible ?? '',
      livre.resume,
      ...livre.tags,
      ...livre.tropes,
      ...livre.ambiances,
      ...(livre.geographie ?? []),
      ...(livre.creatures ?? []),
      livre.serie ?? '',
      livre.infosComplementaires?.serie ?? '',
      livre.univers ?? '',
    ].join(' '),
  );
  return tokens.every((token) => haystack.includes(token));
}

function hasAllValues(bookList: string[], required: string[]): boolean {
  if (required.length === 0) return true;
  const bookNormalized = new Set(bookList.map(normalizeText));
  return required.every((item) => bookNormalized.has(normalizeText(item)));
}

/**
 * Strict combinable AND filtering across search, genres, public, tropes,
 * ambiances, geographie, creatures, spicy level, and tags.
 */
export function filterBooks(livres: Livre[], filters: CatalogueFilters): Livre[] {
  const filtered = livres.filter((livre) => {
    if (!matchesSearch(livre, filters.recherche)) return false;
    if (filters.genres.length > 0) {
      if (!hasAllValues(getBookGenres(livre), filters.genres)) return false;
    }
    if (filters.publics.length > 0) {
      if (!hasAllValues(getBookPublics(livre), filters.publics)) return false;
    }
    if (!hasAllValues(livre.tropes, filters.tropes)) return false;
    if (!hasAllValues(livre.ambiances, filters.ambiances)) return false;
    if (!hasAllValues(livre.geographie ?? [], filters.geographie)) return false;
    if (!hasAllValues(livre.creatures ?? [], filters.creatures)) return false;
    if (filters.spicy !== null) {
      if (normalizeSpicyLevel(livre.spicy ?? 0) !== filters.spicy) return false;
    }
    if (filters.format === 'oneshot' && !isOneShotBook(livre)) return false;
    if (filters.format === 'saga' && isOneShotBook(livre)) return false;
    if (filters.coupDeCoeurUniquement && !livre.coupDeCoeur) return false;
    if (filters.fantasyFrancophoneUniquement && !livre.fantasyFrancophone) return false;
    if (filters.editeurs && filters.editeurs.length > 0) {
      if (!matchesAnyPublisherTerm(livre.editeur, filters.editeurs)) return false;
    }
    if (!hasAllValues(livre.tags, filters.tags)) return false;
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (filters.tri === 'recent') {
      return (
        (b.dateAjout || '').localeCompare(a.dateAjout || '') ||
        compareBooksByAuthorSagaTome(a, b)
      );
    }
    if (filters.tri === 'ancien') {
      return (
        (a.dateAjout || '').localeCompare(b.dateAjout || '') ||
        compareBooksByAuthorSagaTome(a, b)
      );
    }
    if (filters.tri === 'titre') {
      return (
        (a.titre || '').localeCompare(b.titre || '', 'fr', {sensitivity: 'base'}) ||
        compareBooksByAuthorSagaTome(a, b)
      );
    }
    return compareBooksByAuthorSagaTome(a, b);
  });
  return sorted;
}

/**
 * Multi-level default catalogue sort (non-mutating comparator):
 * 1. Author (alphabetical, case- & accent-insensitive in French)
 * 2. Series / Saga (sagas grouped alphabetically; one-shots placed after sagas)
 * 3. Volume number (ascending numeric: 0, 0.5, 1, 2, ..., 9, 10)
 * 4. Title (alphabetical tie-breaker)
 */
export function compareBooksByAuthorSagaTome(a: Livre, b: Livre): number {
  const authorA = formatPublicAuthor(a.auteur || '');
  const authorB = formatPublicAuthor(b.auteur || '');
  const authorCmp = authorA.localeCompare(authorB, 'fr', {sensitivity: 'base'});
  if (authorCmp !== 0) return authorCmp;

  const serieA = getBookExplicitSerie(a) ?? '';
  const serieB = getBookExplicitSerie(b) ?? '';
  const hasSerieA = serieA.length > 0;
  const hasSerieB = serieB.length > 0;

  if (hasSerieA !== hasSerieB) {
    return hasSerieA ? -1 : 1;
  }

  if (hasSerieA && hasSerieB) {
    const serieCmp = serieA.localeCompare(serieB, 'fr', {sensitivity: 'base'});
    if (serieCmp !== 0) return serieCmp;

    const tomeA = getBookTomeNumber(a);
    const tomeB = getBookTomeNumber(b);
    const numA =
      tomeA !== undefined && Number.isFinite(Number(tomeA))
        ? Number(tomeA)
        : Number.POSITIVE_INFINITY;
    const numB =
      tomeB !== undefined && Number.isFinite(Number(tomeB))
        ? Number(tomeB)
        : Number.POSITIVE_INFINITY;
    if (numA !== numB) return numA - numB;
  }

  return (a.titre || '').localeCompare(b.titre || '', 'fr', {sensitivity: 'base'});
}

/**
 * Dynamic faceted counter: computes how many books would match if a specific option
 * were selected alongside the other active AND filters.
 */
export function countFacetOption(
  livres: Livre[],
  filters: CatalogueFilters,
  facet: 'genres' | 'publics' | 'tropes' | 'ambiances' | 'geographie' | 'creatures' | 'tags',
  value: string,
): number {
  const currentValues = filters[facet];
  const alreadySelected = currentValues.some(
    (item) => normalizeText(item) === normalizeText(value),
  );
  const probe: CatalogueFilters = {
    ...filters,
    [facet]: alreadySelected ? currentValues : [...currentValues, value],
  };
  return filterBooks(livres, probe).length;
}

export function countSpicyOption(
  livres: Livre[],
  filters: CatalogueFilters,
  level: number,
): number {
  const probe: CatalogueFilters = {
    ...filters,
    spicy: level,
  };
  return filterBooks(livres, probe).length;
}

export function countCoupDeCoeurOption(
  livres: Livre[],
  filters: CatalogueFilters,
): number {
  const probe: CatalogueFilters = {
    ...filters,
    coupDeCoeurUniquement: true,
  };
  return filterBooks(livres, probe).length;
}

export function countFantasyFrancophoneOption(
  livres: Livre[],
  filters: CatalogueFilters,
): number {
  const probe: CatalogueFilters = {
    ...filters,
    fantasyFrancophoneUniquement: true,
  };
  return filterBooks(livres, probe).length;
}

export function countFormatOption(
  livres: Livre[],
  filters: CatalogueFilters,
  format: BookFormatFilter,
): number {
  const probe: CatalogueFilters = {
    ...filters,
    format,
  };
  return filterBooks(livres, probe).length;
}

/* ============================================================
   SAGA / SÉRIE & TOME DETECTION ENGINE
   ============================================================ */

const NON_SERIES_LABELS = new Set([
  'roman independant',
  'independant',
  'one-shot',
  'oneshot',
  'one shot',
  'standalone',
  'unique',
  'hors serie',
  'hors-serie',
  'aucune',
  'non',
]);

const ROMAN_NUMERALS: Record<string, number> = {
  i: 1,
  ii: 2,
  iii: 3,
  iv: 4,
  v: 5,
  vi: 6,
  vii: 7,
  viii: 8,
  ix: 9,
  x: 10,
  xi: 11,
  xii: 12,
};

export function parseTomeNumber(raw?: string | number | null): number | undefined {
  if (raw === null || raw === undefined || raw === '') return undefined;
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw >= 0 ? raw : undefined;
  }
  const str = String(raw).trim();
  if (!str) return undefined;
  const norm = normalizeText(str);
  if (norm.includes('prequel') || norm.includes('prelude') || norm.includes('prologue')) {
    return 0;
  }
  const numMatch = str.match(/(\d+(?:[.,]\d+)?)/);
  if (numMatch) {
    const parsed = Number(numMatch[1].replace(',', '.'));
    if (Number.isFinite(parsed)) return parsed;
  }
  const romanMatch = norm.match(/\b(xii|xi|x|ix|viii|vii|vi|v|iv|iii|ii|i)\b/);
  if (romanMatch && ROMAN_NUMERALS[romanMatch[1]] !== undefined) {
    return ROMAN_NUMERALS[romanMatch[1]];
  }
  return undefined;
}

function cleanSerieLabel(raw?: string): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw
    .trim()
    .replace(/[\s,–—-]+$/g, '')
    .trim();
  if (!cleaned || cleaned.length < 2) return undefined;
  if (NON_SERIES_LABELS.has(normalizeText(cleaned))) return undefined;
  return cleaned;
}

/**
 * Extracts a series prefix and optional volume number from standard French book titles:
 * e.g. "Salicornia, tome 1 : L'Ordre du Vampire", "Runbørn, T.3", "Caraval - Tome 2",
 * "Le Serment des Sept Miroirs #2", "La Passe-Miroir, livre 1 : Les Fiancés de l'hiver".
 */
export function extractSeriesFromTitle(titre: string): {
  serie: string;
  tome?: number;
  hasExplicitTomeMarker: boolean;
} | null {
  const trimmed = titre.trim();
  if (!trimmed) return null;

  // 1. Explicit "tome / livre / volume / vol. / T. / #" marker
  const explicitRegex =
    /^(.+?)(?:[\s,(–—-]+)(?:tome|livre|volume|vol\.?|t\.?|#)\s*(\d+(?:[.,]\d+)?|xii|xi|x|ix|viii|vii|vi|v|iv|iii|ii|i)(?:\b|[\s):,–—-]|$)/i;
  const explicitMatch = trimmed.match(explicitRegex);
  if (explicitMatch) {
    const serie = cleanSerieLabel(explicitMatch[1]);
    const tome = parseTomeNumber(explicitMatch[2]);
    if (serie) {
      return {serie, tome, hasExplicitTomeMarker: true};
    }
  }

  // 2. Trailing number before colon or end, e.g. "Série 2 : Sous-titre" or "Série 3"
  const trailingNumRegex = /^(.+?)\s+(\d+(?:\.\d+)?)(?:\s*[:–—-]\s*.+)?$/;
  const trailingMatch = trimmed.match(trailingNumRegex);
  if (trailingMatch) {
    const candidateSerie = cleanSerieLabel(trailingMatch[1]);
    const tome = parseTomeNumber(trailingMatch[2]);
    // Avoid mistaking standalone years like "1984" or very short prefixes
    if (candidateSerie && candidateSerie.length >= 3 && tome !== undefined && tome <= 30) {
      return {serie: candidateSerie, tome, hasExplicitTomeMarker: true};
    }
  }

  // 3. Colon prefix fallback ("Nom de saga : Sous-titre") — only used if another book by same author shares prefix
  const colonIdx = trimmed.indexOf(':');
  if (colonIdx >= 4) {
    const serie = cleanSerieLabel(trimmed.slice(0, colonIdx));
    if (serie && serie.length >= 4) {
      return {serie, tome: undefined, hasExplicitTomeMarker: false};
    }
  }

  return null;
}

export function getBookExplicitSerie(livre: Livre): string | undefined {
  return (
    cleanSerieLabel(livre.serie) ||
    cleanSerieLabel(livre.infosComplementaires?.serie)
  );
}

/**
 * Returns true when a book is a standalone novel (one-shot) belonging to no series.
 */
export function isOneShotBook(livre: Livre): boolean {
  return !getBookExplicitSerie(livre);
}

export function getBookTomeNumber(livre: Livre): number | undefined {
  if (typeof livre.tome === 'number' && Number.isFinite(livre.tome)) {
    return livre.tome;
  }
  const fromInfo = parseTomeNumber(livre.infosComplementaires?.tome);
  if (fromInfo !== undefined) return fromInfo;
  const fromTitle = extractSeriesFromTitle(livre.titre);
  return fromTitle?.tome;
}

export interface SagaVolume {
  livre: Livre;
  tome?: number;
  tomeLabel: string;
}

export interface SagaCollection {
  serieNom: string;
  volumes: SagaVolume[];
}

/**
 * Automatically groups volumes belonging to the same saga/series:
 * 1) Explicit `livre.serie` or `livre.infosComplementaires.serie`
 * 2) Inferred title series prefix (e.g. "Nom, tome 1 : ..." or shared prefix + same author)
 * Returns null if fewer than 2 volumes of the saga exist in the library.
 */
export function getSagaBooks(target: Livre, allBooks: Livre[]): SagaCollection | null {
  const targetAuthorNorm = normalizeText(formatPublicAuthor(target.auteur));
  const targetExplicitSerie = getBookExplicitSerie(target);
  const targetTitleExtracted = extractSeriesFromTitle(target.titre);

  // Determine the candidate series key for the target book
  const primarySerieName =
    targetExplicitSerie ||
    targetTitleExtracted?.serie ||
    cleanSerieLabel(target.titre);

  if (!primarySerieName) return null;
  const targetKey = normalizeText(primarySerieName);
  if (targetKey.length < 3) return null;

  const matched: Livre[] = [];
  let displaySerieName = targetExplicitSerie || targetTitleExtracted?.serie || primarySerieName;

  for (const candidate of allBooks) {
    const candAuthorNorm = normalizeText(formatPublicAuthor(candidate.auteur));
    const candExplicit = getBookExplicitSerie(candidate);
    const candExtracted = extractSeriesFromTitle(candidate.titre);
    const candTitleNorm = normalizeText(candidate.titre);

    // Match 1: Both explicitly declare the same series
    if (candExplicit && normalizeText(candExplicit) === targetKey) {
      matched.push(candidate);
      continue;
    }

    // Match 2: Same author + matching extracted series prefix (or title equals the series name, e.g. Book 1 without ", tome 1")
    const sameAuthor =
      candAuthorNorm === targetAuthorNorm ||
      (targetAuthorNorm.length >= 4 &&
        (candAuthorNorm.includes(targetAuthorNorm) ||
          targetAuthorNorm.includes(candAuthorNorm)));

    if (!sameAuthor) continue;

    if (candExtracted && normalizeText(candExtracted.serie) === targetKey) {
      matched.push(candidate);
      if (!targetExplicitSerie && candExtracted.hasExplicitTomeMarker) {
        displaySerieName = candExtracted.serie;
      }
      continue;
    }

    if (candTitleNorm === targetKey) {
      matched.push(candidate);
      continue;
    }

    // Match 3: Target is Book 1 titled "Série" (no tome marker) and candidate is "Série, tome 2 : ..."
    if (
      !targetExplicitSerie &&
      !targetTitleExtracted &&
      candExtracted &&
      candExtracted.hasExplicitTomeMarker &&
      normalizeText(candExtracted.serie) === normalizeText(target.titre)
    ) {
      matched.push(candidate);
      displaySerieName = candExtracted.serie;
    }
  }

  // Ensure target itself is included
  if (!matched.some((b) => b.id === target.id)) {
    matched.push(target);
  }

  if (matched.length < 2) return null;

  const volumes: SagaVolume[] = matched.map((livre) => {
    let tome = getBookTomeNumber(livre);
    // If a book's exact title equals the series name with no tome marker while other books have tome >= 2, treat as Tome 1
    if (tome === undefined && normalizeText(livre.titre) === normalizeText(displaySerieName)) {
      tome = 1;
    }
    const rawInfoTome = livre.infosComplementaires?.tome?.trim();
    const tomeLabel =
      tome !== undefined
        ? tome < 1
          ? rawInfoTome && !/^tome\b/i.test(rawInfoTome)
            ? rawInfoTome
            : 'Prélude'
          : `Tome ${tome}`
        : rawInfoTome || 'Volume';
    return {livre, tome, tomeLabel};
  });

  volumes.sort((a, b) => {
    const ta = a.tome ?? Number.POSITIVE_INFINITY;
    const tb = b.tome ?? Number.POSITIVE_INFINITY;
    if (ta !== tb) return ta - tb;
    return a.livre.titre.localeCompare(b.livre.titre, 'fr', {sensitivity: 'base'});
  });

  return {
    serieNom: displaySerieName,
    volumes,
  };
}

/**
 * Finds all volumes of a referenced saga universe (used for standalone novels
 * sharing an existing saga's world via `livre.univers`).
 */
export function getUniverseSagaBooks(
  universNom: string,
  allBooks: Livre[],
  excludeBookId?: string,
): SagaVolume[] {
  const targetKey = normalizeText(universNom);
  if (targetKey.length < 3) return [];

  const matched = allBooks.filter((candidate) => {
    if (excludeBookId && candidate.id === excludeBookId) return false;
    const explicit = getBookExplicitSerie(candidate);
    if (explicit && normalizeText(explicit) === targetKey) return true;
    const extracted = extractSeriesFromTitle(candidate.titre);
    if (extracted && normalizeText(extracted.serie) === targetKey) return true;
    return normalizeText(candidate.titre) === targetKey;
  });

  const volumes: SagaVolume[] = matched.map((livre) => {
    let tome = getBookTomeNumber(livre);
    if (tome === undefined && normalizeText(livre.titre) === targetKey) {
      tome = 1;
    }
    const rawInfoTome = livre.infosComplementaires?.tome?.trim();
    const tomeLabel =
      tome !== undefined
        ? tome < 1
          ? rawInfoTome && !/^tome\b/i.test(rawInfoTome)
            ? rawInfoTome
            : 'Prélude'
          : `Tome ${tome}`
        : rawInfoTome || 'Volume';
    return {livre, tome, tomeLabel};
  });

  volumes.sort((a, b) => {
    const ta = a.tome ?? Number.POSITIVE_INFINITY;
    const tb = b.tome ?? Number.POSITIVE_INFINITY;
    if (ta !== tb) return ta - tb;
    return a.livre.titre.localeCompare(b.livre.titre, 'fr', {sensitivity: 'base'});
  });

  return volumes;
}

export interface BookRecommendation {
  livre: Livre;
  score: number;
  raisons: string[];
}

export function getSimilarBooks(
  target: Livre,
  allBooks: Livre[],
  limit = 4,
): BookRecommendation[] {
  const targetGenres = new Set(getBookGenres(target).map(normalizeText));
  const targetTropes = new Set(target.tropes.map(normalizeText));
  const targetAmbiances = new Set(target.ambiances.map(normalizeText));
  const targetGeographie = new Set((target.geographie ?? []).map(normalizeText));
  const targetCreatures = new Set((target.creatures ?? []).map(normalizeText));
  const targetTags = new Set(target.tags.map(normalizeText));

  const scored: BookRecommendation[] = [];

  for (const candidate of allBooks) {
    if (candidate.id === target.id) continue;
    let score = 0;
    const raisons: string[] = [];

    if (targetGenres.has(normalizeText(candidate.genrePrincipal))) {
      score += 3;
      raisons.push(candidate.genrePrincipal);
    }

    for (const t of candidate.tropes) {
      if (targetTropes.has(normalizeText(t))) {
        score += 2.5;
        if (raisons.length < 3) raisons.push(t);
      }
    }

    for (const a of candidate.ambiances) {
      if (targetAmbiances.has(normalizeText(a))) {
        score += 2.2;
        if (raisons.length < 3) raisons.push(a);
      }
    }

    for (const g of candidate.geographie ?? []) {
      if (targetGeographie.has(normalizeText(g))) {
        score += 2.2;
        if (raisons.length < 3) raisons.push(g);
      }
    }

    for (const c of candidate.creatures ?? []) {
      if (targetCreatures.has(normalizeText(c))) {
        score += 2;
        if (raisons.length < 3) raisons.push(c);
      }
    }

    for (const tag of candidate.tags) {
      if (targetTags.has(normalizeText(tag))) {
        score += 0.8;
      }
    }

    if (score > 0) {
      scored.push({livre: candidate, score, raisons});
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || b.livre.dateAjout.localeCompare(a.livre.dateAjout))
    .slice(0, limit);
}

export function formatFrenchDate(isoDate: string): string {
  if (!isoDate) return 'Date non renseignée';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatMonthYear(isoDate: string): string {
  if (!isoDate) return 'Sans date';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 'Autres ajouts';
  const date = new Date(parts[0], parts[1] - 1, 1);
  const formatted = new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
    year: 'numeric',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

/* ============================================================
   CSV EXPORT & IMPORT (UTF-8 BOM, Excel-friendly French format)
   ============================================================ */

const CSV_HEADERS = [
  'id',
  'titre',
  'auteur',
  'editeur',
  'dateAjout',
  'genrePrincipal',
  'tropes',
  'ambiances',
  'geographie',
  'creatures',
  'spicy',
  'tags',
  'resume',
  'couverture',
  'coupDeCoeur',
  'fantasyFrancophone',
  'selection',
  'exemple',
  'serie',
  'tome',
  'pages',
  'anneeParution',
  'langue',
  'format',
  'publicCible',
  'avertissements',
  'notePersonnelle',
  'isbn',
] as const;

function escapeCsvCell(value: string): string {
  if (/[;"\n\r,]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportBooksToCsv(livres: Livre[]): string {
  const delimiter = ';';
  const rows: string[] = [CSV_HEADERS.join(delimiter)];

  for (const livre of livres) {
    const info = livre.infosComplementaires ?? {};
    const values = [
      livre.id,
      livre.titre,
      livre.auteur,
      livre.editeur,
      livre.dateAjout,
      livre.genrePrincipal,
      livre.tropes.join(' | '),
      livre.ambiances.join(' | '),
      (livre.geographie ?? []).join(' | '),
      (livre.creatures ?? []).join(' | '),
      String(normalizeSpicyLevel(livre.spicy ?? 0)),
      livre.tags.join(' | '),
      livre.resume,
      livre.couverture,
      livre.coupDeCoeur ? 'oui' : 'non',
      livre.fantasyFrancophone ? 'oui' : 'non',
      livre.selection ? 'oui' : 'non',
      livre.exemple ? 'oui' : 'non',
      livre.serie ?? info.serie ?? '',
      livre.tome !== undefined ? String(livre.tome) : (info.tome ?? ''),
      info.pages !== undefined ? String(info.pages) : '',
      info.anneeParution ?? '',
      info.langue ?? '',
      info.format ?? '',
      info.publicCible ?? '',
      info.avertissements ?? '',
      info.notePersonnelle ?? '',
      info.isbn ?? '',
    ];
    rows.push(values.map((v) => escapeCsvCell(String(v ?? ''))).join(delimiter));
  }

  return '\uFEFF' + rows.join('\r\n');
}

export function createCsvTemplate(): string {
  const sample: Livre = {
    id: 'mon-premier-livre',
    titre: 'Titre du roman',
    auteur: 'Nom de l’auteur',
    editeur: 'Maison d’édition',
    dateAjout: new Date().toISOString().slice(0, 10),
    genrePrincipal: 'Romantasy',
    tropes: ['Enemies to Lovers', 'Slow Burn'],
    ambiances: ['Hivernale', 'Féerique'],
    geographie: ['Celte & Arthurienne'],
    creatures: ['Faes & Fées'],
    spicy: 2,
    tags: ['Magie', 'Saga'],
    resume: 'Résumé du livre ici...',
    couverture: './covers/mon-premier-livre.jpg',
    coupDeCoeur: false,
    fantasyFrancophone: false,
    selection: false,
    exemple: false,
    serie: 'Nom de la saga',
    tome: 1,
    infosComplementaires: {
      serie: 'Nom de la saga',
      tome: 'Tome 1',
      pages: 480,
      anneeParution: '2026',
      langue: 'Français',
      format: 'Relié',
      publicCible: 'Adulte',
      avertissements: '',
      notePersonnelle: '',
      isbn: '',
    },
  };
  return exportBooksToCsv([sample]);
}

function detectDelimiter(headerLine: string): string {
  const semicolons = (headerLine.match(/;/g) ?? []).length;
  const commas = (headerLine.match(/,/g) ?? []).length;
  return semicolons >= commas ? ';' : ',';
}

function parseCsvRows(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  const cleanText = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < cleanText.length; i += 1) {
    const ch = cleanText[i];
    const next = cleanText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((v) => v.trim() !== ''));
}

function splitMultiValue(raw: string): string[] {
  if (!raw.trim()) return [];
  const separator = raw.includes('|') ? '|' : ',';
  return raw
    .split(separator)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseBooleanCell(raw: string): boolean {
  const v = normalizeText(raw);
  return v === 'oui' || v === 'true' || v === '1' || v === 'yes' || v === 'vrai';
}

const MOTIFS: BindingMotif[] = [
  'couronne',
  'grimoire',
  'dragon',
  'fleur',
  'cle',
  'lanterne',
  'epee',
  'astrolabe',
];

export function importBooksFromCsv(
  csvText: string,
  existingIds: Set<string>,
): {livres: Livre[]; errors: string[]} {
  const errors: string[] = [];
  const firstLine = csvText.replace(/^\uFEFF/, '').split(/\r?\n/)[0] ?? '';
  if (!firstLine.trim()) {
    return {livres: [], errors: ['Le fichier CSV est vide.']};
  }

  const delimiter = detectDelimiter(firstLine);
  const rows = parseCsvRows(csvText, delimiter);
  if (rows.length < 2) {
    return {livres: [], errors: ['Aucune ligne de livre trouvée dans ce fichier CSV.']};
  }

  const headerMap = new Map<string, number>();
  rows[0].forEach((header, idx) => {
    headerMap.set(normalizeText(header).replace(/[^a-z0-9]/g, ''), idx);
  });

  const getCell = (row: string[], ...aliases: string[]): string => {
    for (const alias of aliases) {
      const idx = headerMap.get(normalizeText(alias).replace(/[^a-z0-9]/g, ''));
      if (idx !== undefined && row[idx] !== undefined) {
        return row[idx].trim();
      }
    }
    return '';
  };

  const imported: Livre[] = [];
  const usedIds = new Set(existingIds);

  rows.slice(1).forEach((row, index) => {
    const titre = getCell(row, 'titre', 'title', 'nom');
    if (!titre) {
      errors.push(`Ligne ${index + 2} ignorée : titre manquant.`);
      return;
    }

    const rawId = getCell(row, 'id', 'identifiant');
    const id =
      rawId && !usedIds.has(rawId) ? rawId : createUniqueId(titre, usedIds);
    usedIds.add(id);

    const pagesRaw = getCell(row, 'pages', 'nombrepages');
    const pagesNum = pagesRaw && !Number.isNaN(Number(pagesRaw)) ? Number(pagesRaw) : pagesRaw;

    const rawAmbiances = splitMultiValue(getCell(row, 'ambiances', 'ambiance'));
    const rawGeographie = [
      ...splitMultiValue(getCell(row, 'geographie', 'geographies', 'region', 'regions')),
      ...rawAmbiances,
    ];

    const livre: Livre = {
      id,
      titre,
      auteur: getCell(row, 'auteur', 'autrice', 'author') || 'Auteur inconnu',
      editeur: getCell(row, 'editeur', 'maisonedition', 'publisher') || 'Éditeur non précisé',
      dateAjout:
        getCell(row, 'dateajout', 'date', 'ajout') ||
        new Date().toISOString().slice(0, 10),
      genrePrincipal: normalizeOfficialGenre(
        getCell(row, 'genreprincipal', 'genre'),
      ),
      tropes: filterToOfficialList(
        splitMultiValue(getCell(row, 'tropes', 'trope')),
        OFFICIAL_TROPES,
      ),
      ambiances: filterToOfficialList(rawAmbiances, OFFICIAL_AMBIANCES),
      geographie: filterToOfficialList(rawGeographie, OFFICIAL_GEOGRAPHIE),
      creatures: filterToOfficialList(
        splitMultiValue(getCell(row, 'creatures', 'creature')),
        OFFICIAL_CREATURES,
      ),
      spicy: normalizeSpicyLevel(getCell(row, 'spicy', 'piment', 'piments') || 0),
      tags: splitMultiValue(getCell(row, 'tags', 'motscles')),
      resume: getCell(row, 'resume', 'synopsis', 'description') || '',
      couverture: getCell(row, 'couverture', 'image', 'cover') || '',
      coupDeCoeur: parseBooleanCell(getCell(row, 'coupdecoeur', 'favori')),
      fantasyFrancophone: parseBooleanCell(
        getCell(row, 'fantasyfrancophone', 'francophone', 'plumefrancophone'),
      ),
      selection: parseBooleanCell(getCell(row, 'selection')),
      exemple: parseBooleanCell(getCell(row, 'exemple')),
      serie: getCell(row, 'serie', 'saga') || undefined,
      tome: parseTomeNumber(getCell(row, 'tome', 'volume')),
      motifReliure: MOTIFS[imported.length % MOTIFS.length],
      infosComplementaires: {
        serie: getCell(row, 'serie', 'saga'),
        tome: getCell(row, 'tome', 'volume'),
        pages: pagesNum || undefined,
        anneeParution: getCell(row, 'anneeparution', 'annee'),
        langue: getCell(row, 'langue') || 'Français',
        format: getCell(row, 'format'),
        publicCible: getCell(row, 'publiccible', 'public'),
        avertissements: getCell(row, 'avertissements', 'triggerwarnings'),
        notePersonnelle: getCell(row, 'notepersonnelle', 'avis', 'notes'),
        isbn: getCell(row, 'isbn'),
      },
    };

    imported.push(livre);
  });

  return {livres: imported, errors};
}

export function validateImportedJson(raw: unknown): BibliothequeData | null {
  if (!raw || typeof raw !== 'object') return null;

  if (Array.isArray(raw)) {
    const validBooks = raw.filter(
      (item): item is Livre =>
        Boolean(item && typeof item === 'object' && 'titre' in item),
    );
    if (validBooks.length === 0) return null;
    return {
      version: '3.1',
      misAJourLe: new Date().toISOString().slice(0, 10),
      taxonomie: {
        genres: [...OFFICIAL_GENRES],
        publics: [...OFFICIAL_PUBLICS],
        tropes: [...OFFICIAL_TROPES],
        ambiances: [...OFFICIAL_AMBIANCES],
        geographie: [...OFFICIAL_GEOGRAPHIE],
        creatures: [...OFFICIAL_CREATURES],
        tags: [],
      },
      aPropos: {
        sousTitre: '',
        portraitUrl: '',
        portraitLegende: '',
        histoireProjet: '',
        quiSuisJe: '',
        universDePredilection: '',
        noteDeGarance: '',
        instagramHandle: '@gxrxnce_reader',
        instagramUrl: 'https://www.instagram.com/gxrxnce_reader/',
      },
      maisonsEdition: DEFAULT_PUBLISHERS.map((pub, idx) => sanitizePublisher(pub, idx)),
      dossiers: DEFAULT_DOSSIERS.map((d, idx) => sanitizeDossier(d, idx)),
      livres: validBooks.map(sanitizeBook),
    };
  }

  const obj = raw as Partial<BibliothequeData> & {
    books?: unknown;
    dossiers?: Partial<DossierEditorial>[];
  };
  const rawBooks = Array.isArray(obj.livres)
    ? obj.livres
    : Array.isArray(obj.books)
      ? obj.books
      : null;

  if (!rawBooks) return null;

  const validBooks = rawBooks.filter(
    (item): item is Partial<Livre> =>
      Boolean(item && typeof item === 'object' && 'titre' in item),
  );

  const sanitizedDossiers =
    Array.isArray(obj.dossiers) && obj.dossiers.length > 0
      ? obj.dossiers.map((d, idx) => sanitizeDossier(d, idx))
      : DEFAULT_DOSSIERS.map((d, idx) => sanitizeDossier(d, idx));

  return {
    version: typeof obj.version === 'string' ? obj.version : '3.1',
    misAJourLe:
      typeof obj.misAJourLe === 'string'
        ? obj.misAJourLe
        : new Date().toISOString().slice(0, 10),
    taxonomie: {
      genres: [...OFFICIAL_GENRES],
      publics: [...OFFICIAL_PUBLICS],
      tropes: [...OFFICIAL_TROPES],
      ambiances: [...OFFICIAL_AMBIANCES],
      geographie: [...OFFICIAL_GEOGRAPHIE],
      creatures: [...OFFICIAL_CREATURES],
      tags: Array.isArray(obj.taxonomie?.tags) ? obj.taxonomie.tags : [],
    },
    aPropos: {
      sousTitre: obj.aPropos?.sousTitre ?? '',
      portraitUrl: obj.aPropos?.portraitUrl ?? '',
      portraitLegende: obj.aPropos?.portraitLegende ?? '',
      histoireProjet: obj.aPropos?.histoireProjet ?? '',
      quiSuisJe: obj.aPropos?.quiSuisJe ?? '',
      universDePredilection: obj.aPropos?.universDePredilection ?? '',
      noteDeGarance: obj.aPropos?.noteDeGarance ?? '',
      instagramHandle: obj.aPropos?.instagramHandle ?? '@gxrxnce_reader',
      instagramUrl:
        obj.aPropos?.instagramUrl ?? 'https://www.instagram.com/gxrxnce_reader/',
    },
    maisonsEdition:
      Array.isArray(obj.maisonsEdition) && obj.maisonsEdition.length > 0
        ? obj.maisonsEdition.map((pub, idx) => sanitizePublisher(pub, idx))
        : DEFAULT_PUBLISHERS.map((pub, idx) => sanitizePublisher(pub, idx)),
    dossiers: sanitizedDossiers,
    livres: validBooks.map(sanitizeBook),
  };
}

export function sanitizeBook(raw: Partial<Livre>, idx = 0): Livre {
  const rawAmbiances = Array.isArray(raw.ambiances)
    ? raw.ambiances.map((s) => String(s))
    : [];
  const rawGeographie = Array.isArray(raw.geographie)
    ? raw.geographie.map((s) => String(s))
    : [];

  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : slugify(raw.titre || `livre-${idx + 1}`),
    titre: typeof raw.titre === 'string' ? raw.titre.trim() : 'Titre sans nom',
    auteur: typeof raw.auteur === 'string' ? raw.auteur.trim() : 'Auteur inconnu',
    couverture: typeof raw.couverture === 'string' ? raw.couverture.trim() : '',
    resume: typeof raw.resume === 'string' ? raw.resume.trim() : '',
    editeur: typeof raw.editeur === 'string' ? raw.editeur.trim() : 'Éditeur non précisé',
    dateAjout:
      typeof raw.dateAjout === 'string' && raw.dateAjout.trim()
        ? raw.dateAjout.trim()
        : new Date().toISOString().slice(0, 10),
    genrePrincipal: normalizeOfficialGenre(raw.genrePrincipal),
    tags: Array.isArray(raw.tags) ? raw.tags.map((s) => String(s).trim()).filter(Boolean) : [],
    tropes: Array.isArray(raw.tropes)
      ? filterToOfficialList(raw.tropes.map((s) => String(s)), OFFICIAL_TROPES)
      : [],
    ambiances: filterToOfficialList(rawAmbiances, OFFICIAL_AMBIANCES),
    geographie: filterToOfficialList(
      [...rawGeographie, ...rawAmbiances],
      OFFICIAL_GEOGRAPHIE,
    ),
    creatures: Array.isArray(raw.creatures)
      ? filterToOfficialList(raw.creatures.map((s) => String(s)), OFFICIAL_CREATURES)
      : [],
    spicy: normalizeSpicyLevel(raw.spicy ?? 0),
    infosComplementaires:
      raw.infosComplementaires && typeof raw.infosComplementaires === 'object'
        ? raw.infosComplementaires
        : {},
    serie:
      typeof raw.serie === 'string' && raw.serie.trim()
        ? raw.serie.trim()
        : undefined,
    tome:
      typeof raw.tome === 'number' && Number.isFinite(raw.tome)
        ? raw.tome
        : raw.tome !== undefined
          ? parseTomeNumber(raw.tome)
          : undefined,
    univers:
      typeof raw.univers === 'string' && raw.univers.trim()
        ? raw.univers.trim()
        : undefined,
    coupDeCoeur: Boolean(raw.coupDeCoeur),
    fantasyFrancophone: Boolean(raw.fantasyFrancophone),
    selection: Boolean(raw.selection),
    exemple: Boolean(raw.exemple),
    motifReliure: raw.motifReliure ?? MOTIFS[idx % MOTIFS.length],
  };
}

export function triggerFileDownload(
  content: string,
  filename: string,
  mimeType: string,
): void {
  const blob = new Blob([content], {type: mimeType});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
