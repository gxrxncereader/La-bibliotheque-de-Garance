import React, {useEffect, useMemo, useState} from 'react';
import {
  BookMarked,
  Building2,
  ChevronDown,
  ChevronRight,
  Feather,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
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

type AccordionSectionKey =
  | 'format'
  | 'genres'
  | 'publics'
  | 'tropes'
  | 'ambiances'
  | 'geographie'
  | 'creatures'
  | 'spicy';

const DEFAULT_OPEN_SECTIONS: Record<AccordionSectionKey, boolean> = {
  format: true,
  genres: true,
  publics: false,
  tropes: false,
  ambiances: false,
  geographie: false,
  creatures: false,
  spicy: false,
};

function computeInitialOpenSections(
  preset?: Partial<CatalogueFilters>,
): Record<AccordionSectionKey, boolean> {
  return {
    ...DEFAULT_OPEN_SECTIONS,
    ...(preset?.publics?.length ? {publics: true} : {}),
    ...(preset?.tropes?.length ? {tropes: true} : {}),
    ...(preset?.ambiances?.length ? {ambiances: true} : {}),
    ...(preset?.geographie?.length ? {geographie: true} : {}),
    ...(preset?.creatures?.length ? {creatures: true} : {}),
    ...(preset?.spicy !== undefined && preset?.spicy !== null ? {spicy: true} : {}),
  };
}

export function CataloguePage() {
  const {data, taxonomy, maisonsEdition} = useLibrary();
  const {route} = useRouter();

  useSEO({
    title:
      'Catalogue de romans Fantasy & Romantasy — Filtrer par tropes, créatures et ambiances | Pick My Next Read',
    description:
      'Explorez et filtrez plus de 1 300 romans Fantasy, Romantasy, Dark Fantasy et Young Adult par tropes, créatures, géographies, ambiances et niveau spicy.',
    path: 'catalogue',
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
  const [filterSearch, setFilterSearch] = useState('');
  const [openSections, setOpenSections] = useState<Record<AccordionSectionKey, boolean>>(
    () => computeInitialOpenSections(route.cataloguePreset),
  );

  useEffect(() => {
    if (route.cataloguePreset) {
      setFilters(resolvePreset(route.cataloguePreset));
      setOpenSections(computeInitialOpenSections(route.cataloguePreset));
    }
  }, [route.cataloguePreset, maisonsEdition]);

  const toggleSection = (key: AccordionSectionKey) => {
    setOpenSections((prev) => ({...prev, [key]: !prev[key]}));
  };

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

  const normalizedFilterQuery = normalizeText(filterSearch);
  const isSearchingFilters = normalizedFilterQuery.length > 0;

  const formatOptions = [
    {id: 'tous' as const, label: 'Tous', fullLabel: 'Tous les formats', count: formatCounts.tous},
    {id: 'oneshot' as const, label: 'One-shot', fullLabel: 'One-shot', count: formatCounts.oneshot},
    {
      id: 'saga' as const,
      label: 'Sagas & Duologies',
      fullLabel: 'Sagas & Duologies',
      count: formatCounts.saga,
    },
  ];

  const matchingFormatOptions = isSearchingFilters
    ? normalizeText('Format').includes(normalizedFilterQuery)
      ? formatOptions
      : formatOptions.filter(
          (o) =>
            normalizeText(o.label).includes(normalizedFilterQuery) ||
            normalizeText(o.fullLabel).includes(normalizedFilterQuery),
        )
    : formatOptions;

  const matchingSpicyLevels = isSearchingFilters
    ? normalizeText('Niveau Spicy').includes(normalizedFilterQuery)
      ? SPICY_LEVELS
      : SPICY_LEVELS.filter(
          (item) =>
            normalizeText(item.shortLabel).includes(normalizedFilterQuery) ||
            normalizeText(item.description).includes(normalizedFilterQuery),
        )
    : SPICY_LEVELS;

  const renderAccordionSection = ({
    sectionKey,
    title,
    activeCount,
    tone,
    isForceOpen,
    children,
  }: {
    sectionKey: AccordionSectionKey;
    title: string;
    activeCount: number;
    tone: 'burgundy' | 'forest' | 'midnight';
    isForceOpen: boolean;
    children: React.ReactNode;
  }) => {
    const isExpanded = isForceOpen || openSections[sectionKey];
    const badgeColor =
      tone === 'burgundy'
        ? 'bg-[#4E1D2B] text-[#F8F5EE]'
        : tone === 'midnight'
          ? 'bg-[#152238] text-[#F8F5EE]'
          : 'bg-[#1B3B2B] text-[#F8F5EE]';

    return (
      <div
        key={sectionKey}
        className="border-t border-[#DFD6C3]/85 first:border-t-0"
      >
        <button
          type="button"
          onClick={() => toggleSection(sectionKey)}
          aria-expanded={isExpanded}
          className="flex w-full items-center justify-between gap-2 py-2.5 text-left transition-colors hover:text-[#4E1D2B] cursor-pointer group"
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <span className="font-display text-[15px] font-semibold text-[#141A24] group-hover:text-[#4E1D2B] transition-colors">
              {title}
            </span>
            {activeCount > 0 && (
              <span
                className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 font-serif text-[11px] font-semibold tabular-nums ${badgeColor}`}
              >
                {activeCount}
              </span>
            )}
          </span>
          {isExpanded ? (
            <ChevronDown
              className="h-4 w-4 shrink-0 text-[#7A6B4F] group-hover:text-[#4E1D2B] transition-transform"
              aria-hidden="true"
            />
          ) : (
            <ChevronRight
              className="h-4 w-4 shrink-0 text-[#7A6B4F] group-hover:text-[#4E1D2B] transition-transform"
              aria-hidden="true"
            />
          )}
        </button>

        {isExpanded && <div className="pb-3 pt-0.5">{children}</div>}
      </div>
    );
  };

  const renderMultiFacetSection = (
    sectionKey: Exclude<AccordionSectionKey, 'format' | 'spicy'>,
    title: string,
    key: MultiFacetKey,
    options: string[],
    activeTone: 'burgundy' | 'forest' | 'midnight' = 'forest',
  ) => {
    const titleMatches =
      isSearchingFilters && normalizeText(title).includes(normalizedFilterQuery);
    const visibleOptions = isSearchingFilters
      ? titleMatches
        ? options
        : options.filter((opt) => normalizeText(opt).includes(normalizedFilterQuery))
      : options;

    if (isSearchingFilters && visibleOptions.length === 0) {
      return null;
    }

    const activeClasses =
      activeTone === 'burgundy'
        ? 'border-[#4E1D2B] bg-[#4E1D2B] text-[#F8F5EE] font-medium shadow-2xs'
        : activeTone === 'midnight'
          ? 'border-[#152238] bg-[#152238] text-[#F8F5EE] font-medium shadow-2xs'
          : 'border-[#1B3B2B] bg-[#1B3B2B] text-[#F8F5EE] font-medium shadow-2xs';

    return renderAccordionSection({
      sectionKey,
      title,
      activeCount: filters[key].length,
      tone: activeTone,
      isForceOpen: isSearchingFilters,
      children: (
        <div className="flex flex-wrap gap-1.5">
          {visibleOptions.map((option) => {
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
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-serif text-xs leading-tight transition-colors cursor-pointer ${
                  isSelected
                    ? activeClasses
                    : isDisabledHint
                      ? 'border-[#DFD6C3]/65 bg-transparent text-[#141A24]/35 hover:border-[#DFD6C3] hover:text-[#4A5362]'
                      : 'border-[#DFD6C3] bg-[#F8F5EE] text-[#141A24]/90 hover:border-[#C8A252] hover:bg-[#F1ECE1]'
                }`}
              >
                <span>{option}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    isSelected ? 'text-[#DFC07A]' : 'text-[#7A6B4F]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      ),
    });
  };

  const renderedSections = [
    matchingFormatOptions.length > 0
      ? renderAccordionSection({
          sectionKey: 'format',
          title: 'Format',
          activeCount: hasFormatFilter ? 1 : 0,
          tone: 'midnight',
          isForceOpen: isSearchingFilters,
          children: (
            <div className="flex flex-wrap gap-1.5">
              {matchingFormatOptions.map((option) => {
                const isSelected = activeFormat === option.id;
                const isZero = !isSelected && option.count === 0;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setFormatFilter(option.id)}
                    aria-pressed={isSelected}
                    title={option.fullLabel}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-serif text-xs leading-tight transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#152238] bg-[#152238] text-[#F8F5EE] font-medium shadow-2xs'
                        : isZero
                          ? 'border-[#DFD6C3]/65 text-[#141A24]/35 hover:border-[#DFD6C3]'
                          : 'border-[#DFD6C3] bg-[#F8F5EE] text-[#141A24]/90 hover:border-[#C8A252] hover:bg-[#F1ECE1]'
                    }`}
                  >
                    <span>{option.label}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        isSelected ? 'text-[#DFC07A]' : 'text-[#7A6B4F]'
                      }`}
                    >
                      {option.count}
                    </span>
                  </button>
                );
              })}
            </div>
          ),
        })
      : null,
    renderMultiFacetSection('genres', 'Genres', 'genres', taxonomy.genres, 'burgundy'),
    renderMultiFacetSection('publics', 'Public', 'publics', taxonomy.publics, 'midnight'),
    renderMultiFacetSection('tropes', 'Tropes', 'tropes', taxonomy.tropes, 'forest'),
    renderMultiFacetSection('ambiances', 'Ambiances', 'ambiances', taxonomy.ambiances, 'midnight'),
    renderMultiFacetSection(
      'geographie',
      'Géographie',
      'geographie',
      taxonomy.geographie,
      'forest',
    ),
    renderMultiFacetSection('creatures', 'Créatures', 'creatures', taxonomy.creatures, 'burgundy'),
    matchingSpicyLevels.length > 0
      ? renderAccordionSection({
          sectionKey: 'spicy',
          title: 'Niveau Spicy',
          activeCount: filters.spicy !== null ? 1 : 0,
          tone: 'burgundy',
          isForceOpen: isSearchingFilters,
          children: (
            <div className="flex flex-wrap gap-1.5">
              {matchingSpicyLevels.map((item) => {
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
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-serif text-xs leading-tight transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#4E1D2B] bg-[#4E1D2B] text-[#F8F5EE] font-medium shadow-2xs'
                        : isZero
                          ? 'border-[#DFD6C3]/65 text-[#141A24]/35 hover:border-[#DFD6C3]'
                          : 'border-[#DFD6C3] bg-[#F8F5EE] text-[#141A24]/90 hover:border-[#C8A252] hover:bg-[#F1ECE1]'
                    }`}
                  >
                    <SpicyIndicator
                      level={item.level}
                      size="xs"
                      showZero
                      tone={isSelected ? 'dark' : 'parchment'}
                      className="shrink-0"
                    />
                    <span>{item.shortLabel}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        isSelected ? 'text-[#DFC07A]' : 'text-[#7A6B4F]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          ),
        })
      : null,
  ].filter(Boolean);

  const filterPanelContent = (
    <div className="space-y-3.5">
      {/* Mini-barre de recherche rapide dans les filtres */}
      <div className="relative">
        <label htmlFor="sidebar-filter-search" className="sr-only">
          Filtrer un tag, une créature, un trope ou une ambiance
        </label>
        <Search
          className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7A6B4F]"
          aria-hidden="true"
        />
        <input
          id="sidebar-filter-search"
          type="text"
          value={filterSearch}
          onChange={(e) => setFilterSearch(e.target.value)}
          placeholder="Filtrer un tag, une créature..."
          className="h-9 w-full rounded-full border border-[#C8A252]/55 bg-[#FCFBF7] pl-8 pr-7 font-serif text-xs text-[#141A24] placeholder:text-[#7A6B4F]/85 focus:border-[#4E1D2B] focus:outline-none"
        />
        {filterSearch && (
          <button
            type="button"
            onClick={() => setFilterSearch('')}
            aria-label="Effacer le filtre rapide"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#7A6B4F] hover:text-[#4E1D2B] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Filtres rapides compacts : Coups de cœur & Fantasy francophone */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#DFD6C3] pb-3.5">
        <button
          type="button"
          onClick={toggleCoupDeCoeur}
          aria-pressed={Boolean(filters.coupDeCoeurUniquement)}
          className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 font-serif text-xs transition-colors cursor-pointer whitespace-nowrap ${
            filters.coupDeCoeurUniquement
              ? 'border-[#C8A252] bg-[#4E1D2B] text-[#F8F5EE] font-medium shadow-2xs'
              : 'border-[#C8A252]/65 bg-[#F8F5EE] text-[#4E1D2B] hover:border-[#4E1D2B] hover:bg-[#F1ECE1]'
          }`}
        >
          <WaxSealHeartIcon className="h-3.5 w-3.5 shrink-0" />
          <span>Coups de cœur</span>
          <span
            className={`text-[11px] tabular-nums ${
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
          className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 font-serif text-xs transition-colors cursor-pointer whitespace-nowrap ${
            filters.fantasyFrancophoneUniquement
              ? 'border-[#C8A252] bg-[#1B3B2B] text-[#F8F5EE] font-medium shadow-2xs'
              : 'border-[#1B3B2B]/40 bg-[#F8F5EE] text-[#1B3B2B] hover:border-[#1B3B2B] hover:bg-[#F1ECE1]'
          }`}
        >
          <Feather
            className={`h-3.5 w-3.5 shrink-0 ${
              filters.fantasyFrancophoneUniquement ? 'text-[#DFC07A]' : 'text-[#1B3B2B]'
            }`}
            aria-hidden="true"
          />
          <span>Fantasy francophone</span>
          <span
            className={`text-[11px] tabular-nums ${
              filters.fantasyFrancophoneUniquement ? 'text-[#DFC07A]' : 'text-[#7A6B4F]'
            }`}
          >
            {fantasyFrancophoneCount}
          </span>
        </button>
      </div>

      {/* En-tête logique ET + réinitialisation */}
      <div className="flex items-center justify-between gap-2">
        <p className="font-serif text-[11px] italic text-[#4A5362]">
          Filtres cumulables (ET)
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 font-serif text-[11px] text-[#4E1D2B] hover:text-[#141A24] underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Réinitialiser</span>
          </button>
        )}
      </div>

      {/* Sections en accordéons repliables */}
      <div>
        {renderedSections.length > 0 ? (
          renderedSections
        ) : (
          <p className="py-4 text-center font-serif text-xs italic text-[#4A5362]">
            Aucun filtre ne correspond à « {filterSearch.trim()} ».
          </p>
        )}
      </div>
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
                <option value="auteur">Auteur, Saga &amp; Tome (par défaut)</option>
                <option value="recent">Ajouts les plus récents</option>
                <option value="ancien">Ajouts les plus anciens</option>
                <option value="titre">Titre (A à Z)</option>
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
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[252px_minmax(0,1fr)] gap-7 items-start">
          {/* Desktop Faceted Filter Sidebar */}
          <aside
            aria-label="Filtres du catalogue"
            className="hidden lg:block folio-frame-light bg-[#FAF7F0] p-4 sm:p-5"
          >
            {filterPanelContent}
          </aside>

          {/* Book Results Column */}
          <div className="min-w-0">
            {/* Results Counter & Clickable Active Filter Pills */}
            <div className="border-b border-[#DFD6C3] pb-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-serif text-sm text-[#4A5362] tabular-nums">
                  <span className="font-display text-xl font-semibold text-[#141A24]">
                    {filteredBooks.length}
                  </span>{' '}
                  {filteredBooks.length > 1 ? 'livres correspondants' : 'livre correspondant'} sur{' '}
                  <span>{data.livres.length}</span>
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleCoupDeCoeur}
                    aria-pressed={Boolean(filters.coupDeCoeurUniquement)}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 font-serif text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      filters.coupDeCoeurUniquement
                        ? 'border-[#C8A252] bg-[#4E1D2B] text-[#F8F5EE]'
                        : 'border-[#C8A252]/65 bg-[#FAF7F0] text-[#4E1D2B] hover:border-[#4E1D2B] hover:bg-[#4E1D2B]/10'
                    }`}
                  >
                    <WaxSealHeartIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>Coups de cœur</span>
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
              <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {filteredBooks.map((livre) => (
                  <BookCard key={livre.id} livre={livre} compact />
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
