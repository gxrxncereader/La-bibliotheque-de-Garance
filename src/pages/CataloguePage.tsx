import React, {useEffect, useMemo, useState} from 'react';
import {BookMarked, Building2, Feather, RotateCcw, Search, SlidersHorizontal, X} from 'lucide-react';
import {BookCard} from '../components/BookCard';
import {WaxSealHeartIcon} from '../components/WaxSealBadge';
import {GrimoireAstrolabeDivider} from '../components/ornaments/EngravedDividers';
import {MidnightArchTransition} from '../components/ornaments/MidnightArchTransition';
import {getSpicyMeta, SpicyIndicator} from '../components/SpicyIndicator';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {useSEO} from '../hooks/useSEO';
import {SPICY_LEVELS} from '../data/defaultLibrary';
import {getPublisherMatchTerms} from '../data/defaultPublishers';
import {BookFormatFilter, CatalogueFilters} from '../types/library';
import {
  countCoupDeCoeurOption,
  countFacetOption,
  countFantasyFrancophoneOption,
  countFormatOption,
  countSpicyOption,
  EMPTY_FILTERS,
  filterBooks,
  normalizeText,
} from '../utils/libraryEngine';

type MultiFacetKey =
  | 'genres'
  | 'publics'
  | 'tropes'
  | 'ambiances'
  | 'geographie'
  | 'creatures'
  | 'tags';

