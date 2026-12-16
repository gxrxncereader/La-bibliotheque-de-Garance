import React, {createContext, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {DEFAULT_DOSSIERS, sanitizeDossier} from '../data/defaultDossiers';
import {DEFAULT_LIBRARY_DATA} from '../data/defaultLibrary';
import {DEFAULT_PUBLISHERS, sanitizePublisher} from '../data/defaultPublishers';
import {
  BibliothequeData,
  ContenuAPropos,
  DossierEditorial,
  Livre,
  MaisonEdition,
  TaxonomiePersonnalisee,
  TaxonomyKey,
} from '../types/library';
import {
  buildTaxonomy,
  createUniqueId,
  normalizeText,
  sanitizeBook,
  validateImportedJson,
} from '../utils/libraryEngine';
import {
  SYNC_STATE_STORAGE_KEY,
  clearDraftOverlay,
  computeDraftFromTarget,
  computeLibrarySignature,
  loadPersistedState,
  normalizePublishedData,
  reconcileWithPublished,
  savePersistedState,
} from '../utils/storage';

const LOCKED_TAXONOMIES: ReadonlySet<TaxonomyKey> = new Set([
  'genres',
  'publics',
  'tropes',
  'ambiances',
  'geographie',
  'creatures',
]);

interface LibraryContextValue {
  data: BibliothequeData;
  publishedData: BibliothequeData;
  taxonomy: TaxonomiePersonnalisee;
  maisonsEdition: MaisonEdition[];
  dossiers: DossierEditorial[];
  hasLocalDraft: boolean;
  isLoading: boolean;
  addBook: (book: Omit<Livre, 'id'> & {id?: string}) => Livre;
  updateBook: (id: string, updated: Livre) => void;
  deleteBook: (id: string) => void;
  deleteAllSampleBooks: () => number;
  addTaxonomyItem: (category: TaxonomyKey, value: string) => void;
  renameTaxonomyItem: (category: TaxonomyKey, oldValue: string, newValue: string) => void;
  deleteTaxonomyItem: (category: TaxonomyKey, value: string) => void;
  updateAPropos: (next: ContenuAPropos) => void;
  updateMaisonsEdition: (next: MaisonEdition[]) => void;
  updateDossiers: (next: DossierEditorial[]) => void;
  replaceAllData: (next: BibliothequeData) => void;
  mergeImportedBooks: (books: Livre[], mode: 'merge' | 'replace') => number;
  resetLocalDraft: () => void;
  getExportableData: () => BibliothequeData;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

const INITIAL_PUBLISHED = normalizePublishedData(DEFAULT_LIBRARY_DATA);

export function LibraryProvider({children}: {children: React.ReactNode}) {
  const initialHydration = useMemo(() => {
    const persisted = loadPersistedState(INITIAL_PUBLISHED);
    const reconciled = reconcileWithPublished(INITIAL_PUBLISHED, persisted.draft);

    // If the repository JSON/official lists changed since the last visit, immediately
    // persist the refreshed signature + reconciled draft to localStorage.
    if (persisted.repoSignature !== reconciled.repoSignature) {
      savePersistedState({
        schemaVersion: 1,
        repoSignature: reconciled.repoSignature,
        draft: reconciled.draft,
      });
    }

    return reconciled;
  }, []);

  const [publishedData, setPublishedData] = useState<BibliothequeData>(INITIAL_PUBLISHED);
  const [data, setData] = useState<BibliothequeData>(initialHydration.data);
  const [hasLocalDraft, setHasLocalDraft] = useState<boolean>(initialHydration.hasDraft);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const publishedRef = useRef<BibliothequeData>(publishedData);
  publishedRef.current = publishedData;
  const dataRef = useRef<BibliothequeData>(data);
  dataRef.current = data;

  useEffect(() => {
    let active = true;

    const baseUrl = import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`;

    fetch(`${baseUrl}data/bibliotheque.json`, {cache: 'no-store'})
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json) return;
        const validated = validateImportedJson(json);
        if (!validated) return;

        const normalizedPublished = normalizePublishedData(validated);
        const persisted = loadPersistedState(normalizedPublished);
        const reconciled = reconcileWithPublished(normalizedPublished, persisted.draft);

        publishedRef.current = normalizedPublished;
        setPublishedData(normalizedPublished);
        setData(reconciled.data);
        setHasLocalDraft(reconciled.hasDraft);

        // Always update stored repoSignature when bibliotheque.json changed
        if (
          persisted.repoSignature !== reconciled.repoSignature ||
          JSON.stringify(persisted.draft) !== JSON.stringify(reconciled.draft)
        ) {
          savePersistedState({
            schemaVersion: 1,
            repoSignature: reconciled.repoSignature,
            draft: reconciled.draft,
          });
        }
      })
      .catch(() => {
        // Fallback seamlessly to bundled INITIAL_PUBLISHED
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Keep multiple open tabs (e.g. Admin and public catalog) synchronized automatically
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== SYNC_STATE_STORAGE_KEY) return;
      const currentPublished = publishedRef.current;
      const persisted = loadPersistedState(currentPublished);
      const reconciled = reconcileWithPublished(currentPublished, persisted.draft);
      setData(reconciled.data);
      setHasLocalDraft(reconciled.hasDraft);
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const commitDraft = (updater: (prev: BibliothequeData) => BibliothequeData) => {
    const currentPublished = publishedRef.current;
    const candidateTarget = updater(dataRef.current);
    const nextDraft = computeDraftFromTarget(currentPublished, candidateTarget);
    const reconciled = reconcileWithPublished(currentPublished, nextDraft);

    savePersistedState({
      schemaVersion: 1,
      repoSignature: reconciled.repoSignature,
      draft: reconciled.draft,
    });

    dataRef.current = reconciled.data;
    setData(reconciled.data);
    setHasLocalDraft(reconciled.hasDraft);
  };

  // Official Genres, Tropes, Ambiances, and Créatures always come directly from
  // src/data/defaultLibrary.ts; only custom free-form tags merge from data/Admin.
  const taxonomy = useMemo(
    () => buildTaxonomy(data.livres, data.taxonomie),
    [data.livres, data.taxonomie],
  );

  const maisonsEdition = useMemo(
    () =>
      data.maisonsEdition && data.maisonsEdition.length > 0
        ? data.maisonsEdition
        : DEFAULT_PUBLISHERS,
    [data.maisonsEdition],
  );

  const dossiers = useMemo(
    () => (Array.isArray(data.dossiers) ? data.dossiers : DEFAULT_DOSSIERS),
    [data.dossiers],
  );

  const addBook = (bookInput: Omit<Livre, 'id'> & {id?: string}): Livre => {
    const existingIds = new Set(data.livres.map((b) => b.id));
    const id =
      bookInput.id && !existingIds.has(bookInput.id)
        ? bookInput.id
        : createUniqueId(bookInput.titre, existingIds);

    const newBook: Livre = sanitizeBook({
      ...bookInput,
      id,
    });

    commitDraft((prev) => ({
      ...prev,
      livres: [newBook, ...prev.livres],
    }));

    return newBook;
  };

  const updateBook = (id: string, updated: Livre) => {
    const cleanUpdated = sanitizeBook({...updated, id});
    commitDraft((prev) => ({
      ...prev,
      livres: prev.livres.map((b) => (b.id === id ? cleanUpdated : b)),
    }));
  };

  const deleteBook = (id: string) => {
    commitDraft((prev) => ({
      ...prev,
      livres: prev.livres.filter((b) => b.id !== id),
    }));
  };

  const deleteAllSampleBooks = (): number => {
    const count = data.livres.filter((b) => b.exemple).length;
    if (count === 0) return 0;
    commitDraft((prev) => ({
      ...prev,
      livres: prev.livres.filter((b) => !b.exemple),
    }));
    return count;
  };

  const addTaxonomyItem = (category: TaxonomyKey, value: string) => {
    if (LOCKED_TAXONOMIES.has(category) || category !== 'tags') return;
    const cleaned = value.trim();
    if (!cleaned) return;
    commitDraft((prev) => {
      const existing = prev.taxonomie.tags ?? [];
      if (existing.some((item) => normalizeText(item) === normalizeText(cleaned))) {
        return prev;
      }
      return {
        ...prev,
        taxonomie: {
          ...prev.taxonomie,
          tags: [...existing, cleaned],
        },
      };
    });
  };

  const renameTaxonomyItem = (
    category: TaxonomyKey,
    oldValue: string,
    newValue: string,
  ) => {
    if (LOCKED_TAXONOMIES.has(category) || category !== 'tags') return;
    const cleanedNew = newValue.trim();
    if (!cleanedNew) return;
    const oldNorm = normalizeText(oldValue);

    commitDraft((prev) => {
      const updatedTaxList = Array.from(
        new Set(
          (prev.taxonomie.tags ?? []).map((item) =>
            normalizeText(item) === oldNorm ? cleanedNew : item,
          ),
        ),
      );
      if (!updatedTaxList.some((item) => normalizeText(item) === normalizeText(cleanedNew))) {
        updatedTaxList.push(cleanedNew);
      }

      const updatedBooks = prev.livres.map((livre) => {
        const list = livre.tags ?? [];
        const nextList = Array.from(
          new Set(
            list.map((item) => (normalizeText(item) === oldNorm ? cleanedNew : item)),
          ),
        );
        return {...livre, tags: nextList};
      });

      return {
        ...prev,
        taxonomie: {
          ...prev.taxonomie,
          tags: updatedTaxList,
        },
        livres: updatedBooks,
      };
    });
  };

  const deleteTaxonomyItem = (category: TaxonomyKey, value: string) => {
    if (LOCKED_TAXONOMIES.has(category) || category !== 'tags') return;
    const targetNorm = normalizeText(value);
    commitDraft((prev) => {
      const updatedTaxList = (prev.taxonomie.tags ?? []).filter(
        (item) => normalizeText(item) !== targetNorm,
      );

      const updatedBooks = prev.livres.map((livre) => ({
        ...livre,
        tags: (livre.tags ?? []).filter((item) => normalizeText(item) !== targetNorm),
      }));

      return {
        ...prev,
        taxonomie: {
          ...prev.taxonomie,
          tags: updatedTaxList,
        },
        livres: updatedBooks,
      };
    });
  };

  const updateAPropos = (next: ContenuAPropos) => {
    commitDraft((prev) => ({
      ...prev,
      aPropos: next,
    }));
  };

  const updateMaisonsEdition = (next: MaisonEdition[]) => {
    const cleaned = next.map((pub, idx) => sanitizePublisher(pub, idx));
    commitDraft((prev) => ({
      ...prev,
      maisonsEdition: cleaned,
    }));
  };

  const updateDossiers = (next: DossierEditorial[]) => {
    const cleaned = next.map((d, idx) => sanitizeDossier(d, idx));
    commitDraft((prev) => ({
      ...prev,
      dossiers: cleaned,
    }));
  };

  const replaceAllData = (next: BibliothequeData) => {
    commitDraft(() => next);
  };

  const mergeImportedBooks = (books: Livre[], mode: 'merge' | 'replace'): number => {
    const cleanBooks = books.map((book, idx) => sanitizeBook(book, idx));
    if (mode === 'replace') {
      commitDraft((prev) => ({
        ...prev,
        livres: cleanBooks,
      }));
      return cleanBooks.length;
    }

    commitDraft((prev) => {
      const existingById = new Map(prev.livres.map((b) => [b.id, b]));
      for (const book of cleanBooks) {
        existingById.set(book.id, book);
      }
      return {
        ...prev,
        livres: Array.from(existingById.values()),
      };
    });
    return cleanBooks.length;
  };

  const resetLocalDraft = () => {
    const currentPublished = normalizePublishedData(publishedRef.current);
    const repoSignature = computeLibrarySignature(currentPublished);
    clearDraftOverlay(repoSignature);
    setHasLocalDraft(false);
    dataRef.current = currentPublished;
    setData(currentPublished);
  };

  const getExportableData = (): BibliothequeData => {
    const currentPublished = publishedRef.current;
    const persisted = loadPersistedState(currentPublished);
    const fromStorage = reconcileWithPublished(currentPublished, persisted.draft);
    const inMemoryDraft = computeDraftFromTarget(currentPublished, dataRef.current);
    const mergedDraft = {
      ...fromStorage.draft,
      upsertedBooks: {
        ...fromStorage.draft.upsertedBooks,
        ...inMemoryDraft.upsertedBooks,
      },
      addedBookOrder: Array.from(
        new Set([
          ...inMemoryDraft.addedBookOrder,
          ...fromStorage.draft.addedBookOrder,
        ]),
      ),
      deletedBookIds: Array.from(
        new Set([
          ...fromStorage.draft.deletedBookIds,
          ...inMemoryDraft.deletedBookIds,
        ]),
      ),
      addedTags: Array.from(
        new Set([...fromStorage.draft.addedTags, ...inMemoryDraft.addedTags]),
      ),
      removedTags: Array.from(
        new Set([...fromStorage.draft.removedTags, ...inMemoryDraft.removedTags]),
      ),
      aProposOverride:
        inMemoryDraft.aProposOverride ?? fromStorage.draft.aProposOverride,
      maisonsEditionOverride:
        inMemoryDraft.maisonsEditionOverride ??
        fromStorage.draft.maisonsEditionOverride,
      dossiersOverride:
        inMemoryDraft.dossiersOverride ?? fromStorage.draft.dossiersOverride,
      misAJourLe: inMemoryDraft.misAJourLe ?? fromStorage.draft.misAJourLe,
    };

    return reconcileWithPublished(currentPublished, mergedDraft).data;
  };

  return (
    <LibraryContext.Provider
      value={{
        data,
        publishedData,
        taxonomy,
        maisonsEdition,
        dossiers,
        hasLocalDraft,
        isLoading,
        addBook,
        updateBook,
        deleteBook,
        deleteAllSampleBooks,
        addTaxonomyItem,
        renameTaxonomyItem,
        deleteTaxonomyItem,
        updateAPropos,
        updateMaisonsEdition,
        updateDossiers,
        replaceAllData,
        mergeImportedBooks,
        resetLocalDraft,
        getExportableData,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error('useLibrary must be used within LibraryProvider');
  }
  return ctx;
}
