import React, {useMemo, useState} from 'react';
import {ArrowRight, BookMarked, BookOpen, Feather, Instagram, Search, Sparkles} from 'lucide-react';
import {BookCard} from '../components/BookCard';
import {WaxSealHeartIcon} from '../components/WaxSealBadge';
import {
  CrownFolioDivider,
  DragonCrestDivider,
} from '../components/ornaments/EngravedDividers';
import {
  HeroEditorialCrest,
  HeroEditorialFlourishBottom,
  HeroFrontispiece,
} from '../components/ornaments/HeroFrontispiece';
import {IlluminatedDropCap} from '../components/ornaments/IlluminatedDropCap';
import {MidnightArchTransition} from '../components/ornaments/MidnightArchTransition';
import {
  AmbianceEngraving,
  CreatureEngraving,
  GenreEngraving,
  GeographieEngraving,
  TropeEngraving,
} from '../components/ornaments/TaxonomyEngravings';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {useSEO} from '../hooks/useSEO';
import {
  getBookGenres,
  getBookPublics,
  isOneShotBook,
  normalizeText,
} from '../utils/libraryEngine';

type ShelfTabId = 'genres' | 'tropes' | 'ambiances' | 'geographie' | 'creatures';

interface ShelfTabMeta {
  id: ShelfTabId;
  label: string;
  subtitle: string;
  accentText: string;
  activeBg: string;
  hoverRing: string;
}

const SHELF_TABS: readonly ShelfTabMeta[] = [
  {
    id: 'genres',
    label: 'Genres',
    subtitle: 'Les grandes familles de l’imaginaire, de la High Fantasy au Steampunk.',
    accentText: 'text-[#4E1D2B]',
    activeBg: 'bg-[#4E1D2B] border-[#4E1D2B] text-[#F8F5EE]',
    hoverRing: 'hover:border-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE]',
  },
  {
    id: 'tropes',
    label: 'Tropes',
    subtitle: 'Les dynamiques narratives et amoureuses qui font battre le cœur d’un roman.',
    accentText: 'text-[#152238]',
    activeBg: 'bg-[#152238] border-[#152238] text-[#F8F5EE]',
    hoverRing: 'hover:border-[#152238] hover:bg-[#152238] hover:text-[#F8F5EE]',
  },
  {
    id: 'ambiances',
    label: 'Ambiances',
    subtitle: 'Saisons, lumières, mythologies et atmosphères pour lire selon votre humeur.',
    accentText: 'text-[#1B3B2B]',
    activeBg: 'bg-[#1B3B2B] border-[#1B3B2B] text-[#F8F5EE]',
    hoverRing: 'hover:border-[#1B3B2B] hover:bg-[#1B3B2B] hover:text-[#F8F5EE]',
  },
  {
    id: 'geographie',
    label: 'Géographie',
    subtitle: 'Terres d’inspiration culturelle, légendes celtes, déserts persans et mers lointaines.',
    accentText: 'text-[#244435]',
    activeBg: 'bg-[#244435] border-[#244435] text-[#F8F5EE]',
    hoverRing: 'hover:border-[#244435] hover:bg-[#244435] hover:text-[#F8F5EE]',
  },
  {
    id: 'creatures',
    label: 'Créatures',
    subtitle: 'Dragons, faes, sorcières, vampires et êtres mythiques peuplant les rayonnages.',
    accentText: 'text-[#4E1D2B]',
    activeBg: 'bg-[#4E1D2B] border-[#4E1D2B] text-[#F8F5EE]',
    hoverRing: 'hover:border-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE]',
  },
];

function renderTabEngraving(id: ShelfTabId, className = 'h-7 w-7 shrink-0') {
  switch (id) {
    case 'genres':
      return <GenreEngraving className={className} />;
    case 'tropes':
      return <TropeEngraving className={className} />;
    case 'ambiances':
      return <AmbianceEngraving className={className} />;
    case 'geographie':
      return <GeographieEngraving className={className} />;
    case 'creatures':
      return <CreatureEngraving className={className} />;
  }
}

