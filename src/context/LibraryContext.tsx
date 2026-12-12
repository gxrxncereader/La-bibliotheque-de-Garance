import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {DEFAULT_LIBRARY_DATA} from '../data/defaultLibrary';
import {
  BibliothequeData,
  ContenuAPropos,
  Livre,
  TaxonomiePersonnalisee,
  TaxonomyKey,
} from '../types/library';
import {
  buildTaxonomy,
  createUniqueId,
  normalizeText,
  validateImportedJson,
} from '../utils/libraryEngine';

const DRAFT_STORAGE_KEY = 'bibliotheque_garance_draft_v5';
const LOCKED_TAXONOMIES: ReadonlySet<TaxonomyKey> = new Set([
  'genres',
  'tropes',
  'ambiances',
  'creatures',
]);

interface LibraryContextValue {
  data: BibliothequeData;
  publishedData: BibliothequeData;
  taxonomy: TaxonomiePersonnalisee;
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
  replaceAllData: (next: BibliothequeData) => void;
  mergeImportedBooks: (books: Livre[], mode: 'merge' | 'replace') => number;
  resetLocalDraft: () => void;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

function saveDraftToStorage(data: BibliothequeData): void {
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage quota exceeded (for example with very large uncompressed covers)
  }
}

export function LibraryProvider({children}: {children: React.ReactNode}) {
  const [publishedData, setPublishedData] = useState<BibliothequeData>(DEFAULT_LIBRARY_DATA);
  const [data, setData] = useState<BibliothequeData>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = validateImportedJson(JSON.parse(saved));
        if (parsed) return parsed;
      }
    } catch {
      // Ignore malformed draft
    }
    return DEFAULT_LIBRARY_DATA;
  });

  const [hasLocalDraft, setHasLocalDraft] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(DRAFT_STORAGE_KEY));
    } catch {
      return false;
    }
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    fetch('./data/bibliotheque.json', {cache: 'no-store'})
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json) return;
        const validated = validateImportedJson(json);
        if (!validated) return;
        setPublishedData(validated);
        const hasSavedDraft = Boolean(localStorage.getItem(DRAFT_STORAGE_KEY));
        if (!hasSavedDraft) {
          setData(validated);
        }
      })
      .catch(() => {
        // Fallback to bundled DEFAULT_LIBRARY_DATA seamlessly
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const commitDraft = (updater: (prev: BibliothequeData) => BibliothequeData) => {
    setData((prev) => {
      const next: BibliothequeData = {
        ...updater(prev),
        misAJourLe: new Date().toISOString().slice(0, 10),
      };
      saveDraftToStorage(next);
      setHasLocalDraft(true);
      return next;
    });
  };

  const taxonomy = useMemo(
    () => buildTaxonomy(data.livres, data.taxonomie),
    [data.livres, data.taxonomie],
  );

  const addBook = (bookInput: Omit<Livre, 'id'> & {id?: string}): Livre => {
    const existingIds = new Set(data.livres.map((b) => b.id));
    const id =
      bookInput.id && !existingIds.has(bookInput.id)
        ? bookInput.id
        : createUniqueId(bookInput.titre, existingIds);

    const newBook: Livre = {
      ...bookInput,
      id,
    };

    commitDraft((prev) => ({
      ...prev,
      livres: [newBook, ...prev.livres],
    }));

    return newBook;
  };

  const updateBook = (id: string, updated: Livre) => {
    commitDraft((prev) => ({
      ...prev,
      livres: prev.livres.map((b) => (b.id === id ? {...updated, id} : b)),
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
    if (LOCKED_TAXONOMIES.has(category)) return;
    const cleaned = value.trim();
    if (!cleaned) return;
    commitDraft((prev) => {
      const existing = prev.taxonomie[category] ?? [];
      if (existing.some((item) => normalizeText(item) === normalizeText(cleaned))) {
        return prev;
      }
      return {
        ...prev,
        taxonomie: {
          ...prev.taxonomie,
          [category]: [...existing, cleaned],
        },
      };
    });
  };

  const renameTaxonomyItem = (
    category: TaxonomyKey,
    oldValue: string,
    newValue: string,
  ) => {
    if (LOCKED_TAXONOMIES.has(category)) return;
    const cleanedNew = newValue.trim();
    if (!cleanedNew) return;
    const oldNorm = normalizeText(oldValue);

    commitDraft((prev) => {
      const updatedTaxList = Array.from(
        new Set(
          (prev.taxonomie[category] ?? []).map((item) =>
            normalizeText(item) === oldNorm ? cleanedNew : item,
          ),
        ),
      );
      if (!updatedTaxList.some((item) => normalizeText(item) === normalizeText(cleanedNew))) {
        updatedTaxList.push(cleanedNew);
      }

      const updatedBooks = prev.livres.map((livre) => {
        if (category === 'genres') {
          return normalizeText(livre.genrePrincipal) === oldNorm
            ? {...livre, genrePrincipal: cleanedNew}
            : livre;
        }
        const list = livre[category] ?? [];
        const nextList = Array.from(
          new Set(
            list.map((item) => (normalizeText(item) === oldNorm ? cleanedNew : item)),
          ),
        );
        return {...livre, [category]: nextList};
      });

      return {
        ...prev,
        taxonomie: {
          ...prev.taxonomie,
          [category]: updatedTaxList,
        },
        livres: updatedBooks,
      };
    });
  };

  const deleteTaxonomyItem = (category: TaxonomyKey, value: string) => {
    if (LOCKED_TAXONOMIES.has(category)) return;
    const targetNorm = normalizeText(value);
    commitDraft((prev) => {
      const updatedTaxList = (prev.taxonomie[category] ?? []).filter(
        (item) => normalizeText(item) !== targetNorm,
      );

      const updatedBooks = prev.livres.map((livre) => {
        if (category === 'genres') {
          return normalizeText(livre.genrePrincipal) === targetNorm
            ? {...livre, genrePrincipal: 'Fantasy'}
            : livre;
        }
        return {
          ...livre,
          [category]: (livre[category] ?? []).filter(
            (item) => normalizeText(item) !== targetNorm,
          ),
        };
      });

      return {
        ...prev,
        taxonomie: {
          ...prev.taxonomie,
          [category]: updatedTaxList,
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

  const replaceAllData = (next: BibliothequeData) => {
    commitDraft(() => next);
  };

  const mergeImportedBooks = (books: Livre[], mode: 'merge' | 'replace'): number => {
    if (mode === 'replace') {
      commitDraft((prev) => ({
        ...prev,
        livres: books,
      }));
      return books.length;
    }

    commitDraft((prev) => {
      const existingById = new Map(prev.livres.map((b) => [b.id, b]));
      for (const book of books) {
        existingById.set(book.id, book);
      }
      return {
        ...prev,
        livres: Array.from(existingById.values()),
      };
    });
    return books.length;
  };

  const resetLocalDraft = () => {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setHasLocalDraft(false);
    setData(publishedData);
  };

  return (
    <LibraryContext.Provider
      value={{
        data,
        publishedData,
        taxonomy,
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
