import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
import {CatalogueFilters, PageId} from '../types/library';
import {EMPTY_FILTERS} from '../utils/libraryEngine';

export interface RouteState {
  page: PageId;
  bookId?: string;
  cataloguePreset?: Partial<CatalogueFilters>;
}

interface RouterContextValue {
  route: RouteState;
  navigate: (page: PageId, options?: {bookId?: string; cataloguePreset?: Partial<CatalogueFilters>}) => void;
  openBook: (bookId: string) => void;
  openCatalogueWith: (preset: Partial<CatalogueFilters>) => void;
  hrefFor: (page: PageId, bookId?: string) => string;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function parseInitialRoute(): RouteState {
  const hash = window.location.hash.replace(/^#\/?/, '');

  if (hash) {
    const [pathPart, queryPart] = hash.split('?');
    const segments = pathPart.split('/').filter(Boolean);
    const params = new URLSearchParams(queryPart ?? '');

    if (segments[0] === 'catalogue') {
      return {
        page: 'catalogue',
        cataloguePreset: parseFiltersFromParams(params),
      };
    }
    if (segments[0] === 'livre') {
      return {
        page: 'livre',
        bookId: segments[1] ? decodeURIComponent(segments[1]) : params.get('id') ?? undefined,
      };
    }
    if (segments[0] === 'nouveautes') return {page: 'nouveautes'};
    if (segments[0] === 'grimoire') return {page: 'grimoire'};
    if (segments[0] === 'editeurs') return {page: 'editeurs'};
    if (segments[0] === 'a-propos') return {page: 'a-propos'};
    if (segments[0] === 'admin') return {page: 'admin'};
    return {page: 'accueil'};
  }

  // Fallback to HTML entry page attribute or pathname (supports direct catalogue.html / livre.html?id=...)
  const rootEl = document.getElementById('root');
  const dataPage = rootEl?.dataset.page as PageId | undefined;
  const pathname = window.location.pathname.toLowerCase();
  const searchParams = new URLSearchParams(window.location.search);

  if (pathname.endsWith('catalogue.html') || dataPage === 'catalogue') {
    return {
      page: 'catalogue',
      cataloguePreset: parseFiltersFromParams(searchParams),
    };
  }
  if (pathname.endsWith('livre.html') || dataPage === 'livre') {
    return {
      page: 'livre',
      bookId: searchParams.get('id') ?? undefined,
    };
  }
  if (pathname.endsWith('nouveautes.html') || dataPage === 'nouveautes') {
    return {page: 'nouveautes'};
  }
  if (pathname.endsWith('grimoire.html') || dataPage === 'grimoire') {
    return {page: 'grimoire'};
  }
  if (pathname.endsWith('editeurs.html') || dataPage === 'editeurs') {
    return {page: 'editeurs'};
  }
  if (pathname.endsWith('a-propos.html') || dataPage === 'a-propos') {
    return {page: 'a-propos'};
  }
  if (pathname.endsWith('admin.html') || dataPage === 'admin') {
    return {page: 'admin'};
  }
  return {page: 'accueil'};
}

function parseFiltersFromParams(params: URLSearchParams): Partial<CatalogueFilters> {
  const preset: Partial<CatalogueFilters> = {};
  const q = params.get('q');
  const genre = params.get('genre');
  const pub = params.get('public');
  const trope = params.get('trope');
  const ambiance = params.get('ambiance');
  const geographie = params.get('geographie');
  const creature = params.get('creature');
  const spicyRaw = params.get('spicy');
  const coupsDeCoeurRaw = params.get('coupsdecoeur');
  const francophoneRaw = params.get('francophone');
  const editeurParam = params.get('editeur');
  const tag = params.get('tag');

  if (q) preset.recherche = q;
  if (genre) preset.genres = [genre];
  if (pub) preset.publics = [pub];
  if (trope) preset.tropes = [trope];
  if (ambiance) preset.ambiances = [ambiance];
  if (geographie) preset.geographie = [geographie];
  if (creature) preset.creatures = [creature];
  if (spicyRaw !== null && spicyRaw !== '') {
    const n = Number(spicyRaw);
    if (!Number.isNaN(n) && n >= 0 && n <= 3) preset.spicy = Math.round(n);
  }
  if (coupsDeCoeurRaw === '1' || coupsDeCoeurRaw === 'true') {
    preset.coupDeCoeurUniquement = true;
  }
  if (francophoneRaw === '1' || francophoneRaw === 'true') {
    preset.fantasyFrancophoneUniquement = true;
  }
  if (editeurParam) {
    preset.editeurNom = editeurParam;
  }
  if (tag) preset.tags = [tag];
  return preset;
}

function buildHash(page: PageId, options?: {bookId?: string; cataloguePreset?: Partial<CatalogueFilters>}): string {
  if (page === 'accueil') return '#/';
  if (page === 'livre' && options?.bookId) {
    return `#/livre/${encodeURIComponent(options.bookId)}`;
  }
  if (page === 'catalogue') {
    const params = new URLSearchParams();
    const p = options?.cataloguePreset;
    if (p?.recherche) params.set('q', p.recherche);
    if (p?.genres?.[0]) params.set('genre', p.genres[0]);
    if (p?.publics?.[0]) params.set('public', p.publics[0]);
    if (p?.tropes?.[0]) params.set('trope', p.tropes[0]);
    if (p?.ambiances?.[0]) params.set('ambiance', p.ambiances[0]);
    if (p?.geographie?.[0]) params.set('geographie', p.geographie[0]);
    if (p?.creatures?.[0]) params.set('creature', p.creatures[0]);
    if (p?.spicy !== undefined && p?.spicy !== null) params.set('spicy', String(p.spicy));
    if (p?.coupDeCoeurUniquement) params.set('coupsdecoeur', '1');
    if (p?.fantasyFrancophoneUniquement) params.set('francophone', '1');
    if (p?.editeurNom) {
      params.set('editeur', p.editeurNom);
    } else if (p?.editeurs?.[0]) {
      params.set('editeur', p.editeurs[0]);
    }
    if (p?.tags?.[0]) params.set('tag', p.tags[0]);
    const qs = params.toString();
    return qs ? `#/catalogue?${qs}` : '#/catalogue';
  }
  return `#/${page}`;
}

export function RouterProvider({children}: {children: React.ReactNode}) {
  const [route, setRoute] = useState<RouteState>(() => parseInitialRoute());

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseInitialRoute());
      window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const titles: Record<PageId, string> = {
      accueil: 'Pick My Next Read — Catalogue littéraire fantasy',
      catalogue: 'Catalogue — Pick My Next Read',
      livre: 'Fiche livre — Pick My Next Read',
      nouveautes: 'Nouveautés — Pick My Next Read',
      grimoire: 'Grimoire des genres — Pick My Next Read',
      editeurs: 'Maisons d’édition — Pick My Next Read',
      'a-propos': 'À propos — Pick My Next Read',
      admin: 'Administration — Pick My Next Read',
    };
    document.title = titles[route.page];
  }, [route.page]);

  const navigate = useCallback(
    (
      page: PageId,
      options?: {bookId?: string; cataloguePreset?: Partial<CatalogueFilters>},
    ) => {
      const nextHash = buildHash(page, options);
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      setRoute({
        page,
        bookId: options?.bookId,
        cataloguePreset: options?.cataloguePreset
          ? {...EMPTY_FILTERS, ...options.cataloguePreset}
          : undefined,
      });
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [],
  );

  const openBook = useCallback(
    (bookId: string) => {
      navigate('livre', {bookId});
    },
    [navigate],
  );

  const openCatalogueWith = useCallback(
    (preset: Partial<CatalogueFilters>) => {
      navigate('catalogue', {cataloguePreset: preset});
    },
    [navigate],
  );

  const hrefFor = useCallback((page: PageId, bookId?: string): string => {
    return buildHash(page, {bookId});
  }, []);

  return (
    <RouterContext.Provider
      value={{route, navigate, openBook, openCatalogueWith, hrefFor}}
    >
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used within RouterProvider');
  }
  return ctx;
}
