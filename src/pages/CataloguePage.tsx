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

type MultiFacetKey = 'tropes' | 'univers' | 'ambiances' | 'tags';

export function CataloguePage() {
  const {data, taxonomy} = useLibrary();
  const {route} = useRouter();
  const [filters, setFilters] = useState<CatalogueFilters>(() => ({
    ...EMPTY_FILTERS,
    ...route.cataloguePreset,
  }));
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync when arriving from Home / Book detail links with a filter preset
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
      filters.univers.length > 0 ||
      filters.ambiances.length > 0 ||
      filters.tags.length > 0,
  );

  const activeFilterCount =
    (filters.genre ? 1 : 0) +
    filters.tropes.length +
    filters.univers.length +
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
    <fieldset className="border-t border-[#C29A45]/25 pt-5">
      <legend className="font-display text-sm font-medium tracking-wider text-[#D9B96C]">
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
                  ? 'border-[#D9B96C] bg-[#176B48] text-[#F7F1E3]'
                  : isDisabledHint
                    ? 'border-transparent bg-transparent text-[#E9DFC9]/35 hover:border-[#C29A45]/25 hover:text-[#E9DFC9]/65'
                    : 'border-transparent bg-[#061E15]/45 text-[#E9DFC9]/90 hover:border-[#C29A45]/40 hover:bg-[#123D2A]'
              }`}
            >
              <span className="truncate">{option}</span>
              <span
                className={`text-xs tabular-nums shrink-0 ${
                  isSelected ? 'text-[#D9B96C]' : 'text-[#C29A45]/75'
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
        <p className="font-serif text-xs text-[#E9DFC9]/75">
          Filtres combinables (logique ET)
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 font-serif text-xs text-[#D9B96C] hover:text-[#F7F1E3] underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Réinitialiser</span>
          </button>
        )}
      </div>

      {/* Genre principal */}
      <fieldset>
        <legend className="font-display text-sm font-medium tracking-wider text-[#D9B96C]">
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
                    ? 'border-[#D9B96C] bg-[#C29A45] text-[#061E15] font-medium'
                    : isZero
                      ? 'border-transparent text-[#E9DFC9]/35 hover:border-[#C29A45]/25'
                      : 'border-transparent bg-[#061E15]/45 text-[#E9DFC9]/90 hover:border-[#C29A45]/40 hover:bg-[#123D2A]'
                }`}
              >
                <span className="truncate">{genre}</span>
                <span
                  className={`text-xs tabular-nums shrink-0 ${
                    isSelected ? 'text-[#061E15]' : 'text-[#C29A45]/75'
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
      {renderMultiFacetSection('Univers', 'univers', taxonomy.univers)}
      {renderMultiFacetSection('Ambiances', 'ambiances', taxonomy.ambiances)}
      {taxonomy.tags.length > 0 &&
        renderMultiFacetSection('Tags', 'tags', taxonomy.tags)}
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* Page Header Band */}
      <section className="border-b border-[#C29A45]/25 bg-gradient-to-b from-[#061E15] to-[#0D3424] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <p className="font-serif text-xs tracking-[0.22em] text-[#D9B96C]">
              Index complet des ouvrages
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F7F1E3]">
              Le Catalogue
            </h1>
            <p className="mt-3 font-serif text-sm sm:text-base text-[#E9DFC9]/80">
              Combinez librement un genre, plusieurs tropes, un univers ou une ambiance
              pour affiner votre recherche.
            </p>
          </div>

          <GrimoireAstrolabeDivider className="mt-6" />

          {/* Search & Sort Toolbar */}
          <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-7">
              <label htmlFor="catalogue-search" className="sr-only">
                Rechercher par titre, auteur, éditeur ou tag
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C29A45]"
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
                className="h-12 w-full border border-[#C29A45]/50 bg-[#061E15]/90 pl-10 pr-10 font-serif text-sm text-[#F7F1E3] placeholder:text-[#E9DFC9]/50 focus:border-[#D9B96C] focus:outline-none"
              />
              {filters.recherche && (
                <button
                  type="button"
                  onClick={() => setFilters((prev) => ({...prev, recherche: ''}))}
                  aria-label="Effacer la recherche"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#E9DFC9]/70 hover:text-[#F7F1E3] cursor-pointer"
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
                className="h-12 w-full border border-[#C29A45]/50 bg-[#061E15]/90 px-3.5 font-serif text-sm text-[#F7F1E3] focus:border-[#D9B96C] focus:outline-none cursor-pointer"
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
                className="flex lg:hidden h-12 flex-1 items-center justify-center gap-2 border border-[#C29A45]/60 bg-[#123D2A] px-4 font-serif text-sm text-[#F7F1E3] cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#D9B96C]" />
                <span>Filtres{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              </button>

              <button
                type="button"
                onClick={resetFilters}
                disabled={!hasActiveFilters}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 border border-[#C29A45]/45 bg-[#08291D] px-4 font-serif text-sm text-[#D9B96C] hover:bg-[#123D2A] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Réinitialiser</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalog Workspace */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Desktop Faceted Filter Sidebar */}
          <aside
            aria-label="Filtres du catalogue"
            className="hidden lg:block lg:col-span-3 folio-frame bg-[#0A2E20]/95 p-6"
          >
            {filterPanelContent}
          </aside>

          {/* Book Results Column */}
          <div className="lg:col-span-9">
            {/* Results Counter & Active Filter Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C29A45]/25 pb-5">
              <p className="font-serif text-sm text-[#E9DFC9] tabular-nums">
                <span className="font-display text-lg font-semibold text-[#D9B96C]">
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
                      className="inline-flex items-center gap-1.5 border border-[#D9B96C] bg-[#C29A45]/20 px-2.5 py-1 font-serif text-xs text-[#F7F1E3] hover:bg-[#C29A45]/35 cursor-pointer"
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
                      className="inline-flex items-center gap-1.5 border border-[#C29A45]/60 bg-[#176B48]/45 px-2.5 py-1 font-serif text-xs text-[#F7F1E3] hover:bg-[#176B48]/75 cursor-pointer"
                    >
                      <span>{item}</span>
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  ))}
                  {filters.univers.map((item) => (
                    <button
                      key={`u-${item}`}
                      type="button"
                      onClick={() => toggleMultiFacet('univers', item)}
                      className="inline-flex items-center gap-1.5 border border-[#C29A45]/60 bg-[#176B48]/45 px-2.5 py-1 font-serif text-xs text-[#F7F1E3] hover:bg-[#176B48]/75 cursor-pointer"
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
                      className="inline-flex items-center gap-1.5 border border-[#C29A45]/60 bg-[#176B48]/45 px-2.5 py-1 font-serif text-xs text-[#F7F1E3] hover:bg-[#176B48]/75 cursor-pointer"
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
                      className="inline-flex items-center gap-1.5 border border-[#C29A45]/60 bg-[#176B48]/45 px-2.5 py-1 font-serif text-xs text-[#F7F1E3] hover:bg-[#176B48]/75 cursor-pointer"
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
              <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 sm:gap-x-7">
                {filteredBooks.map((livre) => (
                  <BookCard key={livre.id} livre={livre} />
                ))}
              </div>
            ) : (
              <div className="mt-10 folio-frame bg-[#0A2E20] px-6 py-14 text-center">
                <h2 className="font-display text-xl font-medium text-[#F7F1E3]">
                  Aucun ouvrage ne réunit tous ces critères
                </h2>
                <p className="mx-auto mt-3 max-w-md font-serif text-sm text-[#E9DFC9]/80">
                  Les filtres fonctionnent en logique ET : chaque livre affiché doit
                  correspondre à l’ensemble des critères sélectionnés. Essayez de
                  retirer un filtre ou de réinitialiser votre recherche.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 inline-flex min-h-[44px] items-center gap-2 border border-[#D9B96C] bg-[#C29A45] px-6 py-2.5 font-display text-xs font-semibold tracking-wider text-[#061E15] hover:bg-[#D9B96C] transition-colors cursor-pointer"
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
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-sm flex-col border-r border-[#C29A45]/45 bg-[#08291D] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#C29A45]/30 px-5 py-4">
              <h2 className="font-display text-base font-semibold text-[#F7F1E3]">
                Filtrer le catalogue
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Fermer les filtres"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#C29A45]/40 text-[#F7F1E3]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">{filterPanelContent}</div>
            <div className="border-t border-[#C29A45]/30 bg-[#061E15] p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full min-h-[44px] bg-[#C29A45] font-display text-sm font-semibold tracking-wider text-[#061E15]"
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