export function HomePage() {
  const {data, taxonomy} = useLibrary();
  const {navigate, openBook, openCatalogueWith, hrefFor} = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeShelfTab, setActiveShelfTab] = useState<ShelfTabId>('genres');

  useSEO({
    title:
      'Pick My Next Read — Trouvez votre prochaine lecture Fantasy & Romantasy par tropes et ambiances',
    description:
      'Trouvez votre prochaine lecture Fantasy, Romantasy, Young Adult et imaginaire francophone en filtrant plus de 1 300 romans par tropes, créatures et ambiances.',
    path: '',
  });

  const favoriteBooks = useMemo(
    () => data.livres.filter((l) => l.coupDeCoeur),
    [data.livres],
  );

  const recentFavoriteMosaic = useMemo(() => {
    const sortedFavorites = [...favoriteBooks].sort((a, b) =>
      (b.dateAjout || '').localeCompare(a.dateAjout || ''),
    );
    if (sortedFavorites.length >= 3) {
      return sortedFavorites.slice(0, 3);
    }
    const chosenIds = new Set(sortedFavorites.map((b) => b.id));
    const fallback = data.livres.filter((b) => !chosenIds.has(b.id));
    return [...sortedFavorites, ...fallback].slice(0, 3);
  }, [favoriteBooks, data.livres]);

  const catalogStatLabel = useMemo(() => {
    const total = data.livres.length;
    if (total >= 100) {
      const floored = Math.floor(total / 100) * 100;
      return `+ de ${floored.toLocaleString('fr-FR')} romans référencés`;
    }
    return `${total.toLocaleString('fr-FR')} ${total > 1 ? 'romans référencés' : 'roman référencé'}`;
  }, [data.livres.length]);

  const francophoneCount = useMemo(
    () => data.livres.filter((l) => l.fantasyFrancophone).length,
    [data.livres],
  );

  const oneShotCount = useMemo(
    () => data.livres.filter((l) => isOneShotBook(l)).length,
    [data.livres],
  );

  const featuredBooks = useMemo(() => {
    const selected = data.livres.filter((l) => l.selection);
    return (selected.length > 0 ? selected : data.livres).slice(0, 5);
  }, [data.livres]);

  // Diversify the 5 homepage "Derniers ajouts": max 1 book per saga AND per author
  const latestBooks = useMemo(() => {
    const sorted = [...data.livres].sort((a, b) =>
      (b.dateAjout || '').localeCompare(a.dateAjout || ''),
    );
    const picked: typeof sorted = [];
    const seenAuthors = new Set<string>();
    const seenSeries = new Set<string>();

    for (const livre of sorted) {
      if (picked.length >= 5) break;
      const authorKey = normalizeText(livre.auteur || '');
      const serieKey = normalizeText(livre.infosComplementaires?.serie || '');

      if (authorKey && seenAuthors.has(authorKey)) continue;
      if (serieKey && seenSeries.has(serieKey)) continue;

      picked.push(livre);
      if (authorKey) seenAuthors.add(authorKey);
      if (serieKey) seenSeries.add(serieKey);
    }

    if (picked.length < 5) {
      const pickedIds = new Set(picked.map((b) => b.id));
      for (const livre of sorted) {
        if (picked.length >= 5) break;
        if (!pickedIds.has(livre.id)) {
          picked.push(livre);
          pickedIds.add(livre.id);
        }
      }
    }

    return picked;
  }, [data.livres]);

  const countBy = useMemo(() => {
    const genreCounts = new Map<string, number>();
    const publicCounts = new Map<string, number>();
    const tropeCounts = new Map<string, number>();
    const ambianceCounts = new Map<string, number>();
    const geographieCounts = new Map<string, number>();
    const creatureCounts = new Map<string, number>();

    for (const livre of data.livres) {
      for (const genre of getBookGenres(livre)) {
        const g = normalizeText(genre);
        genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1);
      }
      for (const pub of getBookPublics(livre)) {
        const p = normalizeText(pub);
        publicCounts.set(p, (publicCounts.get(p) ?? 0) + 1);
      }
      for (const t of livre.tropes) {
        const k = normalizeText(t);
        tropeCounts.set(k, (tropeCounts.get(k) ?? 0) + 1);
      }
      for (const a of livre.ambiances) {
        const k = normalizeText(a);
        ambianceCounts.set(k, (ambianceCounts.get(k) ?? 0) + 1);
      }
      for (const geo of livre.geographie ?? []) {
        const k = normalizeText(geo);
        geographieCounts.set(k, (geographieCounts.get(k) ?? 0) + 1);
      }
      for (const c of livre.creatures ?? []) {
        const k = normalizeText(c);
        creatureCounts.set(k, (creatureCounts.get(k) ?? 0) + 1);
      }
    }

    return {
      genreCounts,
      publicCounts,
      tropeCounts,
      ambianceCounts,
      geographieCounts,
      creatureCounts,
    };
  }, [data.livres]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    openCatalogueWith({recherche: searchTerm.trim()});
  };

  const handleRandomBook = () => {
    if (data.livres.length === 0) return;
    const randomIndex = Math.floor(Math.random() * data.livres.length);
    const chosen = data.livres[randomIndex];
    if (chosen) {
      openBook(chosen.id);
    }
  };

  const activeTabMeta = SHELF_TABS.find((t) => t.id === activeShelfTab) ?? SHELF_TABS[0];

  const activeTabItems: {label: string; count: number; onSelect: () => void}[] = useMemo(() => {
    switch (activeShelfTab) {
      case 'genres':
        return taxonomy.genres.map((item) => ({
          label: item,
          count: countBy.genreCounts.get(normalizeText(item)) ?? 0,
          onSelect: () => openCatalogueWith({genres: [item]}),
        }));
      case 'tropes':
        return taxonomy.tropes.map((item) => ({
          label: item,
          count: countBy.tropeCounts.get(normalizeText(item)) ?? 0,
          onSelect: () => openCatalogueWith({tropes: [item]}),
        }));
      case 'ambiances':
        return taxonomy.ambiances.map((item) => ({
          label: item,
          count: countBy.ambianceCounts.get(normalizeText(item)) ?? 0,
          onSelect: () => openCatalogueWith({ambiances: [item]}),
        }));
      case 'geographie':
        return taxonomy.geographie.map((item) => ({
          label: item,
          count: countBy.geographieCounts.get(normalizeText(item)) ?? 0,
          onSelect: () => openCatalogueWith({geographie: [item]}),
        }));
      case 'creatures':
        return taxonomy.creatures.map((item) => ({
          label: item,
          count: countBy.creatureCounts.get(normalizeText(item)) ?? 0,
          onSelect: () => openCatalogueWith({creatures: [item]}),
        }));
    }
  }, [activeShelfTab, taxonomy, countBy, openCatalogueWith]);

  return (
    <div className="parchment-paper-surface">
      {/* 1. EDITORIAL MIDNIGHT BLUE, BOTANICAL GOLD & FAIRY TWINKLE HERO */}
      <section className="midnight-header-surface relative overflow-hidden">
        <HeroFrontispiece>
          <div className="mx-auto max-w-3xl text-center">
            <HeroEditorialCrest />

            <p className="font-serif text-xs sm:text-sm italic tracking-[0.2em] text-[#DFC07A]/95">
              Catalogue littéraire personnel
            </p>

            <div className="relative mt-3.5">
              {/* Soft diffused golden luminous halo behind the main hero title */}
              <div
                aria-hidden="true"
                className="hero-title-halo pointer-events-none absolute left-1/2 top-1/2 -z-10 h-44 w-[min(92vw,34rem)] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
              />
              <h1 className="relative font-display text-4xl sm:text-5xl lg:text-[4.15rem] font-medium leading-[1.08] tracking-[0.015em] text-[#F8F5EE] drop-shadow-[0_2px_22px_rgba(223,192,122,0.18)]">
                Pick My{' '}
                <span className="block sm:inline italic font-normal text-[#DFC07A] tracking-[0.01em]">
                  Next Read
                </span>
              </h1>
            </div>

            <HeroEditorialFlourishBottom />

            <p className="mx-auto mt-4 max-w-2xl font-serif text-sm sm:text-base leading-relaxed text-[#EAE3D2]/90">
              Explorez les rayonnages par genres, tropes, ambiances et géographie pour
              trouver votre prochaine lecture envoûtante.
            </p>

            {/* Working integrated search bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto mt-6 max-w-xl"
              role="search"
              aria-label="Rechercher dans la bibliothèque"
            >
              <div className="flex flex-col sm:flex-row items-stretch rounded-full border border-[#C8A252]/55 bg-[#09101D]/90 p-1.5 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.65)]">
                <label htmlFor="home-search" className="sr-only">
                  Rechercher un titre, un auteur, un éditeur ou un tag
                </label>
                <div className="relative flex-1 flex items-center">
                  <Search
                    className="pointer-events-none absolute left-4 h-4 w-4 text-[#C8A252]"
                    aria-hidden="true"
                  />
                  <input
                    id="home-search"
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Titre, auteur, maison d’édition ou tag…"
                    className="h-11 w-full bg-transparent pl-11 pr-3 font-serif text-sm text-[#F8F5EE] placeholder:text-[#EAE3D2]/55 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-1.5 sm:mt-0 inline-flex h-11 items-center justify-center rounded-full bg-[#1B3B2B] border border-[#C8A252]/45 px-6 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#244D39] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Rechercher
                </button>
              </div>
            </form>

            {/* Primary CTA + Playful Random Book Discovery Button */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
              <a
                href={hrefFor('catalogue')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('catalogue');
                }}
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-[#DFC07A] bg-[#C8A252] px-6 py-2.5 font-serif text-sm font-semibold tracking-wide text-[#0D1626] shadow-[0_8px_24px_-8px_rgba(200,162,82,0.55)] hover:bg-[#DFC07A] transition-all duration-200 whitespace-nowrap"
              >
                <span>Explorer le catalogue</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleRandomBook}
                disabled={data.livres.length === 0}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#DFC07A]/80 bg-gradient-to-r from-[#1B3B2B] via-[#224A36] to-[#1B3B2B] px-6 py-2.5 font-serif text-sm font-medium tracking-wide text-[#F5E1A8] shadow-[0_8px_22px_-8px_rgba(27,59,43,0.75)] hover:border-[#F2DCA2] hover:from-[#244D39] hover:to-[#244D39] hover:text-[#FFF8E4] disabled:opacity-45 transition-all duration-200 whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
                <span>Une lecture au hasard ✨</span>
              </button>
            </div>

            <div className="mt-4">
              <a
                href={hrefFor('nouveautes')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('nouveautes');
                }}
                className="border-b border-[#C8A252]/55 pb-1 font-serif text-xs sm:text-sm text-[#EAE3D2]/90 hover:border-[#DFC07A] hover:text-[#DFC07A] transition-colors whitespace-nowrap"
              >
                Voir les derniers ajouts ({data.livres.length})
              </a>
            </div>
          </div>
        </HeroFrontispiece>

        {/* Sculpted curved arch transition into the parchment canvas */}
        <MidnightArchTransition bottomFill="#F8F5EE" />
      </section>

      {/* 2. LES COUPS DE CŒUR DE GARANCE — AUTOMATICALLY HIDDEN WHEN NO BOOK IS MARKED */}
      {favoriteBooks.length > 0 && (
        <section className="parchment-paper-surface pt-8 pb-5 sm:pt-10 sm:pb-7">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-2 font-serif text-xs italic tracking-[0.14em] text-[#4E1D2B]">
                  <WaxSealHeartIcon className="h-4 w-4" />
                  <span>Mes ouvrages préférés</span>
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#141A24]">
                  Les Coups de cœur{' '}
                  <span className="italic font-normal text-[#4E1D2B]">de Garance</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openCatalogueWith({coupDeCoeurUniquement: true})}
                className="inline-flex items-center gap-2 border-b border-[#4E1D2B]/65 pb-1 font-serif text-sm text-[#4E1D2B] hover:text-[#141A24] hover:border-[#141A24] transition-colors self-start sm:self-auto whitespace-nowrap cursor-pointer"
              >
                <span>Voir tous les coups de cœur ({favoriteBooks.length})</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-x-5">
              {favoriteBooks.slice(0, 5).map((livre) => (
                <BookCard key={livre.id} livre={livre} shape="arch" compact />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. SÉLECTION DE LA BIBLIOTHÈQUE — FAIRY-ARCH FRAMED FEATURED BOOKS */}
      <section className="parchment-paper-surface py-9 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <DragonCrestDivider tone="ink" className="mb-5" />

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="font-serif text-xs italic tracking-[0.14em] text-[#4E1D2B]">
                Ouvrages mis en lumière
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#141A24]">
                Sélection{' '}
                <span className="italic font-normal text-[#1B3B2B]">
                  de la bibliothèque
                </span>
              </h2>
            </div>
            <a
              href={hrefFor('catalogue')}
              onClick={(e) => {
                e.preventDefault();
                navigate('catalogue');
              }}
              className="inline-flex items-center gap-2 border-b border-[#C8A252] pb-1 font-serif text-sm text-[#152238] hover:text-[#4E1D2B] hover:border-[#4E1D2B] transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              <span>Parcourir tout le catalogue</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-x-5">
            {featuredBooks.map((livre) => (
              <BookCard key={livre.id} livre={livre} shape="arch" compact />
            ))}
          </div>
        </div>
      </section>

      {/* 4. INDEX DES RAYONNAGES — COMPACT THEMATIC TABS & BOTANICAL SEAL LABELS */}
      <section className="parchment-warm-surface border-y border-[#DFD6C3] py-7 sm:py-9">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <CrownFolioDivider tone="burgundy" className="mb-3" />

          <div className="mx-auto max-w-2xl text-center">
            <p className="font-serif text-xs italic tracking-[0.14em] text-[#1B3B2B]">
              Index des rayonnages
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-[1.75rem] font-semibold text-[#141A24]">
              Entrer par{' '}
              <span className="italic font-normal text-[#4E1D2B]">
                genres, tropes
              </span>
              , ambiances, géographie et créatures
            </h2>
            <p className="mt-1.5 font-serif text-xs sm:text-sm text-[#4A5362]">
              Choisissez un rayon ci-dessous, puis touchez un sceau botanique pour
              ouvrir immédiatement les ouvrages correspondants dans le catalogue.
            </p>
          </div>

          {/* Thematic Tab Navigation */}
          <div
            role="tablist"
            aria-label="Rayonnages de la bibliothèque"
            className="mt-5 flex flex-wrap items-center justify-center gap-2"
          >
            {SHELF_TABS.map((tab) => {
              const isActive = activeShelfTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveShelfTab(tab.id)}
                  className={`inline-flex min-h-[36px] items-center gap-2 rounded-full border px-3.5 sm:px-4 py-1.5 font-serif text-xs sm:text-sm transition-all duration-200 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? `${tab.activeBg} shadow-[0_6px_16px_-8px_rgba(13,22,38,0.45)]`
                      : 'border-[#C8A252]/55 bg-[#FAF7F0] text-[#141A24] hover:border-[#C8A252] hover:bg-white'
                  }`}
                >
                  <span className={isActive ? 'brightness-150 saturate-50' : ''}>
                    {renderTabEngraving(tab.id, 'h-5 w-5 shrink-0')}
                  </span>
                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Tab Botanical Seal Cloud Panel */}
          <div
            role="tabpanel"
            className="mt-4 rounded-[20px] border border-[#C8A252]/55 bg-[#FCFBF7]/92 px-5 py-4 sm:px-7 sm:py-5 shadow-[0_14px_32px_-22px_rgba(13,22,38,0.2),inset_0_0_0_4px_rgba(248,245,238,0.9),inset_0_0_0_5px_rgba(200,162,82,0.22)]"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-[#DFD6C3] pb-3">
              <div className="flex items-center gap-3">
                {renderTabEngraving(activeTabMeta.id, 'h-8 w-8 shrink-0')}
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-semibold text-[#141A24]">
                    {activeTabMeta.label}
                  </h3>
                  <p className="font-serif text-xs text-[#4A5362]">
                    {activeTabMeta.subtitle}
                  </p>
                </div>
              </div>

              {activeShelfTab === 'genres' && (
                <a
                  href={hrefFor('grimoire')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('grimoire');
                  }}
                  className="inline-flex items-center gap-1.5 border-b border-[#C8A252] pb-0.5 font-serif text-xs text-[#4E1D2B] hover:text-[#141A24] transition-colors self-start sm:self-auto whitespace-nowrap"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#C8A252]" aria-hidden="true" />
                  <span>Consulter le Grimoire des genres</span>
                </a>
              )}
            </div>

            {/* Compact Rounded Botanical Seals / Apothecary Labels */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
              {activeTabItems.map((entry) => (
                <button
                  key={entry.label}
                  type="button"
                  onClick={entry.onSelect}
                  className={`group inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[#C8A252]/65 bg-[#F8F5EE] px-3 py-1 font-serif text-xs sm:text-[13px] text-[#141A24] shadow-[inset_0_0_0_1.5px_rgba(255,252,245,0.85)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_16px_-10px_rgba(13,22,38,0.28)] cursor-pointer whitespace-nowrap ${activeTabMeta.hoverRing}`}
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rotate-45 bg-[#C8A252] transition-transform duration-200 group-hover:scale-125 group-hover:bg-[#DFC07A]"
                  />
                  <span>{entry.label}</span>
                  <span className="font-serif text-[11px] text-[#7A6B4F] group-hover:text-[#DFC07A] tabular-nums">
                    {entry.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Quick Public & Fantasy Francophone Filter Footer inside Index */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 border-t border-[#DFD6C3]/80 pt-3.5">
              <span className="font-serif text-[11px] italic tracking-[0.06em] text-[#4A5362]">
                Accès rapides :
              </span>
              {taxonomy.publics.map((pub) => {
                const count = countBy.publicCounts.get(normalizeText(pub)) ?? 0;
                return (
                  <button
                    key={pub}
                    type="button"
                    onClick={() => openCatalogueWith({publics: [pub]})}
                    className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-[#152238]/35 bg-[#FAF7F0] px-3 py-1 font-serif text-xs text-[#152238] hover:border-[#152238] hover:bg-[#152238] hover:text-[#F8F5EE] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span className="font-medium">{pub}</span>
                    <span className="text-[11px] opacity-75 tabular-nums">{count}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => openCatalogueWith({fantasyFrancophoneUniquement: true})}
                title="Romans de fantasy écrits par des auteurs francophones (France, Suisse, Belgique, Canada)"
                className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-[#1B3B2B]/45 bg-[#FAF7F0] px-3 py-1 font-serif text-xs text-[#1B3B2B] hover:border-[#1B3B2B] hover:bg-[#1B3B2B] hover:text-[#F8F5EE] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Feather className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="font-medium">Fantasy francophone</span>
                <span className="text-[11px] opacity-75 tabular-nums">{francophoneCount}</span>
              </button>

              <button
                type="button"
                onClick={() => openCatalogueWith({format: 'oneshot'})}
                title="Romans indépendants se lisant en un seul tome"
                className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-[#4E1D2B]/40 bg-[#FAF7F0] px-3 py-1 font-serif text-xs text-[#4E1D2B] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookMarked className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="font-medium">One-shot</span>
                <span className="text-[11px] opacity-75 tabular-nums">{oneShotCount}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. DERNIERS AJOUTS — LIGHT PARCHMENT */}
      <section className="parchment-paper-surface py-9 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="font-serif text-xs italic tracking-[0.14em] text-[#1B3B2B]">
                Registre chronologique
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#141A24]">
                Derniers <span className="italic font-normal text-[#4E1D2B]">ajouts</span>
              </h2>
            </div>
            <a
              href={hrefFor('nouveautes')}
              onClick={(e) => {
                e.preventDefault();
                navigate('nouveautes');
              }}
              className="inline-flex items-center gap-2 border-b border-[#C8A252] pb-1 font-serif text-sm text-[#152238] hover:text-[#4E1D2B] hover:border-[#4E1D2B] transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              <span>Consulter toutes les nouveautés</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-x-5">
            {latestBooks.map((livre) => (
              <BookCard key={livre.id} livre={livre} showDate compact />
            ))}
          </div>
        </div>
      </section>

      {/* 6. LA BIBLIOTHÈQUE, SA CRÉATRICE & INSTAGRAM */}
      <section className="parchment-warm-surface border-t border-[#DFD6C3] py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Editorial Ivory Manuscript Block */}
            <div className="lg:col-span-8 folio-frame-light bg-[#FCFBF7] p-7 sm:p-11">
              <p className="font-serif text-xs italic tracking-[0.14em] text-[#4E1D2B]">
                À propos du projet
              </p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#141A24]">
                Une bibliothèque pensée comme un{' '}
                <span className="italic font-normal text-[#1B3B2B]">grimoire vivant</span>
              </h2>

              <div className="mt-6 max-w-prose font-serif text-[15px] sm:text-base text-[#232B38]">
                <IlluminatedDropCap
                  variant="burgundy"
                  text="Conçue par Garance pour réunir, classer et partager ses lectures de fantasy, cette bibliothèque permet de naviguer librement entre les genres, les atmosphères et les tropes qui composent chaque roman. Chaque ouvrage y est archivé une seule fois, puis relié à des dizaines de chemins de découverte."
                />
              </div>

              <div className="mt-8 pt-6 border-t border-[#DFD6C3] flex flex-wrap items-center gap-4">
                <a
                  href={hrefFor('a-propos')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('a-propos');
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1B3B2B] px-6 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#244D39] transition-colors whitespace-nowrap"
                >
                  <span>Découvrir l’histoire du projet</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={hrefFor('grimoire')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('grimoire');
                  }}
                  className="inline-flex items-center gap-1.5 border-b border-[#C8A252] pb-0.5 font-serif text-sm text-[#152238] hover:text-[#4E1D2B] transition-colors whitespace-nowrap"
                >
                  <span>Ouvrir le Grimoire des genres</span>
                </a>
              </div>
            </div>

            {/* Midnight Blue & Brass Instagram Companion Card */}
            <div className="lg:col-span-4 folio-frame-dark bg-[#0D1626] p-7 sm:p-8 flex flex-col justify-between text-[#F8F5EE]">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-serif text-xs italic tracking-[0.14em] text-[#DFC07A]">
                    Carnet de lectures
                  </p>
                  <span
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[#C8A252]/55 bg-[#152238] text-[#DFC07A]"
                    aria-hidden="true"
                  >
                    <Instagram className="h-4 w-4" />
                  </span>
                </div>

                <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#F8F5EE]">
                  Suivre sur <span className="italic font-normal text-[#DFC07A]">Instagram</span>
                </h3>
                <p className="mt-3 font-serif text-sm leading-relaxed text-[#EAE3D2]/85">
                  Retrouvez les lectures en cours, les coups de cœur fantasy et les
                  chroniques littéraires au fil des saisons.
                </p>
              </div>

              {/* Instagram-feed inspired 3-square thumbnail mini-grid (fully clickable to Instagram) */}
              <div className="my-6 space-y-4">
                {recentFavoriteMosaic.length > 0 && (
                  <a
                    href={data.aPropos.instagramUrl || 'https://www.instagram.com/gxrxnce_reader/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Voir le feed Instagram ${data.aPropos.instagramHandle || '@gxrxnce_reader'}`}
                    className="group/feed block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A252]"
                  >
                    <div className="mb-2.5 flex items-center justify-between gap-2 font-serif text-[11px] italic tracking-[0.06em] text-[#DFC07A]/90">
                      <span className="inline-flex items-center gap-1.5">
                        <WaxSealHeartIcon className="h-3.5 w-3.5 shrink-0" />
                        <span>Aperçu des lectures</span>
                      </span>
                      <span className="not-italic text-[10.5px] text-[#EAE3D2]/70 group-hover/feed:text-[#DFC07A] transition-colors">
                        Voir le feed →
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      {recentFavoriteMosaic.map((livre) => (
                        <div
                          key={livre.id}
                          className="group/tile relative aspect-square overflow-hidden rounded-[8px] border border-[#C8A252]/60 bg-[#152238] p-[2px] shadow-[0_10px_22px_-12px_rgba(0,0,0,0.75)] transition-transform duration-200 group-hover/feed:-translate-y-0.5"
                        >
                          <div className="relative h-full w-full overflow-hidden rounded-[6px] bg-[#09101D]">
                            {livre.couverture ? (
                              <img
                                src={livre.couverture}
                                alt={`Couverture de ${livre.titre}`}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover object-top transition-transform duration-300 group-hover/tile:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1D3050] to-[#09101D] p-2 text-center">
                                <span className="font-display text-[10px] leading-tight text-[#DFC07A] line-clamp-3">
                                  {livre.titre}
                                </span>
                              </div>
                            )}
                            {/* Subtle Instagram hover overlay */}
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 flex items-center justify-center bg-[#0D1626]/55 opacity-0 transition-opacity duration-200 group-hover/tile:opacity-100 group-hover/feed:opacity-100"
                            >
                              <Instagram className="h-5 w-5 text-[#F8F5EE] drop-shadow" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </a>
                )}

                <div className="flex items-center justify-between gap-2 border-y border-[#C8A252]/25 py-2.5 font-serif text-xs text-[#EAE3D2]/90">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-[#DFC07A]" aria-hidden="true" />
                    <span className="tabular-nums font-medium text-[#F8F5EE]">
                      {catalogStatLabel}
                    </span>
                  </span>
                </div>
              </div>

              <div>
                <a
                  href={data.aPropos.instagramUrl || 'https://www.instagram.com/gxrxnce_reader/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#DFC07A] bg-[#C8A252] px-5 py-2.5 font-serif text-sm font-semibold text-[#0D1626] hover:bg-[#DFC07A] transition-colors whitespace-nowrap"
                >
                  <span>{data.aPropos.instagramHandle || '@gxrxnce_reader'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
