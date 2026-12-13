import React, {useMemo, useState} from 'react';
import {ArrowRight, Search} from 'lucide-react';
import {BookCard} from '../components/BookCard';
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
import {
  AmbianceEngraving,
  CreatureEngraving,
  GenreEngraving,
  GeographieEngraving,
  TropeEngraving,
} from '../components/ornaments/TaxonomyEngravings';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {getBookGenres, getBookPublics, normalizeText} from '../utils/libraryEngine';

export function HomePage() {
  const {data, taxonomy} = useLibrary();
  const {navigate, openCatalogueWith, hrefFor} = useRouter();
  const [searchTerm, setSearchTerm] = useState('');

  const featuredBooks = useMemo(() => {
    const selected = data.livres.filter((l) => l.selection);
    return (selected.length > 0 ? selected : data.livres).slice(0, 4);
  }, [data.livres]);

  const latestBooks = useMemo(() => {
    return [...data.livres]
      .sort((a, b) => (b.dateAjout || '').localeCompare(a.dateAjout || ''))
      .slice(0, 4);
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

  return (
    <div>
      {/* 1. EDITORIAL MIDNIGHT BLUE, BOTANICAL GOLD & FAIRY TWINKLE HERO */}
      <section className="midnight-header-surface relative overflow-hidden border-b border-[#C8A252]/40">
        <HeroFrontispiece>
          <div className="mx-auto max-w-3xl text-center">
            <HeroEditorialCrest />

            <p className="font-serif text-xs sm:text-sm italic tracking-[0.2em] text-[#DFC07A]/95">
              Catalogue littéraire personnel
            </p>

            <h1 className="mt-3.5 font-display text-4xl sm:text-5xl lg:text-[4.15rem] font-medium leading-[1.08] tracking-[0.015em] text-[#F8F5EE]">
              La Bibliothèque{' '}
              <span className="block sm:inline italic font-normal text-[#DFC07A] tracking-[0.01em]">
                de Garance
              </span>
            </h1>

            <HeroEditorialFlourishBottom />

            <p className="mx-auto mt-6 max-w-2xl font-serif text-base sm:text-lg leading-relaxed text-[#EAE3D2]/90">
              Explorez les rayonnages par genres, tropes, ambiances et géographie pour
              trouver votre prochaine lecture envoûtante.
            </p>

            {/* Working integrated search bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto mt-8 max-w-xl"
              role="search"
              aria-label="Rechercher dans la bibliothèque"
            >
              <div className="flex flex-col sm:flex-row items-stretch border border-[#C8A252]/55 bg-[#09101D]/90 p-1.5 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.65)]">
                <label htmlFor="home-search" className="sr-only">
                  Rechercher un titre, un auteur, un éditeur ou un tag
                </label>
                <div className="relative flex-1 flex items-center">
                  <Search
                    className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#C8A252]"
                    aria-hidden="true"
                  />
                  <input
                    id="home-search"
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Titre, auteur, maison d’édition ou tag…"
                    className="h-11 w-full bg-transparent pl-10 pr-3 font-serif text-sm text-[#F8F5EE] placeholder:text-[#EAE3D2]/55 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-1.5 sm:mt-0 inline-flex h-11 items-center justify-center bg-[#1B3B2B] border border-[#C8A252]/40 px-5 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#244D39] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Rechercher
                </button>
              </div>
            </form>

            {/* Single Dominant Primary CTA */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-5">
              <a
                href={hrefFor('catalogue')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('catalogue');
                }}
                className="inline-flex min-h-[46px] items-center gap-2.5 border border-[#DFC07A] bg-[#C8A252] px-7 py-3 font-serif text-sm font-semibold tracking-wide text-[#0D1626] hover:bg-[#DFC07A] transition-colors whitespace-nowrap"
              >
                <span>Explorer le catalogue</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={hrefFor('nouveautes')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('nouveautes');
                }}
                className="border-b border-[#C8A252]/55 pb-1 font-serif text-sm text-[#EAE3D2] hover:border-[#DFC07A] hover:text-[#DFC07A] transition-colors whitespace-nowrap"
              >
                Voir les derniers ajouts ({data.livres.length})
              </a>
            </div>
          </div>
        </HeroFrontispiece>
      </section>

      {/* 2. SÉLECTION DE LA BIBLIOTHÈQUE — LIGHT PARCHMENT CANVAS */}
      <section className="parchment-paper-surface py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <DragonCrestDivider tone="ink" className="mb-8" />

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-serif text-xs italic tracking-[0.14em] text-[#4E1D2B]">
                Ouvrages mis en lumière
              </p>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#141A24]">
                Sélection <span className="italic font-normal text-[#1B3B2B]">de la bibliothèque</span>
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

          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-8 lg:grid-cols-4">
            {featuredBooks.map((livre) => (
              <BookCard key={livre.id} livre={livre} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. PORTAILS D'EXPLORATION — 5 COLUMNS (GENRES, TROPES, AMBIANCES, GÉOGRAPHIE, CRÉATURES) */}
      <section className="parchment-warm-surface border-y border-[#DFD6C3] py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CrownFolioDivider tone="burgundy" className="mb-8" />

          <div className="mx-auto max-w-2xl text-center">
            <p className="font-serif text-xs italic tracking-[0.14em] text-[#1B3B2B]">
              Index des rayonnages
            </p>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#141A24]">
              Entrer par <span className="italic font-normal text-[#4E1D2B]">genres, tropes</span>, ambiances, géographie et créatures
            </h2>
            <p className="mt-3 font-serif text-sm sm:text-base text-[#4A5362]">
              Choisissez une entrée pour ouvrir immédiatement les ouvrages correspondants
              et combiner vos filtres dans le catalogue.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <span className="font-serif text-xs italic tracking-[0.1em] text-[#4A5362]">
              Filtrer par public :
            </span>
            {taxonomy.publics.map((pub) => {
              const count = countBy.publicCounts.get(normalizeText(pub)) ?? 0;
              return (
                <button
                  key={pub}
                  type="button"
                  onClick={() => openCatalogueWith({publics: [pub]})}
                  className="inline-flex min-h-[38px] items-center gap-2 border border-[#C8A252]/65 bg-[#FAF7F0] px-4 py-1.5 font-serif text-sm text-[#141A24] hover:border-[#152238] hover:bg-[#152238] hover:text-[#F8F5EE] transition-colors cursor-pointer"
                >
                  <span className="font-medium">{pub}</span>
                  <span className="text-xs text-[#7A6B4F] tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {/* Genres */}
            <div className="folio-frame-light bg-[#FAF7F0] p-5 flex flex-col">
              <div className="flex items-center gap-3 border-b border-[#DFD6C3] pb-4">
                <GenreEngraving className="h-11 w-11 shrink-0" />
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#141A24]">
                    Genres
                  </h3>
                  <p className="font-serif text-xs text-[#4E1D2B] tabular-nums">
                    {taxonomy.genres.length} répertoriés
                  </p>
                </div>
              </div>
              <ul className="mt-4 space-y-1.5 flex-1">
                {taxonomy.genres.map((genre) => {
                  const count = countBy.genreCounts.get(normalizeText(genre)) ?? 0;
                  return (
                    <li key={genre}>
                      <button
                        type="button"
                        onClick={() => openCatalogueWith({genres: [genre]})}
                        className="group flex w-full items-baseline justify-between gap-2 py-0.5 text-left font-serif text-sm text-[#141A24]/90 hover:text-[#4E1D2B] transition-colors cursor-pointer"
                      >
                        <span className="truncate group-hover:underline underline-offset-4">
                          {genre}
                        </span>
                        <span className="text-xs text-[#7A6B4F] tabular-nums shrink-0">
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Tropes */}
            <div className="folio-frame-light bg-[#FAF7F0] p-5 flex flex-col">
              <div className="flex items-center gap-3 border-b border-[#DFD6C3] pb-4">
                <TropeEngraving className="h-11 w-11 shrink-0" />
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#141A24]">
                    Tropes
                  </h3>
                  <p className="font-serif text-xs text-[#152238] tabular-nums">
                    {taxonomy.tropes.length} répertoriés
                  </p>
                </div>
              </div>
              <ul className="mt-4 space-y-1.5 flex-1">
                {taxonomy.tropes.map((trope) => {
                  const count = countBy.tropeCounts.get(normalizeText(trope)) ?? 0;
                  return (
                    <li key={trope}>
                      <button
                        type="button"
                        onClick={() => openCatalogueWith({tropes: [trope]})}
                        className="group flex w-full items-baseline justify-between gap-2 py-0.5 text-left font-serif text-sm text-[#141A24]/90 hover:text-[#1B3B2B] transition-colors cursor-pointer"
                      >
                        <span className="truncate group-hover:underline underline-offset-4">
                          {trope}
                        </span>
                        <span className="text-xs text-[#7A6B4F] tabular-nums shrink-0">
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Ambiances */}
            <div className="folio-frame-light bg-[#FAF7F0] p-5 flex flex-col">
              <div className="flex items-center gap-3 border-b border-[#DFD6C3] pb-4">
                <AmbianceEngraving className="h-11 w-11 shrink-0" />
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#141A24]">
                    Ambiances
                  </h3>
                  <p className="font-serif text-xs text-[#1B3B2B] tabular-nums">
                    {taxonomy.ambiances.length} répertoriées
                  </p>
                </div>
              </div>
              <ul className="mt-4 space-y-1.5 flex-1">
                {taxonomy.ambiances.map((ambiance) => {
                  const count = countBy.ambianceCounts.get(normalizeText(ambiance)) ?? 0;
                  return (
                    <li key={ambiance}>
                      <button
                        type="button"
                        onClick={() => openCatalogueWith({ambiances: [ambiance]})}
                        className="group flex w-full items-baseline justify-between gap-2 py-0.5 text-left font-serif text-sm text-[#141A24]/90 hover:text-[#4E1D2B] transition-colors cursor-pointer"
                      >
                        <span className="truncate group-hover:underline underline-offset-4">
                          {ambiance}
                        </span>
                        <span className="text-xs text-[#7A6B4F] tabular-nums shrink-0">
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Géographie */}
            <div className="folio-frame-light bg-[#FAF7F0] p-5 flex flex-col">
              <div className="flex items-center gap-3 border-b border-[#DFD6C3] pb-4">
                <GeographieEngraving className="h-11 w-11 shrink-0" />
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#141A24]">
                    Géographie
                  </h3>
                  <p className="font-serif text-xs text-[#244435] tabular-nums">
                    {taxonomy.geographie.length} répertoriées
                  </p>
                </div>
              </div>
              <ul className="mt-4 space-y-1.5 flex-1">
                {taxonomy.geographie.map((geo) => {
                  const count = countBy.geographieCounts.get(normalizeText(geo)) ?? 0;
                  return (
                    <li key={geo}>
                      <button
                        type="button"
                        onClick={() => openCatalogueWith({geographie: [geo]})}
                        className="group flex w-full items-baseline justify-between gap-2 py-0.5 text-left font-serif text-sm text-[#141A24]/90 hover:text-[#1B3B2B] transition-colors cursor-pointer"
                      >
                        <span className="truncate group-hover:underline underline-offset-4">
                          {geo}
                        </span>
                        <span className="text-xs text-[#7A6B4F] tabular-nums shrink-0">
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Créatures */}
            <div className="folio-frame-light bg-[#FAF7F0] p-5 flex flex-col">
              <div className="flex items-center gap-3 border-b border-[#DFD6C3] pb-4">
                <CreatureEngraving className="h-11 w-11 shrink-0" />
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#141A24]">
                    Créatures
                  </h3>
                  <p className="font-serif text-xs text-[#4E1D2B] tabular-nums">
                    {taxonomy.creatures.length} répertoriées
                  </p>
                </div>
              </div>
              <ul className="mt-4 space-y-1.5 flex-1">
                {taxonomy.creatures.map((creature) => {
                  const count = countBy.creatureCounts.get(normalizeText(creature)) ?? 0;
                  return (
                    <li key={creature}>
                      <button
                        type="button"
                        onClick={() => openCatalogueWith({creatures: [creature]})}
                        className="group flex w-full items-baseline justify-between gap-2 py-0.5 text-left font-serif text-sm text-[#141A24]/90 hover:text-[#1B3B2B] transition-colors cursor-pointer"
                      >
                        <span className="truncate group-hover:underline underline-offset-4">
                          {creature}
                        </span>
                        <span className="text-xs text-[#7A6B4F] tabular-nums shrink-0">
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. DERNIERS AJOUTS — LIGHT PARCHMENT (sans icône de livre au-dessus) */}
      <section className="parchment-paper-surface py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-serif text-xs italic tracking-[0.14em] text-[#1B3B2B]">
                Registre chronologique
              </p>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#141A24]">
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

          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-8 lg:grid-cols-4">
            {latestBooks.map((livre) => (
              <BookCard key={livre.id} livre={livre} showDate />
            ))}
          </div>
        </div>
      </section>

      {/* 5. LA BIBLIOTHÈQUE, SA CRÉATRICE & INSTAGRAM */}
      <section className="parchment-warm-surface border-t border-[#DFD6C3] py-16 sm:py-24">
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

              <div className="mt-8 pt-6 border-t border-[#DFD6C3]">
                <a
                  href={hrefFor('a-propos')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('a-propos');
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#1B3B2B] px-6 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#244D39] transition-colors whitespace-nowrap"
                >
                  <span>Découvrir l’histoire du projet</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Midnight Blue & Brass Instagram Companion Card */}
            <div className="lg:col-span-4 folio-frame-dark bg-[#0D1626] p-7 sm:p-9 flex flex-col justify-between text-[#F8F5EE]">
              <div>
                <p className="font-serif text-xs italic tracking-[0.14em] text-[#DFC07A]">
                  Carnet de lectures
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#F8F5EE]">
                  Suivre sur <span className="italic font-normal text-[#DFC07A]">Instagram</span>
                </h3>
                <p className="mt-4 font-serif text-sm leading-relaxed text-[#EAE3D2]/85">
                  Retrouvez les lectures en cours, les coups de cœur fantasy et les
                  chroniques littéraires au fil des saisons.
                </p>
              </div>

              <div className="my-7 flex items-center justify-center">
                <svg
                  viewBox="0 0 180 86"
                  fill="none"
                  className="w-44 h-auto"
                  aria-hidden="true"
                >
                  <path d="M12 43H54M126 43H168" stroke="#C8A252" strokeOpacity="0.6" strokeWidth="0.9" />
                  <rect
                    x="60"
                    y="13"
                    width="60"
                    height="60"
                    rx="14"
                    stroke="#DFC07A"
                    strokeWidth="1.25"
                    fill="#152238"
                    fillOpacity="0.8"
                  />
                  <rect
                    x="65"
                    y="18"
                    width="50"
                    height="50"
                    rx="10"
                    stroke="#C8A252"
                    strokeOpacity="0.45"
                    strokeWidth="0.75"
                  />
                  <circle cx="90" cy="43" r="13" stroke="#DFC07A" strokeWidth="1.25" />
                  <circle cx="105" cy="28" r="2.2" fill="#DFC07A" />
                </svg>
              </div>

              <div>
                <a
                  href={data.aPropos.instagramUrl || 'https://www.instagram.com/gxrxnce_reader/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#DFC07A] bg-[#C8A252] px-5 py-2.5 font-serif text-sm font-semibold text-[#0D1626] hover:bg-[#DFC07A] transition-colors whitespace-nowrap"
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
