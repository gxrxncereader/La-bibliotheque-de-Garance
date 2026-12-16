import React, {createContext, useCallback, useContext, useEffect, useMemo} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import {CatalogueFilters, PageId} from '../types/library';
import {EMPTY_FILTERS} from '../utils/libraryEngine';

export interface RouteState {
  page: PageId;
  bookId?: string;
  cataloguePreset?: Partial<CatalogueFilters>;
}

interface RouterContextValue {
  route: RouteState;
  navigate: (
    page: PageId,
    options?: {bookId?: string; cataloguePreset?: Partial<CatalogueFilters>},
  ) => void;
  openBook: (bookId: string) => void;
  openCatalogueWith: (preset: Partial<CatalogueFilters>) => void;
  hrefFor: (page: PageId, bookId?: string) => string;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function getRouterBasename(): string {
  if (typeof window !== 'undefined') {
    if (
      window.location.pathname === '/PickMyNextRead' ||
      window.location.pathname.startsWith('/PickMyNextRead/')
    ) {
      return '/PickMyNextRead';
    }
  }
  const viteBase = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  if (viteBase && viteBase !== '.' && viteBase.startsWith('/')) {
    return viteBase;
  }
  return '';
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
  const formatParam = params.get('format');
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
  if (formatParam === 'oneshot' || formatParam === 'saga') {
    preset.format = formatParam;
  }
  if (tag) preset.tags = [tag];
  return preset;
}

export function buildCleanPath(
  page: PageId,
  options?: {bookId?: string; cataloguePreset?: Partial<CatalogueFilters>},
): string {
  if (page === 'accueil') return '/';
  if (page === 'livre') {
    return options?.bookId ? `/livre/${encodeURIComponent(options.bookId)}` : '/livre';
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
    if (p?.format === 'oneshot' || p?.format === 'saga') {
      params.set('format', p.format);
    }
    if (p?.tags?.[0]) params.set('tag', p.tags[0]);
    const qs = params.toString();
    return qs ? `/catalogue?${qs}` : '/catalogue';
  }
  return `/${page}`;
}

function parseLocationToRoute(
  pathname: string,
  search: string,
  locationState: unknown,
): RouteState {
  const segments = pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  const first = (segments[0] ?? '').toLowerCase().replace(/\.html$/, '');
  const params = new URLSearchParams(search);
  const statePreset =
    locationState &&
    typeof locationState === 'object' &&
    'cataloguePreset' in locationState
      ? (locationState as {cataloguePreset?: Partial<CatalogueFilters>}).cataloguePreset
      : undefined;

  if (first === 'catalogue') {
    const fromParams = parseFiltersFromParams(params);
    const hasQueryParams = Object.keys(fromParams).length > 0;
    const mergedPreset = statePreset
      ? {...EMPTY_FILTERS, ...fromParams, ...statePreset}
      : hasQueryParams
        ? {...EMPTY_FILTERS, ...fromParams}
        : undefined;
    return {
      page: 'catalogue',
      cataloguePreset: mergedPreset,
    };
  }

  if (first === 'livre') {
    const rawId = segments[1]
      ? decodeURIComponent(segments.slice(1).join('/'))
      : params.get('id') ?? undefined;
    return {
      page: 'livre',
      bookId: rawId,
    };
  }

  if (first === 'nouveautes') return {page: 'nouveautes'};
  if (first === 'grimoire') return {page: 'grimoire'};
  if (first === 'editeurs') return {page: 'editeurs'};
  if (first === 'coulisses') return {page: 'coulisses'};
  if (first === 'a-propos') return {page: 'a-propos'};
  if (first === 'admin') return {page: 'admin'};
  return {page: 'accueil'};
}

export function RouterProvider({children}: {children: React.ReactNode}) {
  const location = useLocation();
  const rrNavigate = useNavigate();
  const basename = useMemo(() => getRouterBasename(), []);

  // Automatically upgrade legacy hash URLs (#/livre/..., #/catalogue?...) to clean HTML5 URLs
  useEffect(() => {
    const rawHash = location.hash;
    if (!rawHash || !rawHash.startsWith('#/')) return;
    const cleaned = rawHash.slice(1);
    const target = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
    rrNavigate(target, {replace: true});
  }, [location.hash, rrNavigate]);

  // Scroll cleanly to top on pathname change
  useEffect(() => {
    window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
  }, [location.pathname]);

  const route = useMemo(
    () => parseLocationToRoute(location.pathname, location.search, location.state),
    [location.pathname, location.search, location.state],
  );

  const navigate = useCallback(
    (
      page: PageId,
      options?: {bookId?: string; cataloguePreset?: Partial<CatalogueFilters>},
    ) => {
      const nextPath = buildCleanPath(page, options);
      const nextState = options?.cataloguePreset
        ? {cataloguePreset: {...EMPTY_FILTERS, ...options.cataloguePreset}}
        : undefined;
      rrNavigate(nextPath, {state: nextState});
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [rrNavigate],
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

  const hrefFor = useCallback(
    (page: PageId, bookId?: string): string => {
      const cleanPath = buildCleanPath(page, {bookId});
      if (!basename) return cleanPath;
      return cleanPath === '/' ? `${basename}/` : `${basename}${cleanPath}`;
    },
    [basename],
  );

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