export function CataloguePage() {
  const {data, taxonomy, maisonsEdition} = useLibrary();
  const {route} = useRouter();

  useSEO({
    title:
      'Catalogue de romans Fantasy & Romantasy — Filtrer par tropes, créatures et ambiances | Pick My Next Read',
    description:
      'Explorez et filtrez plus de 1 100 romans Fantasy, Romantasy, Dark Fantasy et Young Adult par tropes, créatures, géographies, ambiances et niveau spicy.',
    path: 'catalogue.html',
  });

  const resolvePreset = (preset?: Partial<CatalogueFilters>): CatalogueFilters => {
    const merged: CatalogueFilters = {
      ...EMPTY_FILTERS,
      ...preset,
    };
    if (merged.editeurNom && (!merged.editeurs || merged.editeurs.length === 0)) {
      const matched = maisonsEdition.find(
        (m) =>
          normalizeText(m.id) === normalizeText(merged.editeurNom!) ||
          normalizeText(m.nom) === normalizeText(merged.editeurNom!),
      );
      if (matched) {
        merged.editeurNom = matched.nom;
        merged.editeurs = getPublisherMatchTerms(matched);
      } else {
        merged.editeurs = [merged.editeurNom];
      }
    }
    return merged;
  };

  const [filters, setFilters] = useState<CatalogueFilters>(() =>
    resolvePreset(route.cataloguePreset),
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (route.cataloguePreset) {
      setFilters(resolvePreset(route.cataloguePreset));
    }
  }, [route.cataloguePreset, maisonsEdition]);

  const filteredBooks = useMemo(
    () => filterBooks(data.livres, filters),
    [data.livres, filters],
  );

  const hasPublisherFilter = Boolean(filters.editeurs && filters.editeurs.length > 0);
  const activeFormat: BookFormatFilter = filters.format ?? 'tous';
  const hasFormatFilter = activeFormat !== 'tous';

  const hasActiveFilters = Boolean(
    filters.recherche.trim() ||
      filters.genres.length > 0 ||
      filters.publics.length > 0 ||
      filters.tropes.length > 0 ||
      filters.ambiances.length > 0 ||
      filters.geographie.length > 0 ||
      filters.creatures.length > 0 ||
      filters.spicy !== null ||
      hasFormatFilter ||
      filters.coupDeCoeurUniquement ||
      filters.fantasyFrancophoneUniquement ||
      hasPublisherFilter ||
      filters.tags.length > 0,
  );

  const activeFilterCount =
    filters.genres.length +
    filters.publics.length +
    filters.tropes.length +
    filters.ambiances.length +
    filters.geographie.length +
    filters.creatures.length +
    (filters.spicy !== null ? 1 : 0) +
    (hasFormatFilter ? 1 : 0) +
    (filters.coupDeCoeurUniquement ? 1 : 0) +
    (filters.fantasyFrancophoneUniquement ? 1 : 0) +
    (hasPublisherFilter ? 1 : 0) +
    filters.tags.length +
    (filters.recherche.trim() ? 1 : 0);

  const coupDeCoeurCount = useMemo(
    () => countCoupDeCoeurOption(data.livres, filters),
    [data.livres, filters],
  );

  const fantasyFrancophoneCount = useMemo(
    () => countFantasyFrancophoneOption(data.livres, filters),
    [data.livres, filters],
  );

  const formatCounts = useMemo(
    () => ({
      tous: countFormatOption(data.livres, filters, 'tous'),
      oneshot: countFormatOption(data.livres, filters, 'oneshot'),
      saga: countFormatOption(data.livres, filters, 'saga'),
    }),
    [data.livres, filters],
  );

  const toggleMultiFacet = (key: MultiFacetKey, value: string) => {
    setFilters((prev) => {
      const exists = prev[key].some(
        (item) => normalizeText(item) === normalizeText(value),
      );
      return {
        ...prev,
        [key]: exists
          ? prev[key].filter((item) => normalizeText(item) !== normalizeText(value))
          : [...prev[key], value],
      };
    });
  };

  const toggleSpicy = (level: number) => {
    setFilters((prev) => ({
      ...prev,
      spicy: prev.spicy === level ? null : level,
    }));
  };

  const setFormatFilter = (format: BookFormatFilter) => {
    setFilters((prev) => ({
      ...prev,
      format: prev.format === format && format !== 'tous' ? 'tous' : format,
    }));
  };

  const toggleCoupDeCoeur = () => {
    setFilters((prev) => ({
      ...prev,
      coupDeCoeurUniquement: !prev.coupDeCoeurUniquement,
    }));
  };

  const toggleFantasyFrancophone = () => {
    setFilters((prev) => ({
      ...prev,
      fantasyFrancophoneUniquement: !prev.fantasyFrancophoneUniquement,
    }));
  };

  const clearPublisherFilter = () => {
    setFilters((prev) => ({
      ...prev,
      editeurs: [],
      editeurNom: undefined,
    }));
  };

  const resetFilters = () => {
    setFilters(EMPTY_FILTERS);
  };

  const renderMultiFacetSection = (
    title: string,
    key: MultiFacetKey,
    options: string[],
    activeTone: 'burgundy' | 'forest' | 'midnight' = 'forest',
    firstSection = false,
  ) => {
    const activeClasses =
      activeTone === 'burgundy'
        ? 'border-[#4E1D2B] bg-[#4E1D2B] text-[#F8F5EE] font-medium'
        : activeTone === 'midnight'
          ? 'border-[#152238] bg-[#152238] text-[#F8F5EE] font-medium'
          : 'border-[#1B3B2B] bg-[#1B3B2B] text-[#F8F5EE] font-medium';

    return (
      <fieldset className={firstSection ? '' : 'border-t border-[#DFD6C3] pt-5'}>
        <legend className="font-display text-base font-semibold text-[#141A24]">
          {title}
        </legend>
        <div className="mt-3 space-y-1.5">
          {options.map((option) => {
            const isSelected = filters[key].some(
              (item) => normalizeText(item) === normalizeText(option),
            );
            const count = countFacetOption(data.livres, filters, key, option);
            const isDisabledHint = !isSelected && count === 0;

            return (
              <button
                key={option}
                type="button"
                onClick={() => toggleMultiFacet(key, option)}
                aria-pressed={isSelected}
                className={`flex w-full min-h-[38px] items-center justify-between gap-2 px-3 py-1.5 text-left font-serif text-sm transition-colors cursor-pointer border ${
                  isSelected
                    ? activeClasses
                    : isDisabledHint
                      ? 'border-transparent bg-transparent text-[#141A24]/35 hover:border-[#DFD6C3] hover:text-[#4A5362]'
                      : 'border-transparent bg-[#F8F5EE] text-[#141A24]/90 hover:border-[#C8A252]/65 hover:bg-[#F1ECE1]'
                }`}
              >
                <span className="truncate">{option}</span>
                <span
                  className={`text-xs tabular-nums shrink-0 ${
                    isSelected ? 'text-[#DFC07A]' : 'text-[#7A6B4F]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  };

  const filterPanelContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <p className="font-serif text-xs italic text-[#4A5362]">
          Sélection multiple croisée (logique ET)
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 font-serif text-xs text-[#4E1D2B] hover:text-[#141A24] underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Tout réinitialiser</span>
          </button>
        )}
      </div>

      {/* Filtres rapides : Coups de cœur & Fantasy francophone */}
      <div className="border-b border-[#DFD6C3] pb-5 space-y-2.5">
        <button
          type="button"
          onClick={toggleCoupDeCoeur}
          aria-pressed={Boolean(filters.coupDeCoeurUniquement)}
          className={`flex w-full min-h-[42px] items-center justify-between gap-2 rounded-full border px-3.5 py-2 text-left font-serif text-sm transition-colors cursor-pointer ${
            filters.coupDeCoeurUniquement
              ? 'border-[#C8A252] bg-[#4E1D2B] text-[#F8F5EE] font-medium shadow-xs'
              : 'border-[#C8A252]/65 bg-[#F8F5EE] text-[#4E1D2B] hover:border-[#4E1D2B] hover:bg-[#F1ECE1]'
          }`}
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <WaxSealHeartIcon className="h-4 w-4 shrink-0" />
            <span className="truncate">Coups de cœur uniquement</span>
          </span>
          <span
            className={`text-xs tabular-nums shrink-0 ${
              filters.coupDeCoeurUniquement ? 'text-[#DFC07A]' : 'text-[#7A6B4F]'
            }`}
          >
            {coupDeCoeurCount}
          </span>
        </button>

        <button
          type="button"
          onClick={toggleFantasyFrancophone}
          aria-pressed={Boolean(filters.fantasyFrancophoneUniquement)}
          title="Afficher uniquement les romans écrits par des auteurs francophones (France, Suisse, Belgique, Canada)"
          className={`flex w-full min-h-[42px] items-center justify-between gap-2 rounded-full border px-3.5 py-2 text-left font-serif text-sm transition-colors cursor-pointer ${
            filters.fantasyFrancophoneUniquement
              ? 'border-[#C8A252] bg-[#1B3B2B] text-[#F8F5EE] font-medium shadow-xs'
              : 'border-[#1B3B2B]/40 bg-[#F8F5EE] text-[#1B3B2B] hover:border-[#1B3B2B] hover:bg-[#F1ECE1]'
          }`}
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <Feather
              className={`h-4 w-4 shrink-0 ${
                filters.fantasyFrancophoneUniquement ? 'text-[#DFC07A]' : 'text-[#1B3B2B]'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">Fantasy francophone</span>
          </span>
          <span
            className={`text-xs tabular-nums shrink-0 ${
              filters.fantasyFrancophoneUniquement ? 'text-[#DFC07A]' : 'text-[#7A6B4F]'
            }`}
          >
            {fantasyFrancophoneCount}
          </span>
        </button>
      </div>

      {/* Format / Type d'ouvrage */}
      <fieldset className="border-b border-[#DFD6C3] pb-5">
        <legend className="font-display text-base font-semibold text-[#141A24]">
          Format
        </legend>
        <div className="mt-3 space-y-1.5">
          {(
            [
              {
                id: 'tous',
                label: 'Tous les formats',
                count: formatCounts.tous,
              },
              {
                id: 'oneshot',
                label: 'One-shot',
                count: formatCounts.oneshot,
              },
              {
                id: 'saga',
                label: 'Sagas & Duologies',
                count: formatCounts.saga,
              },
            ] as const
          ).map((option) => {
            const isSelected = activeFormat === option.id;
            const isZero = !isSelected && option.count === 0;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setFormatFilter(option.id)}
                aria-pressed={isSelected}
                className={`flex w-full min-h-[38px] items-center justify-between gap-2 px-3 py-1.5 text-left font-serif text-sm transition-colors cursor-pointer border ${
                  isSelected
                    ? 'border-[#152238] bg-[#152238] text-[#F8F5EE] font-medium'
                    : isZero
                      ? 'border-transparent text-[#141A24]/35 hover:border-[#DFD6C3]'
                      : 'border-transparent bg-[#F8F5EE] text-[#141A24]/90 hover:border-[#C8A252]/65 hover:bg-[#F1ECE1]'
                }`}
              >
                <span className="truncate">{option.label}</span>
                <span
                  className={`text-xs tabular-nums shrink-0 ${
                    isSelected ? 'text-[#DFC07A]' : 'text-[#7A6B4F]'
                  }`}
                >
                  {option.count}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {renderMultiFacetSection('Genres', 'genres', taxonomy.genres, 'burgundy', true)}
      {renderMultiFacetSection('Public', 'publics', taxonomy.publics, 'midnight')}

      {/* Niveau Spicy */}
      <fieldset className="border-t border-[#DFD6C3] pt-5">
        <legend className="font-display text-base font-semibold text-[#141A24]">
          Niveau Spicy
        </legend>
        <div className="mt-3 space-y-1.5">
          {SPICY_LEVELS.map((item) => {
            const isSelected = filters.spicy === item.level;
            const count = countSpicyOption(data.livres, filters, item.level);
            const isZero = !isSelected && count === 0;
            return (
              <button
                key={item.level}
                type="button"
                onClick={() => toggleSpicy(item.level)}
                aria-pressed={isSelected}
                title={item.description}
                className={`flex w-full min-h-[38px] items-center justify-between gap-2 px-3 py-1.5 text-left font-serif text-sm transition-colors cursor-pointer border ${
                  isSelected
                    ? 'border-[#4E1D2B] bg-[#4E1D2B] text-[#F8F5EE] font-medium'
                    : isZero
                      ? 'border-transparent text-[#141A24]/35 hover:border-[#DFD6C3]'
                      : 'border-transparent bg-[#F8F5EE] text-[#141A24]/90 hover:border-[#C8A252]/65 hover:bg-[#F1ECE1]'
                }`}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <SpicyIndicator
                    level={item.level}
                    size="xs"
                    showZero
                    tone={isSelected ? 'dark' : 'parchment'}
                    className="shrink-0"
                  />
                  <span className="truncate">{item.shortLabel}</span>
                </span>
                <span
                  className={`text-xs tabular-nums shrink-0 ${
                    isSelected ? 'text-[#DFC07A]' : 'text-[#7A6B4F]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {renderMultiFacetSection('Tropes', 'tropes', taxonomy.tropes, 'forest')}
      {renderMultiFacetSection('Ambiances', 'ambiances', taxonomy.ambiances, 'midnight')}
      {renderMultiFacetSection('Géographie', 'geographie', taxonomy.geographie, 'forest')}
      {renderMultiFacetSection('Créatures', 'creatures', taxonomy.creatures, 'burgundy')}
    </div>
  );

  return (
    <div className="min-h-screen parchment-paper-surface text-[#141A24]">
      {/* Midnight Blue Header Band with Sculpted Golden Arch */}
      <section className="midnight-header-surface relative overflow-hidden pt-12 sm:pt-16 text-[#F8F5EE]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12">
          <div className="text-center max-w-3xl mx-auto">
            <p className="font-serif text-xs italic tracking-[0.16em] text-[#DFC07A]">
              Index complet des ouvrages
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EE]">
              Le <span className="italic font-normal text-[#DFC07A]">Catalogue</span>
            </h1>
            <p className="mt-3 font-serif text-sm sm:text-base text-[#EAE3D2]/85">
              Combinez librement plusieurs genres, publics, tropes, ambiances, régions
              géographiques, créatures et niveaux spicy pour affiner votre recherche.
            </p>
          </div>

          <GrimoireAstrolabeDivider tone="gold" className="mt-6" />

          {/* Search & Sort Toolbar */}
          <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-7">
              <label htmlFor="catalogue-search" className="sr-only">
                Rechercher par titre, auteur, éditeur ou créature
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C8A252]"
                aria-hidden="true"
              />
              <input
                id="catalogue-search"
                type="search"
                value={filters.recherche}
                onChange={(e) =>
                  setFilters((prev) => ({...prev, recherche: e.target.value}))
                }
                placeholder="Rechercher par titre, auteur, éditeur, créature…"
                className="h-12 w-full border border-[#C8A252]/50 bg-[#09101D]/90 pl-10 pr-10 font-serif text-sm text-[#F8F5EE] placeholder:text-[#EAE3D2]/55 focus:border-[#DFC07A] focus:outline-none"
              />
              {filters.recherche && (
                <button
                  type="button"
                  onClick={() => setFilters((prev) => ({...prev, recherche: ''}))}
                  aria-label="Effacer la recherche"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#EAE3D2]/70 hover:text-[#F8F5EE] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="md:col-span-3">
              <label htmlFor="catalogue-sort" className="sr-only">
                Trier les livres
              </label>
              <select
                id="catalogue-sort"
                value={filters.tri}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    tri: e.target.value as CatalogueFilters['tri'],
                  }))
                }
                className="h-12 w-full border border-[#C8A252]/50 bg-[#09101D]/90 px-3.5 font-serif text-sm text-[#F8F5EE] focus:border-[#DFC07A] focus:outline-none cursor-pointer"
              >
                <option value="recent">Ajouts les plus récents</option>
                <option value="ancien">Ajouts les plus anciens</option>
                <option value="titre">Titre (A à Z)</option>
                <option value="auteur">Auteur (A à Z)</option>
              </select>
            </div>

            <div className="md:col-span-2 flex gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="flex lg:hidden h-12 flex-1 items-center justify-center gap-2 border border-[#C8A252]/60 bg-[#1B3B2B] px-4 font-serif text-sm text-[#F8F5EE] cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#DFC07A]" />
                <span>Filtres{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              </button>

              <button
                type="button"
                onClick={resetFilters}
                disabled={!hasActiveFilters}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 border border-[#C8A252]/50 bg-[#152238] px-4 font-serif text-sm text-[#DFC07A] hover:bg-[#1E3150] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tout réinitialiser</span>
              </button>
            </div>
          </div>
        </div>
        <MidnightArchTransition bottomFill="#F8F5EE" />
      </section>

      {/* Main Catalog Workspace on Light Parchment */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Desktop Faceted Filter Sidebar */}
          <aside
            aria-label="Filtres du catalogue"
            className="hidden lg:block lg:col-span-3 folio-frame-light bg-[#FAF7F0] p-6"
          >
            {filterPanelContent}
          </aside>

          {/* Book Results Column */}
          <div className="lg:col-span-9">
            {/* Results Counter & Clickable Active Filter Pills */}
            <div className="border-b border-[#DFD6C3] pb-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-serif text-sm text-[#4A5362] tabular-nums">
                  <span className="font-display text-xl font-semibold text-[#141A24]">
                    {filteredBooks.length}
                  </span>{' '}
                  {filteredBooks.length > 1 ? 'livres correspondants' : 'livre correspondant'} sur{' '}
                  <span>{data.livres.length}</span>
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={toggleCoupDeCoeur}
                    aria-pressed={Boolean(filters.coupDeCoeurUniquement)}
                    className={`inline-flex min-h-[36px] items-center gap-2 rounded-full border px-3.5 py-1.5 font-serif text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      filters.coupDeCoeurUniquement
                        ? 'border-[#C8A252] bg-[#4E1D2B] text-[#F8F5EE]'
                        : 'border-[#C8A252]/65 bg-[#FAF7F0] text-[#4E1D2B] hover:border-[#4E1D2B] hover:bg-[#4E1D2B]/10'
                    }`}
                  >
                    <WaxSealHeartIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>Coups de cœur uniquement</span>
                    <span
                      className={`tabular-nums ${
                        filters.coupDeCoeurUniquement ? 'text-[#DFC07A]' : 'text-[#7A6B4F]'
                      }`}
                    >
                      ({coupDeCoeurCount})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleFantasyFrancophone}
                    aria-pressed={Boolean(filters.fantasyFrancophoneUniquement)}
                    className={`inline-flex min-h-[36px] items-center gap-2 rounded-full border px-3.5 py-1.5 font-serif text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      filters.fantasyFrancophoneUniquement
                        ? 'border-[#C8A252] bg-[#1B3B2B] text-[#F8F5EE]'
                        : 'border-[#1B3B2B]/40 bg-[#FAF7F0] text-[#1B3B2B] hover:border-[#1B3B2B] hover:bg-[#1B3B2B]/10'
                    }`}
                  >
                    <Feather className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Fantasy francophone</span>
                    <span
                      className={`tabular-nums ${
                        filters.fantasyFrancophoneUniquement
                          ? 'text-[#DFC07A]'
                          : 'text-[#7A6B4F]'
                      }`}
                    >
                      ({fantasyFrancophoneCount})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormatFilter('oneshot')}
                    aria-pressed={activeFormat === 'oneshot'}
                    title="Afficher uniquement les romans indépendants (one-shot)"
                    className={`inline-flex min-h-[36px] items-center gap-2 rounded-full border px-3.5 py-1.5 font-serif text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      activeFormat === 'oneshot'
                        ? 'border-[#C8A252] bg-[#152238] text-[#F8F5EE]'
                        : 'border-[#152238]/35 bg-[#FAF7F0] text-[#152238] hover:border-[#152238] hover:bg-[#152238]/10'
                    }`}
                  >
                    <BookMarked className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>One-shot</span>
                    <span
                      className={`tabular-nums ${
                        activeFormat === 'oneshot' ? 'text-[#DFC07A]' : 'text-[#7A6B4F]'
                      }`}
                    >
                      ({formatCounts.oneshot})
                    </span>
                  </button>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#4E1D2B]/40 bg-[#FAF7F0] px-3.5 py-1.5 font-serif text-xs font-medium text-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Tout réinitialiser</span>
                    </button>
                  )}
                </div>
              </div>

              {hasActiveFilters && (
                <div
                  className="flex flex-wrap items-center gap-2"
                  aria-label="Filtres actifs"
                >
                  {hasFormatFilter && (
                    <button
                      type="button"
                      onClick={() => setFormatFilter('tous')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A252] bg-[#152238] px-3 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#1F3150] cursor-pointer"
                    >
                      <BookMarked className="h-3.5 w-3.5 text-[#DFC07A]" aria-hidden="true" />
                      <span>
                        Format : {activeFormat === 'oneshot' ? 'One-shot' : 'Sagas & Duologies'}
                      </span>
                      <X className="h-3 w-3 text-[#DFC07A]" aria-hidden="true" />
                    </button>
                  )}

                  {filters.coupDeCoeurUniquement && (
                    <button
                      type="button"
                      onClick={toggleCoupDeCoeur}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A252] bg-[#4E1D2B] px-3 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#612536] cursor-pointer"
                    >
                      <WaxSealHeartIcon className="h-3.5 w-3.5" />
                      <span>Coups de cœur de Garance</span>
                      <X className="h-3 w-3 text-[#DFC07A]" aria-hidden="true" />
                    </button>
                  )}

                  {filters.fantasyFrancophoneUniquement && (
                    <button
                      type="button"
                      onClick={toggleFantasyFrancophone}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A252] bg-[#1B3B2B] px-3 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#244D39] cursor-pointer"
                    >
                      <Feather className="h-3.5 w-3.5 text-[#DFC07A]" aria-hidden="true" />
                      <span>Fantasy francophone</span>
                      <X className="h-3 w-3 text-[#DFC07A]" aria-hidden="true" />
                    </button>
                  )}

                  {hasPublisherFilter && (
                    <button
                      type="button"
                      onClick={clearPublisherFilter}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A252] bg-[#0D1626] px-3 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#152238] cursor-pointer"
                    >
                      <Building2 className="h-3.5 w-3.5 text-[#DFC07A]" aria-hidden="true" />
                      <span>
                        Maison d’édition : {filters.editeurNom || filters.editeurs?.[0]}
                      </span>
                      <X className="h-3 w-3 text-[#DFC07A]" aria-hidden="true" />
                    </button>
                  )}

                  {filters.recherche.trim() && (
                    <button
                      type="button"
                      onClick={() => setFilters((prev) => ({...prev, recherche: ''}))}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A252] bg-[#0D1626] px-3 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#152238] cursor-pointer"
                    >
                      <span>Recherche : « {filters.recherche.trim()} »</span>
                      <X className="h-3 w-3 text-[#DFC07A]" aria-hidden="true" />
                    </button>
                  )}

                  {filters.genres.map((item) => (
                    <button
                      key={`g-${item}`}
                      type="button"
                      onClick={() => toggleMultiFacet('genres', item)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#4E1D2B] bg-[#4E1D2B] px-3 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#612536] cursor-pointer"
                    >
                      <span>Genre : {item}</span>
                      <X className="h-3 w-3 text-[#DFC07A]" aria-hidden="true" />
                    </button>
                  ))}

                  {filters.publics.map((item) => (
                    <button
                      key={`p-${item}`}
                      type="button"
                      onClick={() => toggleMultiFacet('publics', item)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#152238] bg-[#152238] px-3 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#1F3150] cursor-pointer"
                    >
                      <span>Public : {item}</span>
                      <X className="h-3 w-3 text-[#DFC07A]" aria-hidden="true" />
                    </button>
                  ))}

                  {filters.spicy !== null && (
                    <button
                      type="button"
                      onClick={() => toggleSpicy(filters.spicy!)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A252]/70 bg-[#4E1D2B] px-3 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#612536] cursor-pointer"
                    >
                      <SpicyIndicator
                        level={filters.spicy}
                        size="xs"
                        showZero
                        tone="dark"
                      />
                      <span>{getSpicyMeta(filters.spicy).shortLabel}</span>
                      <X className="h-3 w-3 text-[#DFC07A]" aria-hidden="true" />
                    </button>
                  )}

                  {filters.tropes.map((item) => (
                    <button
                      key={`t-${item}`}
                      type="button"
                      onClick={() => toggleMultiFacet('tropes', item)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#1B3B2B] bg-[#1B3B2B] px-3 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#244D39] cursor-pointer"
                    >
                      <span>Trope : {item}</span>
                      <X className="h-3 w-3 text-[#DFC07A]" aria-hidden="true" />
                    </button>
                  ))}

                  {filters.ambiances.map((item) => (
                    <button
                      key={`a-${item}`}
                      type="button"
                      onClick={() => toggleMultiFacet('ambiances', item)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#152238] bg-[#152238] px-3 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#1F3150] cursor-pointer"
                    >
                      <span>Ambiance : {item}</span>
                      <X className="h-3 w-3 text-[#DFC07A]" aria-hidden="true" />
                    </button>
                  ))}

                  {filters.geographie.map((item) => (
                    <button
                      key={`geo-${item}`}
                      type="button"
                      onClick={() => toggleMultiFacet('geographie', item)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#2C4F3E] bg-[#244435] px-3 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#1B3B2B] cursor-pointer"
                    >
                      <span>Géographie : {item}</span>
                      <X className="h-3 w-3 text-[#DFC07A]" aria-hidden="true" />
                    </button>
                  ))}

                  {filters.creatures.map((item) => (
                    <button
                      key={`c-${item}`}
                      type="button"
                      onClick={() => toggleMultiFacet('creatures', item)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#4E1D2B]/80 bg-[#6A2336] px-3 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#4E1D2B] cursor-pointer"
                    >
                      <span>Créature : {item}</span>
                      <X className="h-3 w-3 text-[#DFC07A]" aria-hidden="true" />
                    </button>
                  ))}

                  {filters.tags.map((item) => (
                    <button
                      key={`tag-${item}`}
                      type="button"
                      onClick={() => toggleMultiFacet('tags', item)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#9E7D38] bg-[#F1ECE1] px-3 py-1 font-serif text-xs text-[#141A24] hover:border-[#4E1D2B] cursor-pointer"
                    >
                      <span>Tag : {item}</span>
                      <X className="h-3 w-3 text-[#4E1D2B]" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Book Grid or Empty State */}
            {filteredBooks.length > 0 ? (
              <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-11 sm:grid-cols-3 sm:gap-x-7">
                {filteredBooks.map((livre) => (
                  <BookCard key={livre.id} livre={livre} />
                ))}
              </div>
            ) : (
              <div className="mt-10 folio-frame-light bg-[#FAF7F0] px-6 py-14 text-center">
                <h2 className="font-display text-2xl font-semibold text-[#141A24]">
                  Aucun ouvrage ne réunit tous ces critères
                </h2>
                <p className="mx-auto mt-3 max-w-md font-serif text-sm text-[#4A5362]">
                  Les filtres fonctionnent en logique stricte « ET » : chaque livre
                  affiché doit réunir l’ensemble des critères sélectionnés. Retirez une
                  pilule ci-dessus ou réinitialisez votre recherche.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 inline-flex min-h-[44px] items-center gap-2 border border-[#152238] bg-[#152238] px-6 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#4E1D2B] hover:border-[#4E1D2B] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tout réinitialiser</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filtres du catalogue"
        >
          <div
            className="fixed inset-0 bg-[#0D1626]/70 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-sm flex-col border-r border-[#C8A252]/50 bg-[#F8F5EE] text-[#141A24] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#DFD6C3] bg-[#0D1626] px-5 py-4 text-[#F8F5EE]">
              <h2 className="font-display text-lg font-semibold">
                Filtrer le catalogue
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Fermer les filtres"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#C8A252]/40 text-[#F8F5EE]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">{filterPanelContent}</div>
            <div className="border-t border-[#DFD6C3] bg-[#F1ECE1] p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full min-h-[44px] bg-[#0D1626] font-serif text-sm font-medium text-[#F8F5EE]"
              >
                Voir les {filteredBooks.length} résultats
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
