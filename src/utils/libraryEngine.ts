import {
  BibliothequeData,
  BindingMotif,
  CatalogueFilters,
  Livre,
  TaxonomiePersonnalisee,
} from '../types/library';

export const DEFAULT_AMBIANCES: string[] = [
  'Hivernale & Enneigée',
  'Automnale',
  'Estivale',
  'Printanière & Botanique',
  'Cozy',
  'Gothique & Mystérieuse',
  'Dark Academia',
  'Sombre',
  'Féerique & Onirique',
  'Épique',
  'Maritime',
  'Orientale',
  'Asiatique',
];

export const EMPTY_FILTERS: CatalogueFilters = {
  recherche: '',
  genre: '',
  tropes: [],
  ambiances: [],
  tags: [],
  tri: 'recent',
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

function uniquePreservingOrder(primary: string[], extras: string[]): string[] {
  const map = new Map<string, string>();
  for (const raw of [...primary, ...extras]) {
    const cleaned = raw.trim();
    if (!cleaned) continue;
    const key = normalizeText(cleaned);
    if (!map.has(key)) {
      map.set(key, cleaned);
    }
  }
  return Array.from(map.values());
}

/**
 * Generates all taxonomy lists automatically from the books,
 * merged with custom categories added in Administration.
 */
export function buildTaxonomy(
  livres: Livre[],
  custom?: Partial<TaxonomiePersonnalisee>,
): TaxonomiePersonnalisee {
  return {
    genres: uniqueSorted([
      ...(custom?.genres ?? []),
      ...livres.map((l) => l.genrePrincipal),
    ]),
    tropes: uniqueSorted([
      ...(custom?.tropes ?? []),
      ...livres.flatMap((l) => l.tropes),
    ]),
    ambiances: uniquePreservingOrder(
      custom?.ambiances && custom.ambiances.length > 0
        ? custom.ambiances
        : DEFAULT_AMBIANCES,
      livres.flatMap((l) => l.ambiances),
    ),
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
      livre.resume,
      ...livre.tags,
      ...livre.tropes,
      ...livre.ambiances,
      livre.infosComplementaires?.serie ?? '',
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
 * Combinable AND filtering across search, genre, tropes, ambiances, and tags.
 */
export function filterBooks(livres: Livre[], filters: CatalogueFilters): Livre[] {
  const filtered = livres.filter((livre) => {
    if (!matchesSearch(livre, filters.recherche)) return false;
    if (
      filters.genre &&
      normalizeText(livre.genrePrincipal) !== normalizeText(filters.genre)
    ) {
      return false;
    }
    if (!hasAllValues(livre.tropes, filters.tropes)) return false;
    if (!hasAllValues(livre.ambiances, filters.ambiances)) return false;
    if (!hasAllValues(livre.tags, filters.tags)) return false;
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (filters.tri === 'recent') {
      return (b.dateAjout || '').localeCompare(a.dateAjout || '');
    }
    if (filters.tri === 'ancien') {
      return (a.dateAjout || '').localeCompare(b.dateAjout || '');
    }
    if (filters.tri === 'titre') {
      return a.titre.localeCompare(b.titre, 'fr', {sensitivity: 'base'});
    }
    return a.auteur.localeCompare(b.auteur, 'fr', {sensitivity: 'base'});
  });
  return sorted;
}

/**
 * Dynamic faceted counter: computes how many books would match if a specific option
 * were selected alongside the other active AND filters.
 */
export function countFacetOption(
  livres: Livre[],
  filters: CatalogueFilters,
  facet: 'genre' | 'tropes' | 'ambiances' | 'tags',
  value: string,
): number {
  if (facet === 'genre') {
    const probe: CatalogueFilters = {
      ...filters,
      genre: value,
    };
    return filterBooks(livres, probe).length;
  }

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
  const targetGenre = normalizeText(target.genrePrincipal);
  const targetTropes = new Set(target.tropes.map(normalizeText));
  const targetAmbiances = new Set(target.ambiances.map(normalizeText));
  const targetTags = new Set(target.tags.map(normalizeText));

  const scored: BookRecommendation[] = [];

  for (const candidate of allBooks) {
    if (candidate.id === target.id) continue;
    let score = 0;
    const raisons: string[] = [];

    if (normalizeText(candidate.genrePrincipal) === targetGenre) {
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

    for (const tag of candidate.tags) {
      if (targetTags.has(normalizeText(tag))) {
        score += 1;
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
  'tags',
  'resume',
  'couverture',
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
      livre.tags.join(' | '),
      livre.resume,
      livre.couverture,
      livre.selection ? 'oui' : 'non',
      livre.exemple ? 'oui' : 'non',
      info.serie ?? '',
      info.tome ?? '',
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
    ambiances: ['Hivernale & Enneigée', 'Féerique & Onirique'],
    tags: ['Magie', 'Saga'],
    resume: 'Résumé du livre ici...',
    couverture: './covers/mon-premier-livre.jpg',
    selection: false,
    exemple: false,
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

    const livre: Livre = {
      id,
      titre,
      auteur: getCell(row, 'auteur', 'autrice', 'author') || 'Auteur inconnu',
      editeur: getCell(row, 'editeur', 'maisonedition', 'publisher') || 'Éditeur non précisé',
      dateAjout:
        getCell(row, 'dateajout', 'date', 'ajout') ||
        new Date().toISOString().slice(0, 10),
      genrePrincipal:
        getCell(row, 'genreprincipal', 'genre') || 'Fantasy',
      tropes: splitMultiValue(getCell(row, 'tropes', 'trope')),
      ambiances: splitMultiValue(getCell(row, 'ambiances', 'ambiance')),
      tags: splitMultiValue(getCell(row, 'tags', 'motscles')),
      resume: getCell(row, 'resume', 'synopsis', 'description') || '',
      couverture: getCell(row, 'couverture', 'image', 'cover') || '',
      selection: parseBooleanCell(getCell(row, 'selection', 'coupdecoeur')),
      exemple: parseBooleanCell(getCell(row, 'exemple')),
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
      version: '1.1',
      misAJourLe: new Date().toISOString().slice(0, 10),
      taxonomie: {genres: [], tropes: [], ambiances: DEFAULT_AMBIANCES, tags: []},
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
      livres: validBooks.map(sanitizeBook),
    };
  }

  const obj = raw as Partial<BibliothequeData>;
  if (!Array.isArray(obj.livres)) return null;

  return {
    version: typeof obj.version === 'string' ? obj.version : '1.1',
    misAJourLe:
      typeof obj.misAJourLe === 'string'
        ? obj.misAJourLe
        : new Date().toISOString().slice(0, 10),
    taxonomie: {
      genres: Array.isArray(obj.taxonomie?.genres) ? obj.taxonomie.genres : [],
      tropes: Array.isArray(obj.taxonomie?.tropes) ? obj.taxonomie.tropes : [],
      ambiances:
        Array.isArray(obj.taxonomie?.ambiances) && obj.taxonomie.ambiances.length > 0
          ? obj.taxonomie.ambiances
          : DEFAULT_AMBIANCES,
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
    livres: obj.livres.map(sanitizeBook),
  };
}

function sanitizeBook(raw: Partial<Livre>, idx: number): Livre {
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
    genrePrincipal:
      typeof raw.genrePrincipal === 'string' && raw.genrePrincipal.trim()
        ? raw.genrePrincipal.trim()
        : 'Fantasy',
    tags: Array.isArray(raw.tags) ? raw.tags.map((s) => String(s).trim()).filter(Boolean) : [],
    tropes: Array.isArray(raw.tropes) ? raw.tropes.map((s) => String(s).trim()).filter(Boolean) : [],
    ambiances: Array.isArray(raw.ambiances) ? raw.ambiances.map((s) => String(s).trim()).filter(Boolean) : [],
    infosComplementaires:
      raw.infosComplementaires && typeof raw.infosComplementaires === 'object'
        ? raw.infosComplementaires
        : {},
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
