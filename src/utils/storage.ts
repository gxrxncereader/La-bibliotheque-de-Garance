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
  sanitizePublisher,
} from '../data/defaultPublishers';
import {
  BibliothequeData,
  ContenuAPropos,
  DossierEditorial,
  Livre,
  MaisonEdition,
} from '../types/library';
import {
  normalizeText,
  sanitizeBook,
  validateImportedJson,
} from './libraryEngine';

export const SYNC_STATE_STORAGE_KEY = 'bibliotheque_garance_sync_state';

const LEGACY_DRAFT_KEYS = [
  'bibliotheque_garance_draft_v5',
  'bibliotheque_garance_draft_v4',
  'bibliotheque_garance_draft_v3',
  'bibliotheque_garance_draft_v2',
  'bibliotheque_garance_draft_v1',
  'bibliotheque_garance_draft',
] as const;

export interface AdminDraftOverlay {
  /** Books created or modified in the Admin UI (keyed by book.id). */
  upsertedBooks: Record<string, Livre>;
  /** Insertion order for brand-new books not present in publishedData (newest first). */
  addedBookOrder: string[];
  /** Book IDs from publishedData explicitly removed in the Admin UI. */
  deletedBookIds: string[];
  /** Custom free-form tags added in the Admin UI. */
  addedTags: string[];
  /** Custom free-form tags removed in the Admin UI. */
  removedTags: string[];
  /** Unexported edits to the "À propos" page. */
  aProposOverride: ContenuAPropos | null;
  /** Unexported edits to the "Maisons d'édition" directory. */
  maisonsEditionOverride: MaisonEdition[] | null;
  /** Unexported edits to the "Coulisses du livre" editorial dossiers. */
  dossiersOverride: DossierEditorial[] | null;
  /** ISO date (YYYY-MM-DD) of the last unexported Admin edit. */
  misAJourLe: string | null;
}

export interface PersistedLibraryState {
  schemaVersion: 1;
  repoSignature: string;
  draft: AdminDraftOverlay;
}

export function createEmptyDraftOverlay(): AdminDraftOverlay {
  return {
    upsertedBooks: {},
    addedBookOrder: [],
    deletedBookIds: [],
    addedTags: [],
    removedTags: [],
    aProposOverride: null,
    maisonsEditionOverride: null,
    dossiersOverride: null,
    misAJourLe: null,
  };
}

