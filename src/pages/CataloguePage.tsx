import React, {useEffect, useMemo, useState} from 'react';
import {RotateCcw, Search, SlidersHorizontal, X} from 'lucide-react';
import {BookCard} from '../components/BookCard';
import {GrimoireAstrolabeDivider} from '../components/ornaments/EngravedDividers';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {CatalogueFilters} from '../types/library';
import {
  countFacetOption,
  EMPTY_FILTERS,
  filterBooks,
  normalizeText,
} from '../utils/libraryEngine';

type MultiFacetKey = 'tropes' | 'ambiances' | 'tags';

export function CataloguePage() {
  const {data, taxonomy} = useLibrary();
  const {route} = useRouter();
  const [filters, setFilters] = useState<CatalogueFilters>(() => ({
    ...EMPTY_FILTERS,
    ...route.cataloguePreset,
  }));
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (route.cataloguePreset) {
      setFilters({
        ...EMPTY_FILTERS,
        ...route.cataloguePreset,
      });
    }
  }, [route.cataloguePreset]);

  const filteredBooks = useMemo(
    () => filterBooks(data.livres, filters),
    [data.livres, filters],
  );

  const hasActiveFilters = Boolean(
    filters.recherche.trim() ||
      filters.genre ||
      filters.tropes.length > 0 ||
      filters.ambiances.length > 0 ||
      filters.tags.length > 0,
  );

  const activeFilterCount =
    (filters.genre ? 1 : 0) +
    filters.tropes.length +
    filters.ambiances.length +
    filters.tags.length;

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

  const toggleGenre = (genre: string) => {
    setFilters((prev) => ({
      ...prev,
      genre: normalizeText(prev.genre) === normalizeText(genre) ? '' : genre,
    }));
  };

  const resetFilters = () => {
    setFilters(EMPTY_FILTERS);
  };

  const renderMultiFacetSection = (
    title: string,
    key: MultiFacetKey,
    options: string[],
  ) => (
    <fieldset className="border-t border-[#DFD6C3] pt-5">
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
                  ? 'border-[#1B3B2B] bg-[#1B3B2B] text-[#F8F5EE]'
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

  const filterPanelContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <p className="font-serif text-xs italic text-[#4A5362]">
          Filtres combinables (logique ET)
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 font-serif text-xs text-[#4E1D2B] hover:text-[#141A24] underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Réinitialiser</span>
          </button>
        )}
      </div>

      {/* Genre principal */}
      <fieldset>
        <legend className="font-display text-base font-semibold text-[#141A24]">
          Genre principal
        </legend>
        <div className="mt-3 space-y-1.5">
          {taxonomy.genres.map((genre) => {
            const isSelected =
              normalizeText(filters.genre) === normalizeText(genre);
            const count = countFacetOption(data.livres, filters, 'genre', genre);
            const isZero = !isSelected && count === 0;
            return (
              <button
                key={genre}
                type="button"
                onClick={() => toggleGenre(genre)}
                aria-pressed={isSelected}
                className={`flex w-full min-h-[38px] items-center justify-between gap-2 px-3 py-1.5 text-left font-serif text-sm transition-colors cursor-pointer border ${
                  isSelected
                    ? 'border-[#4E1D2B] bg-[#4E1D2B] text-[#F8F5EE] font-medium'
                    : isZero
                      ? 'border-transparent text-[#141A24]/35 hover:border-[#DFD6C3]'
                      : 'border-transparent bg-[#F8F5EE] text-[#141A24]/90 hover:border-[#C8A252]/65 hover:bg-[#F1ECE1]'
                }`}
              >
                <span className="truncate">{genre}</span>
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

      {renderMultiFacetSection('Tropes', 'tropes', taxonomy.tropes)}
      {renderMultiFacetSection('Ambiances', 'ambiances', taxonomy.ambiances)}
      {taxonomy.tags.length > 0 &&
        renderMultiFacetSection('Tags', 'tags', taxonomy.tags)}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F5EE] text-[#141A24]">
      {/* Midnight Blue Header Band */}
      <section className="midnight-header-surface border-b border-[#C8A252]/35 py-12 sm:py-16 text-[#F8F5EE]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <p className="font-serif text-xs italic tracking-[0.16em] text-[#DFC07A]">
              Index complet des ouvrages
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EE]">
              Le <span className="italic font-normal text-[#DFC07A]">Catalogue</span>
            </h1>
            <p className="mt-3 font-serif text-sm sm:text-base text-[#EAE3D2]/85">
              Combinez librement un genre, plusieurs tropes ou une ambiance pour
              affiner votre recherche.
            </p>
          </div>

          <GrimoireAstrolabeDivider tone="gold" className="mt-6" />

          {/* Search & Sort Toolbar */}
          <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-7">
              <label htmlFor="catalogue-search" className="sr-only">
                Rechercher par titre, auteur, éditeur ou tag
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
                placeholder="Rechercher par titre, auteur, éditeur ou tag…"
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
                <span>Réinitialiser</span>
              </button>
            </div>
          </div>
        </div>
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
            {/* Results Counter & Active Filter Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DFD6C3] pb-5">
              <p className="font-serif text-sm text-[#4A5362] tabular-nums">
                <span className="font-display text-xl font-semibold text-[#141A24]">
                  {filteredBooks.length}
                </span>{' '}
                {filteredBooks.length > 1 ? 'livres trouvés' : 'livre trouvé'} sur{' '}
                <span>{data.livres.length}</span>
              </p>

              {hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-2">
                  {filters.genre && (
                    <button
                      type="button"
                      onClick={() => toggleGenre(filters.genre)}
                      className="inline-flex items-center gap-1.5 border border-[#4E1D2B] bg-[#4E1D2B] px-2.5 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#612536] cursor-pointer"
                    >
                      <span>Genre : {filters.genre}</span>
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                  {filters.tropes.map((item) => (
                    <button
                      key={`t-${item}`}
                      type="button"
                      onClick={() => toggleMultiFacet('tropes', item)}
                      className="inline-flex items-center gap-1.5 border border-[#1B3B2B] bg-[#1B3B2B] px-2.5 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#244D39] cursor-pointer"
                    >
                      <span>{item}</span>
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  ))}
                  {filters.ambiances.map((item) => (
                    <button
                      key={`a-${item}`}
                      type="button"
                      onClick={() => toggleMultiFacet('ambiances', item)}
                      className="inline-flex items-center gap-1.5 border border-[#152238] bg-[#152238] px-2.5 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#1F3150] cursor-pointer"
                    >
                      <span>{item}</span>
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  ))}
                  {filters.tags.map((item) => (
                    <button
                      key={`tag-${item}`}
                      type="button"
                      onClick={() => toggleMultiFacet('tags', item)}
                      className="inline-flex items-center gap-1.5 border border-[#152238] bg-[#152238] px-2.5 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#1F3150] cursor-pointer"
                    >
                      <span>Tag : {item}</span>
                      <X className="h-3 w-3" aria-hidden="true" />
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
                  Les filtres fonctionnent en logique ET : chaque livre affiché doit
                  correspondre à l’ensemble des critères sélectionnés. Essayez de
                  retirer un filtre ou de réinitialiser votre recherche.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 inline-flex min-h-[44px] items-center gap-2 border border-[#152238] bg-[#152238] px-6 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#4E1D2B] hover:border-[#4E1D2B] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Réinitialiser tous les filtres</span>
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
