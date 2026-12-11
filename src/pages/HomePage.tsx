import React, {useMemo, useState} from 'react';
import {ArrowRight, Search} from 'lucide-react';
import {BookCard} from '../components/BookCard';
import {
  CrownFolioDivider,
  DragonCrestDivider,
  GrimoireAstrolabeDivider,
} from '../components/ornaments/EngravedDividers';
import {HeroFrontispiece} from '../components/ornaments/HeroFrontispiece';
import {IlluminatedDropCap} from '../components/ornaments/IlluminatedDropCap';
import {
  AmbianceEngraving,
  GenreEngraving,
  TropeEngraving,
  UniversEngraving,
} from '../components/ornaments/TaxonomyEngravings';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {normalizeText} from '../utils/libraryEngine';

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
    const tropeCounts = new Map<string, number>();
    const universCounts = new Map<string, number>();
    const ambianceCounts = new Map<string, number>();

    for (const livre of data.livres) {
      const g = normalizeText(livre.genrePrincipal);
      genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1);
      for (const t of livre.tropes) {
        const k = normalizeText(t);
        tropeCounts.set(k, (tropeCounts.get(k) ?? 0) + 1);
      }
      for (const u of livre.univers) {
        const k = normalizeText(u);
        universCounts.set(k, (universCounts.get(k) ?? 0) + 1);
      }
      for (const a of livre.ambiances) {
        const k = normalizeText(a);
        ambianceCounts.set(k, (ambianceCounts.get(k) ?? 0) + 1);
      }
    }

    return {genreCounts, tropeCounts, universCounts, ambianceCounts};
  }, [data.livres]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    openCatalogueWith({recherche: searchTerm.trim()});
  };

  return (
    <div>
      {/* 1. IMMERSIVE FRONTISPIECE HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#061E15] via-[#0A2D20] to-[#123D2A] pb-12 pt-4">
        <HeroFrontispiece>
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-serif text-xs sm:text-sm tracking-[0.22em] text-[#D9B96C]">
              Catalogue littéraire personnel
            </p>

            <h1 className="mt-4 font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.12] tracking-wide text-[#F7F1E3]">
              La Bibliothèque de Garance
            </h1>

            <p className="mx-auto mt-6 max-w-2xl font-serif text-base sm:text-lg leading-relaxed text-[#E9DFC9]/90">
              Poussez les portes d’une bibliothèque de fantasy, de romantasy et de
              contes sombres. Explorez les rayonnages par genres, tropes, univers et
              ambiances pour trouver votre prochaine lecture envoûtante.
            </p>

            {/* Working integrated search bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto mt-8 max-w-xl"
              role="search"
              aria-label="Rechercher dans la bibliothèque"
            >
              <div className="flex flex-col sm:flex-row items-stretch border border-[#C29A45]/55 bg-[#061E15]/90 p-1.5 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.65)]">
                <label htmlFor="home-search" className="sr-only">
                  Rechercher un titre, un auteur, un éditeur ou un tag
                </label>
                <div className="relative flex-1 flex items-center">
                  <Search
                    className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#C29A45]"
                    aria-hidden="true"
                  />
                  <input
                    id="home-search"
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Titre, auteur, maison d’édition ou tag…"
                    className="h-11 w-full bg-transparent pl-10 pr-3 font-serif text-sm text-[#F7F1E3] placeholder:text-[#E9DFC9]/50 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-1.5 sm:mt-0 inline-flex h-11 items-center justify-center bg-[#176B48] px-5 font-serif text-sm font-medium text-[#F7F1E3] hover:bg-[#39764D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
                className="inline-flex min-h-[46px] items-center gap-2.5 border border-[#D9B96C] bg-[#C29A45] px-7 py-3 font-display text-sm font-semibold tracking-wider text-[#061E15] hover:bg-[#D9B96C] transition-colors whitespace-nowrap"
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
                className="border-b border-[#C29A45]/50 pb-1 font-serif text-sm text-[#E9DFC9] hover:border-[#D9B96C] hover:text-[#D9B96C] transition-colors whitespace-nowrap"
              >
                Voir les dernières additions ({data.livres.length})
              </a>
            </div>
          </div>
        </HeroFrontispiece>
      </section>

      {/* 2. SÉLECTION DE LA BIBLIOTHÈQUE */}
      <section className="forest-velvet-surface border-t border-[#C29A45]/25 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <DragonCrestDivider className="mb-8" />

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-serif text-xs tracking-[0.2em] text-[#D9B96C]">
                Ouvrages mis en lumière
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#F7F1E3]">
                Sélection de la bibliothèque
              </h2>
            </div>
            <a
              href={hrefFor('catalogue')}
              onClick={(e) => {
                e.preventDefault();
                navigate('catalogue');
              }}
              className="inline-flex items-center gap-2 border-b border-[#C29A45]/55 pb-1 font-serif text-sm text-[#D9B96C] hover:text-[#F7F1E3] hover:border-[#F7F1E3] transition-colors self-start sm:self-auto whitespace-nowrap"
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

      {/* 3. PORTAILS D'EXPLORATION : GENRES, TROPES, UNIVERS, AMBIANCES */}
      <section className="forest-chamber-surface border-t border-[#C29A45]/25 py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CrownFolioDivider className="mb-8" />

          <div className="mx-auto max-w-2xl text-center">
            <p className="font-serif text-xs tracking-[0.2em] text-[#D9B96C]">
              Index des rayonnages
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#F7F1E3]">
              Entrer par genres, tropes, univers et ambiances
            </h2>
            <p className="mt-3 font-serif text-sm sm:text-base text-[#E9DFC9]/80">
              Chaque catégorie est générée automatiquement à partir du catalogue.
              Choisissez une entrée pour ouvrir les ouvrages correspondants.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Genres */}
            <div className="folio-frame bg-[#08291D]/90 p-6 flex flex-col">
              <div className="flex items-center gap-3.5 border-b border-[#C29A45]/25 pb-4">
                <GenreEngraving className="h-12 w-12 shrink-0" />
                <div>
                  <h3 className="font-display text-lg font-medium text-[#F7F1E3]">
                    Genres
                  </h3>
                  <p className="font-serif text-xs text-[#D9B96C]/80 tabular-nums">
                    {taxonomy.genres.length} répertoriés
                  </p>
                </div>
              </div>
              <ul className="mt-4 space-y-2 flex-1">
                {taxonomy.genres.slice(0, 7).map((genre) => {
                  const count = countBy.genreCounts.get(normalizeText(genre)) ?? 0;
                  return (
                    <li key={genre}>
                      <button
                        type="button"
                        onClick={() => openCatalogueWith({genre})}
                        className="group flex w-full items-baseline justify-between gap-2 py-1 text-left font-serif text-sm text-[#E9DFC9]/90 hover:text-[#D9B96C] transition-colors cursor-pointer"
                      >
                        <span className="truncate group-hover:underline underline-offset-4">
                          {genre}
                        </span>
                        <span className="text-xs text-[#C29A45]/80 tabular-nums shrink-0">
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Tropes */}
            <div className="folio-frame bg-[#08291D]/90 p-6 flex flex-col">
              <div className="flex items-center gap-3.5 border-b border-[#C29A45]/25 pb-4">
                <TropeEngraving className="h-12 w-12 shrink-0" />
                <div>
                  <h3 className="font-display text-lg font-medium text-[#F7F1E3]">
                    Tropes
                  </h3>
                  <p className="font-serif text-xs text-[#D9B96C]/80 tabular-nums">
                    {taxonomy.tropes.length} répertoriés
                  </p>
                </div>
              </div>
              <ul className="mt-4 space-y-2 flex-1">
                {taxonomy.tropes.slice(0, 7).map((trope) => {
                  const count = countBy.tropeCounts.get(normalizeText(trope)) ?? 0;
                  return (
                    <li key={trope}>
                      <button
                        type="button"
                        onClick={() => openCatalogueWith({tropes: [trope]})}
                        className="group flex w-full items-baseline justify-between gap-2 py-1 text-left font-serif text-sm text-[#E9DFC9]/90 hover:text-[#D9B96C] transition-colors cursor-pointer"
                      >
                        <span className="truncate group-hover:underline underline-offset-4">
                          {trope}
                        </span>
                        <span className="text-xs text-[#C29A45]/80 tabular-nums shrink-0">
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Univers */}
            <div className="folio-frame bg-[#08291D]/90 p-6 flex flex-col">
              <div className="flex items-center gap-3.5 border-b border-[#C29A45]/25 pb-4">
                <UniversEngraving className="h-12 w-12 shrink-0" />
                <div>
                  <h3 className="font-display text-lg font-medium text-[#F7F1E3]">
                    Univers
                  </h3>
                  <p className="font-serif text-xs text-[#D9B96C]/80 tabular-nums">
                    {taxonomy.univers.length} répertoriés
                  </p>
                </div>
              </div>
              <ul className="mt-4 space-y-2 flex-1">
                {taxonomy.univers.slice(0, 7).map((univers) => {
                  const count = countBy.universCounts.get(normalizeText(univers)) ?? 0;
                  return (
                    <li key={univers}>
                      <button
                        type="button"
                        onClick={() => openCatalogueWith({univers: [univers]})}
                        className="group flex w-full items-baseline justify-between gap-2 py-1 text-left font-serif text-sm text-[#E9DFC9]/90 hover:text-[#D9B96C] transition-colors cursor-pointer"
                      >
                        <span className="truncate group-hover:underline underline-offset-4">
                          {univers}
                        </span>
                        <span className="text-xs text-[#C29A45]/80 tabular-nums shrink-0">
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Ambiances */}
            <div className="folio-frame bg-[#08291D]/90 p-6 flex flex-col">
              <div className="flex items-center gap-3.5 border-b border-[#C29A45]/25 pb-4">
                <AmbianceEngraving className="h-12 w-12 shrink-0" />
                <div>
                  <h3 className="font-display text-lg font-medium text-[#F7F1E3]">
                    Ambiances
                  </h3>
                  <p className="font-serif text-xs text-[#D9B96C]/80 tabular-nums">
                    {taxonomy.ambiances.length} répertoriées
                  </p>
                </div>
              </div>
              <ul className="mt-4 space-y-2 flex-1">
                {taxonomy.ambiances.slice(0, 7).map((ambiance) => {
                  const count = countBy.ambianceCounts.get(normalizeText(ambiance)) ?? 0;
                  return (
                    <li key={ambiance}>
                      <button
                        type="button"
                        onClick={() => openCatalogueWith({ambiances: [ambiance]})}
                        className="group flex w-full items-baseline justify-between gap-2 py-1 text-left font-serif text-sm text-[#E9DFC9]/90 hover:text-[#D9B96C] transition-colors cursor-pointer"
                      >
                        <span className="truncate group-hover:underline underline-offset-4">
                          {ambiance}
                        </span>
                        <span className="text-xs text-[#C29A45]/80 tabular-nums shrink-0">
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

      {/* 4. DERNIÈRES ADDITIONS */}
      <section className="forest-velvet-surface border-t border-[#C29A45]/25 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GrimoireAstrolabeDivider className="mb-8" />

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-serif text-xs tracking-[0.2em] text-[#D9B96C]">
                Registre chronologique
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#F7F1E3]">
                Dernières additions
              </h2>
            </div>
            <a
              href={hrefFor('nouveautes')}
              onClick={(e) => {
                e.preventDefault();
                navigate('nouveautes');
              }}
              className="inline-flex items-center gap-2 border-b border-[#C29A45]/55 pb-1 font-serif text-sm text-[#D9B96C] hover:text-[#F7F1E3] hover:border-[#F7F1E3] transition-colors self-start sm:self-auto whitespace-nowrap"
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

      {/* 5. LA BIBLIOTHÈQUE, SA CRÉATRICE & INSTAGRAM (Open Illuminated Manuscript Folio) */}
      <section className="bg-[#08291D] border-t border-[#C29A45]/25 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Open Manuscript Page (Vellum contrast inset framed in forest green & gold) */}
            <div className="lg:col-span-8 vellum-folio-surface border-2 border-[#C29A45]/75 p-7 sm:p-11 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]">
              <p className="font-serif text-xs tracking-[0.2em] text-[#176B48]">
                À propos du projet
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#08291D]">
                Une bibliothèque pensée comme un grimoire vivant
              </h2>

              <div className="mt-6 max-w-prose font-serif text-[15px] sm:text-base text-[#123D2A]">
                <IlluminatedDropCap
                  variant="vellum"
                  text="Conçue par Garance pour réunir, classer et partager ses lectures de fantasy, cette bibliothèque permet de naviguer librement entre les univers, les atmosphères et les tropes qui composent chaque roman. Chaque ouvrage y est archivé une seule fois, puis relié à des dizaines de chemins de découverte."
                />
              </div>

              <div className="mt-8 pt-6 border-t border-[#123D2A]/20 flex flex-wrap items-center gap-6">
                <a
                  href={hrefFor('a-propos')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('a-propos');
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#123D2A] px-6 py-2.5 font-display text-xs font-semibold tracking-wider text-[#F7F1E3] hover:bg-[#176B48] transition-colors whitespace-nowrap"
                >
                  <span>Découvrir l’histoire du projet</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <span className="font-serif text-xs italic text-[#123D2A]/75">
                  Textes et portrait personnalisables depuis l’Administration
                </span>
              </div>
            </div>

            {/* Instagram Engraved Companion Card */}
            <div className="lg:col-span-4 folio-frame bg-[#123D2A] p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <p className="font-serif text-xs tracking-[0.2em] text-[#D9B96C]">
                  Carnet de lectures
                </p>
                <h3 className="mt-2 font-display text-xl sm:text-2xl font-semibold text-[#F7F1E3]">
                  Suivre sur Instagram
                </h3>
                <p className="mt-4 font-serif text-sm leading-relaxed text-[#E9DFC9]/85">
                  Retrouvez les lectures en cours, les coups de cœur fantasy et les
                  chroniques littéraires au fil des saisons.
                </p>
              </div>

              {/* Engraved Decorative Monogram Frame */}
              <div className="my-7 flex items-center justify-center">
                <svg
                  viewBox="0 0 180 86"
                  fill="none"
                  className="w-44 h-auto"
                  aria-hidden="true"
                >
                  <path d="M12 43H54M126 43H168" stroke="#C29A45" strokeOpacity="0.55" strokeWidth="0.9" />
                  <rect
                    x="60"
                    y="13"
                    width="60"
                    height="60"
                    rx="14"
                    stroke="#D9B96C"
                    strokeWidth="1.25"
                    fill="#08291D"
                    fillOpacity="0.65"
                  />
                  <rect
                    x="65"
                    y="18"
                    width="50"
                    height="50"
                    rx="10"
                    stroke="#C29A45"
                    strokeOpacity="0.45"
                    strokeWidth="0.75"
                  />
                  <circle cx="90" cy="43" r="13" stroke="#D9B96C" strokeWidth="1.25" />
                  <circle cx="105" cy="28" r="2.2" fill="#D9B96C" />
                </svg>
              </div>

              <div>
                <a
                  href={data.aPropos.instagramUrl || 'https://www.instagram.com/gxrxnce_reader/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#D9B96C] bg-[#08291D] px-5 py-2.5 font-display text-sm font-medium tracking-wider text-[#D9B96C] hover:bg-[#C29A45] hover:text-[#061E15] transition-colors whitespace-nowrap"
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