function stableHash(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0)
    .toString(16)
    .padStart(8, '0')}`;
}

function canonicalBookJson(book: Livre): string {
  const sanitized = sanitizeBook(book);
  return JSON.stringify({
    id: sanitized.id,
    titre: sanitized.titre,
    auteur: sanitized.auteur,
    couverture: sanitized.couverture,
    resume: sanitized.resume,
    editeur: sanitized.editeur,
    dateAjout: sanitized.dateAjout,
    genrePrincipal: sanitized.genrePrincipal,
    tags: sanitized.tags,
    tropes: sanitized.tropes,
    ambiances: sanitized.ambiances,
    geographie: sanitized.geographie ?? [],
    creatures: sanitized.creatures ?? [],
    spicy: sanitized.spicy ?? 0,
    infosComplementaires: sanitized.infosComplementaires ?? {},
    serie: sanitized.serie ?? '',
    tome: sanitized.tome ?? null,
    univers: sanitized.univers ?? '',
    coupDeCoeur: Boolean(sanitized.coupDeCoeur),
    fantasyFrancophone: Boolean(sanitized.fantasyFrancophone),
    selection: Boolean(sanitized.selection),
    exemple: Boolean(sanitized.exemple),
    motifReliure: sanitized.motifReliure ?? '',
  });
}

function areBooksEqual(a: Livre, b: Livre): boolean {
  return canonicalBookJson(a) === canonicalBookJson(b);
}

function areAProposEqual(a: ContenuAPropos, b: ContenuAPropos): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function arePublishersEqual(a: MaisonEdition[], b: MaisonEdition[]): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function areDossiersEqual(a: DossierEditorial[], b: DossierEditorial[]): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Forces the official reference taxonomies to always come from src/data/defaultLibrary.ts
 * and sanitizes every book, publisher, and editorial dossier against them.
 */
export function normalizePublishedData(raw: BibliothequeData): BibliothequeData {
  const validated = validateImportedJson(raw);
  const base = validated ?? raw;
  const publishers =
    Array.isArray(base.maisonsEdition) && base.maisonsEdition.length > 0
      ? base.maisonsEdition.map((pub, idx) => sanitizePublisher(pub, idx))
      : DEFAULT_PUBLISHERS.map((pub, idx) => sanitizePublisher(pub, idx));

  const dossiers =
    Array.isArray(base.dossiers) && base.dossiers.length > 0
      ? base.dossiers.map((d, idx) => sanitizeDossier(d, idx))
      : DEFAULT_DOSSIERS.map((d, idx) => sanitizeDossier(d, idx));

  return {
    ...base,
    taxonomie: {
      genres: [...OFFICIAL_GENRES],
      publics: [...OFFICIAL_PUBLICS],
      tropes: [...OFFICIAL_TROPES],
      ambiances: [...OFFICIAL_AMBIANCES],
      geographie: [...OFFICIAL_GEOGRAPHIE],
      creatures: [...OFFICIAL_CREATURES],
      tags: Array.isArray(base.taxonomie?.tags) ? [...base.taxonomie.tags] : [],
    },
    maisonsEdition: publishers,
    dossiers,
    livres: base.livres.map((book, idx) => sanitizeBook(book, idx)),
  };
}

/**
 * Computes a deterministic fingerprint of the repository JSON + official reference lists.
 * Any change to public/data/bibliotheque.json or src/data/defaultLibrary.ts changes this signature.
 */
export function computeLibrarySignature(published: BibliothequeData): string {
  const normalized = normalizePublishedData(published);
  const payload = JSON.stringify({
    version: normalized.version,
    misAJourLe: normalized.misAJourLe,
    official: {
      genres: OFFICIAL_GENRES,
      publics: OFFICIAL_PUBLICS,
      tropes: OFFICIAL_TROPES,
      ambiances: OFFICIAL_AMBIANCES,
      geographie: OFFICIAL_GEOGRAPHIE,
      creatures: OFFICIAL_CREATURES,
    },
    tags: normalized.taxonomie.tags,
    aPropos: normalized.aPropos,
    maisonsEdition: normalized.maisonsEdition ?? [],
    dossiers: normalized.dossiers ?? [],
    livres: normalized.livres.map((b) => canonicalBookJson(b)),
  });
  return `${normalized.version}:${normalized.livres.length}:${stableHash(payload)}`;
}

export function hasDraftChanges(draft: AdminDraftOverlay): boolean {
  return (
    Object.keys(draft.upsertedBooks).length > 0 ||
    draft.deletedBookIds.length > 0 ||
    draft.addedTags.length > 0 ||
    draft.removedTags.length > 0 ||
    draft.aProposOverride !== null ||
    draft.maisonsEditionOverride !== null ||
    draft.dossiersOverride !== null
  );
}

function isStorageAvailable(): boolean {
  return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
}

function sanitizeDraftOverlay(raw: unknown): AdminDraftOverlay {
  if (!raw || typeof raw !== 'object') return createEmptyDraftOverlay();
  const obj = raw as Partial<AdminDraftOverlay>;

  const upsertedBooks: Record<string, Livre> = {};
  if (obj.upsertedBooks && typeof obj.upsertedBooks === 'object') {
    let idx = 0;
    for (const [key, value] of Object.entries(obj.upsertedBooks)) {
      if (value && typeof value === 'object' && 'titre' in value) {
        const clean = sanitizeBook({...value, id: value.id || key}, idx);
        upsertedBooks[clean.id] = clean;
        idx += 1;
      }
    }
  }

  const addedBookOrder = Array.isArray(obj.addedBookOrder)
    ? obj.addedBookOrder.filter((id): id is string => typeof id === 'string' && Boolean(upsertedBooks[id]))
    : [];

  const deletedBookIds = Array.isArray(obj.deletedBookIds)
    ? Array.from(new Set(obj.deletedBookIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)))
    : [];

  const addedTags = Array.isArray(obj.addedTags)
    ? obj.addedTags.map((t) => String(t).trim()).filter(Boolean)
    : [];

  const removedTags = Array.isArray(obj.removedTags)
    ? obj.removedTags.map((t) => String(t).trim()).filter(Boolean)
    : [];

  const aProposOverride =
    obj.aProposOverride && typeof obj.aProposOverride === 'object'
      ? (obj.aProposOverride as ContenuAPropos)
      : null;

  const maisonsEditionOverride =
    Array.isArray(obj.maisonsEditionOverride) && obj.maisonsEditionOverride.length > 0
      ? obj.maisonsEditionOverride.map((pub, idx) => sanitizePublisher(pub, idx))
      : null;

  const dossiersOverride =
    Array.isArray(obj.dossiersOverride)
      ? obj.dossiersOverride.map((d, idx) => sanitizeDossier(d, idx))
      : null;

  const misAJourLe = typeof obj.misAJourLe === 'string' ? obj.misAJourLe : null;

  return {
    upsertedBooks,
    addedBookOrder,
    deletedBookIds,
    addedTags,
    removedTags,
    aProposOverride,
    maisonsEditionOverride,
    dossiersOverride,
    misAJourLe,
  };
}

/**
 * Cleans up old full-snapshot draft keys (v1..v5) so stale categories and outdated
 * copies of bibliotheque.json can never override repository updates.
 * Preserves any genuinely user-created books (IDs absent from publishedData and not sample books).
 */
function migrateLegacyDraftsIfAny(published: BibliothequeData): AdminDraftOverlay | null {
  if (!isStorageAvailable()) return null;

  const publishedIds = new Set(published.livres.map((b) => b.id));
  let migrated: AdminDraftOverlay | null = null;

  for (const legacyKey of LEGACY_DRAFT_KEYS) {
    try {
      const raw = localStorage.getItem(legacyKey);
      if (!raw) continue;

      if (!migrated) {
        const parsed = validateImportedJson(JSON.parse(raw));
        if (parsed) {
          const customNewBooks = parsed.livres.filter(
            (book) => !publishedIds.has(book.id) && !book.exemple,
          );
          if (customNewBooks.length > 0) {
            const draft = createEmptyDraftOverlay();
            for (const book of customNewBooks) {
              const clean = sanitizeBook(book);
              draft.upsertedBooks[clean.id] = clean;
              draft.addedBookOrder.push(clean.id);
            }
            draft.misAJourLe = parsed.misAJourLe || new Date().toISOString().slice(0, 10);
            migrated = draft;
          }
        }
      }

      localStorage.removeItem(legacyKey);
    } catch {
      try {
        localStorage.removeItem(legacyKey);
      } catch {
        // Ignore storage errors
      }
    }
  }

  return migrated;
}

export function loadPersistedState(published: BibliothequeData): PersistedLibraryState {
  const currentSignature = computeLibrarySignature(published);

  if (!isStorageAvailable()) {
    return {
      schemaVersion: 1,
      repoSignature: currentSignature,
      draft: createEmptyDraftOverlay(),
    };
  }

  try {
    const raw = localStorage.getItem(SYNC_STATE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedLibraryState>;
      if (parsed && parsed.schemaVersion === 1 && parsed.draft) {
        // Clean any leftover legacy keys quietly
        for (const legacyKey of LEGACY_DRAFT_KEYS) {
          localStorage.removeItem(legacyKey);
        }
        return {
          schemaVersion: 1,
          repoSignature:
            typeof parsed.repoSignature === 'string' ? parsed.repoSignature : '',
          draft: sanitizeDraftOverlay(parsed.draft),
        };
      }
    }
  } catch {
    // Ignore corrupted storage and reset cleanly below
  }

  const migratedDraft = migrateLegacyDraftsIfAny(published);
  const initialState: PersistedLibraryState = {
    schemaVersion: 1,
    repoSignature: currentSignature,
    draft: migratedDraft ?? createEmptyDraftOverlay(),
  };
  savePersistedState(initialState);
  return initialState;
}

export function savePersistedState(state: PersistedLibraryState): void {
  if (!isStorageAvailable()) return;
  try {
    localStorage.setItem(SYNC_STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota exceeded (e.g. very large uncompressed covers)
  }
}

export function clearDraftOverlay(repoSignature: string): void {
  savePersistedState({
    schemaVersion: 1,
    repoSignature,
    draft: createEmptyDraftOverlay(),
  });
}

/**
 * Computes a minimal AdminDraftOverlay representing the exact delta between
 * the live repository data (published) and the desired Admin state (target).
 */
export function computeDraftFromTarget(
  published: BibliothequeData,
  target: BibliothequeData,
): AdminDraftOverlay {
  const normPublished = normalizePublishedData(published);
  const normTarget = normalizePublishedData(target);

  const publishedById = new Map(normPublished.livres.map((b) => [b.id, b]));
  const targetById = new Map(normTarget.livres.map((b) => [b.id, b]));

  const upsertedBooks: Record<string, Livre> = {};
  const addedBookOrder: string[] = [];

  for (const book of normTarget.livres) {
    const clean = sanitizeBook(book);
    const pubBook = publishedById.get(clean.id);
    if (!pubBook) {
      upsertedBooks[clean.id] = clean;
      addedBookOrder.push(clean.id);
    } else if (!areBooksEqual(pubBook, clean)) {
      upsertedBooks[clean.id] = clean;
    }
  }

  const deletedBookIds: string[] = [];
  for (const pubBook of normPublished.livres) {
    if (!targetById.has(pubBook.id)) {
      deletedBookIds.push(pubBook.id);
    }
  }

  const pubTagNorms = new Set(normPublished.taxonomie.tags.map(normalizeText));
  const targetTagNorms = new Set(normTarget.taxonomie.tags.map(normalizeText));

  const addedTags = normTarget.taxonomie.tags.filter(
    (tag) => !pubTagNorms.has(normalizeText(tag)),
  );
  const removedTags = normPublished.taxonomie.tags.filter(
    (tag) => !targetTagNorms.has(normalizeText(tag)),
  );

  const aProposOverride = areAProposEqual(normPublished.aPropos, normTarget.aPropos)
    ? null
    : normTarget.aPropos;

  const pubPublishers = normPublished.maisonsEdition ?? DEFAULT_PUBLISHERS;
  const targetPublishers = normTarget.maisonsEdition ?? DEFAULT_PUBLISHERS;
  const maisonsEditionOverride = arePublishersEqual(pubPublishers, targetPublishers)
    ? null
    : targetPublishers;

  const pubDossiers = normPublished.dossiers ?? DEFAULT_DOSSIERS;
  const targetDossiers =
    Array.isArray(target.dossiers)
      ? target.dossiers.map((d, idx) => sanitizeDossier(d, idx))
      : pubDossiers;
  const dossiersOverride = areDossiersEqual(pubDossiers, targetDossiers)
    ? null
    : targetDossiers;

  const draft: AdminDraftOverlay = {
    upsertedBooks,
    addedBookOrder,
    deletedBookIds,
    addedTags,
    removedTags,
    aProposOverride,
    maisonsEditionOverride,
    dossiersOverride,
    misAJourLe: null,
  };

  if (hasDraftChanges(draft)) {
    draft.misAJourLe = new Date().toISOString().slice(0, 10);
  }

  return draft;
}

/**
 * Reconciles the latest repository data (published) with any unexported Admin draft edits:
 * - Official lists (Genres, Tropes, Ambiances, Créatures) ALWAYS come from src/data/defaultLibrary.ts.
 * - New or updated books in public/data/bibliotheque.json automatically appear.
 * - Unexported Admin edits/additions/deletions are preserved and sanitized against live official lists.
 * - Overrides that are now identical to publishedData are automatically pruned.
 */
export function reconcileWithPublished(
  published: BibliothequeData,
  rawDraft: AdminDraftOverlay,
): {
  data: BibliothequeData;
  draft: AdminDraftOverlay;
  hasDraft: boolean;
  repoSignature: string;
} {
  const normPublished = normalizePublishedData(published);
  const repoSignature = computeLibrarySignature(normPublished);
  const publishedById = new Map(normPublished.livres.map((b) => [b.id, b]));

  const sanitizedDraft = sanitizeDraftOverlay(rawDraft);

  // 1. Keep deletedBookIds only for IDs that still exist in publishedData
  const deletedSet = new Set(
    sanitizedDraft.deletedBookIds.filter((id) => publishedById.has(id)),
  );

  // 2. Re-sanitize upsertedBooks against live official lists and prune any that match publishedData
  const nextUpserted: Record<string, Livre> = {};
  for (const [id, book] of Object.entries(sanitizedDraft.upsertedBooks)) {
    const clean = sanitizeBook({...book, id});
    const pubBook = publishedById.get(clean.id);
    if (pubBook && areBooksEqual(pubBook, clean)) {
      continue;
    }
    nextUpserted[clean.id] = clean;
    // If re-upserted, ensure it's not marked deleted
    deletedSet.delete(clean.id);
  }

  // 3. Preserve order of brand-new Admin books (not in publishedData)
  const addedOrderSet = new Set<string>();
  const nextAddedOrder: string[] = [];
  for (const id of sanitizedDraft.addedBookOrder) {
    if (nextUpserted[id] && !publishedById.has(id) && !addedOrderSet.has(id)) {
      addedOrderSet.add(id);
      nextAddedOrder.push(id);
    }
  }
  for (const id of Object.keys(nextUpserted)) {
    if (!publishedById.has(id) && !addedOrderSet.has(id)) {
      addedOrderSet.add(id);
      nextAddedOrder.push(id);
    }
  }

  // 4. Reconcile custom tags (only non-locked 'tags')
  const pubTagNorms = new Set(normPublished.taxonomie.tags.map(normalizeText));
  const nextAddedTags = sanitizedDraft.addedTags.filter(
    (tag) => !pubTagNorms.has(normalizeText(tag)),
  );
  const nextRemovedTags = sanitizedDraft.removedTags.filter((tag) =>
    pubTagNorms.has(normalizeText(tag)),
  );

  const removedTagNorms = new Set(nextRemovedTags.map(normalizeText));
  const mergedTagsMap = new Map<string, string>();
  for (const tag of normPublished.taxonomie.tags) {
    const norm = normalizeText(tag);
    if (!removedTagNorms.has(norm) && !mergedTagsMap.has(norm)) {
      mergedTagsMap.set(norm, tag);
    }
  }
  for (const tag of nextAddedTags) {
    const norm = normalizeText(tag);
    if (!mergedTagsMap.has(norm)) {
      mergedTagsMap.set(norm, tag);
    }
  }

  // 5. Reconcile À propos & Maisons d'édition
  const nextAProposOverride =
    sanitizedDraft.aProposOverride &&
    !areAProposEqual(normPublished.aPropos, sanitizedDraft.aProposOverride)
      ? sanitizedDraft.aProposOverride
      : null;

  const publishedPublishers = normPublished.maisonsEdition ?? DEFAULT_PUBLISHERS;
  const nextMaisonsEditionOverride =
    sanitizedDraft.maisonsEditionOverride &&
    !arePublishersEqual(publishedPublishers, sanitizedDraft.maisonsEditionOverride)
      ? sanitizedDraft.maisonsEditionOverride
      : null;

  const publishedDossiers = normPublished.dossiers ?? DEFAULT_DOSSIERS;
  const nextDossiersOverride =
    sanitizedDraft.dossiersOverride &&
    !areDossiersEqual(publishedDossiers, sanitizedDraft.dossiersOverride)
      ? sanitizedDraft.dossiersOverride
      : null;

  const prunedDraft: AdminDraftOverlay = {
    upsertedBooks: nextUpserted,
    addedBookOrder: nextAddedOrder,
    deletedBookIds: Array.from(deletedSet),
    addedTags: nextAddedTags,
    removedTags: nextRemovedTags,
    aProposOverride: nextAProposOverride,
    maisonsEditionOverride: nextMaisonsEditionOverride,
    dossiersOverride: nextDossiersOverride,
    misAJourLe: sanitizedDraft.misAJourLe,
  };

  const hasDraft = hasDraftChanges(prunedDraft);
  if (!hasDraft) {
    prunedDraft.misAJourLe = null;
  }

  // 6. Assemble merged books: new Admin books first, then published books (updated or preserved)
  const mergedBooks: Livre[] = [];
  for (const id of nextAddedOrder) {
    if (nextUpserted[id]) {
      mergedBooks.push(nextUpserted[id]);
    }
  }
  for (const pubBook of normPublished.livres) {
    if (deletedSet.has(pubBook.id)) continue;
    mergedBooks.push(nextUpserted[pubBook.id] ?? pubBook);
  }

  const mergedData: BibliothequeData = {
    version: normPublished.version,
    misAJourLe:
      hasDraft && prunedDraft.misAJourLe
        ? prunedDraft.misAJourLe
        : normPublished.misAJourLe,
    taxonomie: {
      genres: [...OFFICIAL_GENRES],
      publics: [...OFFICIAL_PUBLICS],
      tropes: [...OFFICIAL_TROPES],
      ambiances: [...OFFICIAL_AMBIANCES],
      geographie: [...OFFICIAL_GEOGRAPHIE],
      creatures: [...OFFICIAL_CREATURES],
      tags: Array.from(mergedTagsMap.values()),
    },
    aPropos: nextAProposOverride ?? normPublished.aPropos,
    maisonsEdition: nextMaisonsEditionOverride ?? publishedPublishers,
    dossiers: nextDossiersOverride ?? publishedDossiers,
    livres: mergedBooks,
  };

  return {
    data: mergedData,
    draft: prunedDraft,
    hasDraft,
    repoSignature,
  };
}
