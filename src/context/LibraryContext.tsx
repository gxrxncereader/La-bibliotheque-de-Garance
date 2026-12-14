import React, {createContext, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {DEFAULT_LIBRARY_DATA} from '../data/defaultLibrary';
import {DEFAULT_PUBLISHERS, sanitizePublisher} from '../data/defaultPublishers';
import {
  BibliothequeData,
  ContenuAPropos,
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
  replaceAllData: (next: BibliothequeData) => void;
  mergeImportedBooks: (books: Livre[], mode: 'merge' | 'replace') => number;
  resetLocalDraft: () => void;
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

  useEffect(() => {
    let active = true;

    fetch('./data/bibliotheque.json', {cache: 'no-store'})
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
    setData((prev) => {
      const currentPublished = publishedRef.current;
      const candidateTarget = updater(prev);
      const nextDraft = computeDraftFromTarget(currentPublished, candidateTarget);
      const reconciled = reconcileWithPublished(currentPublished, nextDraft);

      savePersistedState({
        schemaVersion: 1,
        repoSignature: reconciled.repoSignature,
        draft: reconciled.draft,
      });

      setHasLocalDraft(reconciled.hasDraft);
      return reconciled.data;
    });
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
    setData(currentPublished);
  };

  return (
    <LibraryContext.Provider
      value={{
        data,
        publishedData,
        taxonomy,
        maisonsEdition,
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
        replaceAllData,
        mergeImportedBooks,
        resetLocalDraft,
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
