import React, {useMemo, useState} from 'react';
import {ArrowRight, BookOpen, Layers, Search, X} from 'lucide-react';
import {
  CrownFolioDivider,
  GrimoireAstrolabeDivider,
} from '../components/ornaments/EngravedDividers';
import {MidnightArchTransition} from '../components/ornaments/MidnightArchTransition';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {useSEO} from '../hooks/useSEO';
import {
  countBooksForPublisher,
  getPublisherMatchTerms,
  PUBLISHER_CATEGORIES,
} from '../data/defaultPublishers';
import {MaisonEdition, MaisonEditionCategorie} from '../types/library';
import {normalizeText} from '../utils/libraryEngine';

type PublisherFilterId = 'tous' | MaisonEditionCategorie;

const CATEGORY_ACCENTS: Record<
  MaisonEditionCategorie,
  {label: string; textClass: string; badgeBorder: string; accentBar: string}
> = {
  specialise: {
    label: 'Imaginaire & Spécialisée',
    textClass: 'text-[#1B4332]',
    badgeBorder: 'border-[#1B4332]/30 bg-[#1B4332]/8 text-[#1B4332]',
    accentBar: 'from-[#1B4332]/40 via-[#C8A252]/75 to-transparent',
  },
  romantasy: {
    label: 'Romantasy & New Adult',
    textClass: 'text-[#735217]',
    badgeBorder: 'border-[#735217]/30 bg-[#C8A252]/12 text-[#735217]',
    accentBar: 'from-[#735217]/40 via-[#C8A252]/75 to-transparent',
  },
  jeunesse: {
    label: 'Jeunesse & Young Adult',
    textClass: 'text-[#1E4A36]',
    badgeBorder: 'border-[#1E4A36]/30 bg-[#1E4A36]/8 text-[#1E4A36]',
    accentBar: 'from-[#1E4A36]/40 via-[#C8A252]/75 to-transparent',
  },
  generaliste: {
    label: 'Grande maison & Poche',
    textClass: 'text-[#735217]',
    badgeBorder: 'border-[#735217]/35 bg-[#C8A252]/12 text-[#6B4D15]',
    accentBar: 'from-[#735217]/45 via-[#C8A252]/80 to-transparent',
  },
};

function PublisherColophonEmblem({
  name,
  categorie,
}: {
  name: string;
  categorie: MaisonEditionCategorie;
}) {
  const cleaned = name
    .replace(/^(?:éditions?|editions?|collection|l['’]|la|le|les)\s+/i, '')
    .trim();
  const initial = (cleaned[0] || name[0] || 'M').toUpperCase();

  const fillTone =
    categorie === 'romantasy'
      ? '#4E1D2B'
      : categorie === 'specialise'
        ? '#1B3B2B'
        : categorie === 'jeunesse'
          ? '#152238'
          : '#2B2318';

  return (
    <div
      className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#C8A252]/70 shadow-[0_6px_16px_-10px_rgba(13,22,38,0.45)]"
      style={{backgroundColor: fillTone}}
      aria-hidden="true"
    >
      <span className="pointer-events-none absolute inset-1 rounded-full border border-[#DFC07A]/45" />
      <span className="font-display text-lg font-semibold italic text-[#F5E1A8]">
        {initial}
      </span>
    </div>
  );
}

export function PublishersPage() {
  const {data, maisonsEdition} = useLibrary();
  const {openCatalogueWith, navigate, hrefFor} = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<PublisherFilterId>('tous');
  const [searchQuery, setSearchQuery] = useState('');

  useSEO({
    title:
      "Maisons d'édition de l'imaginaire & labels Fantasy en France | Pick My Next Read",
    description:
      "Explorez les maisons d'édition de l'imaginaire, labels Fantasy, Romantasy et Young Adult en France : Bragelonne, De Saxus, Lumen, Rageot, Gulf Stream, Bookmark et plus.",
    path: 'editeurs',
  });

  const publisherStats = useMemo(() => {
    const counts = new Map<string, number>();
    let totalLabels = 0;

    for (const publisher of maisonsEdition) {
      counts.set(publisher.id, countBooksForPublisher(data.livres, publisher));
      totalLabels += publisher.labels.length;
    }

    return {counts, totalLabels};
  }, [data.livres, maisonsEdition]);

  // Filter and sort so houses with multiple labels/collections appear first,
  // followed by compact independent houses to eliminate visual gaps.
  const filteredPublishers = useMemo(() => {
    const query = normalizeText(searchQuery);
    const matching = maisonsEdition.filter((publisher) => {
      if (selectedCategory !== 'tous' && publisher.categorie !== selectedCategory) {
        return false;
      }
      if (!query) return true;
      const haystack = normalizeText(
        [
          publisher.nom,
          publisher.description,
          ...publisher.labels.flatMap((l) => [l.nom, l.description]),
          ...(publisher.editeursAssocies ?? []),
        ].join(' '),
      );
      return haystack.includes(query);
    });

    const withLabels = matching.filter((p) => p.labels.length > 0);
    const withoutLabels = matching.filter((p) => p.labels.length === 0);
    return [...withLabels, ...withoutLabels];
  }, [maisonsEdition, selectedCategory, searchQuery]);

  const scrollToPublisher = (id: string) => {
    const el = document.getElementById(`editeur-${id}`);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const handleExplorePublisher = (publisher: MaisonEdition) => {
    openCatalogueWith({
      editeurs: getPublisherMatchTerms(publisher),
      editeurNom: publisher.nom,
    });
  };

  return (
    <div className="min-h-screen parchment-paper-surface text-[#141A24]">
      {/* 1. MIDNIGHT BLUE EDITORIAL HEADER WITH GOLDEN ARCH */}
      <section className="midnight-header-surface relative overflow-hidden pt-12 sm:pt-16 text-[#F8F5EE]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-10 sm:pb-14">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-serif text-xs italic tracking-[0.18em] text-[#DFC07A]">
              Annuaire éditorial de l’imaginaire
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EE]">
              Maisons d’édition{' '}
              <span className="italic font-normal text-[#DFC07A]">
                de l’imaginaire
              </span>
            </h1>
            <p className="mt-4 font-serif text-sm sm:text-base leading-relaxed text-[#EAE3D2]/88">
              Des maisons historiques de la fantasy aux jeunes labels de romantasy et
              aux éditeurs indépendants francophones : découvrez leur ligne éditoriale,
              leurs collections phares et accédez directement à leurs ouvrages présents
              dans la bibliothèque.
            </p>
          </div>

          <GrimoireAstrolabeDivider tone="gold" className="mt-7" />

          {/* Editorial Metrics & Live Search Bar */}
          <div className="mt-7 mx-auto max-w-2xl space-y-5">
            <div className="relative">
              <label htmlFor="publishers-search" className="sr-only">
                Rechercher une maison d’édition ou un label
              </label>
              <Search
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C8A252]"
                aria-hidden="true"
              />
              <input
                id="publishers-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher une maison d’édition ou un label (ex. Sabran, Calix, Milady, Stardust)…"
                className="h-12 w-full rounded-full border border-[#C8A252]/55 bg-[#09101D]/90 pl-11 pr-10 font-serif text-sm text-[#F8F5EE] placeholder:text-[#EAE3D2]/55 focus:border-[#DFC07A] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Effacer la recherche"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#EAE3D2]/70 hover:text-[#F8F5EE] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-serif text-xs text-[#EAE3D2]/80 tabular-nums">
              <span>
                <strong className="font-semibold text-[#DFC07A]">
                  {maisonsEdition.length}
                </strong>{' '}
                maisons d’édition présentées
              </span>
              <span aria-hidden="true" className="text-[#C8A252]/60">
                ·
              </span>
              <span>
                <strong className="font-semibold text-[#DFC07A]">
                  {publisherStats.totalLabels}
                </strong>{' '}
                labels et collections associés
              </span>
              <span aria-hidden="true" className="text-[#C8A252]/60">
                ·
              </span>
              <span>
                <strong className="font-semibold text-[#DFC07A]">
                  {data.livres.length}
                </strong>{' '}
                romans indexés au catalogue
              </span>
            </div>
          </div>

          {/* Editorial Category Filter Ribbon */}
          <div
            role="tablist"
            aria-label="Filtrer par famille d’éditeurs"
            className="mt-7 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5"
          >
            {PUBLISHER_CATEGORIES.map((category) => {
              const active = selectedCategory === category.id;
              const count =
                category.id === 'tous'
                  ? maisonsEdition.length
                  : maisonsEdition.filter((m) => m.categorie === category.id).length;

              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-1.5 font-serif text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[#DFC07A] bg-[#C8A252] text-[#0D1626] font-semibold shadow-[0_8px_20px_-8px_rgba(200,162,82,0.55)]'
                      : 'border-[#C8A252]/45 bg-[#152238]/85 text-[#EAE3D2] hover:border-[#DFC07A] hover:text-[#F8F5EE]'
                  }`}
                >
                  <span>{category.label}</span>
                  <span
                    className={`text-[11px] tabular-nums ${
                      active ? 'text-[#0D1626]/80' : 'text-[#DFC07A]'
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <MidnightArchTransition bottomFill="#F8F5EE" />
      </section>

      {/* 2. QUICK JUMP INDEX RIBBON ON PARCHMENT */}
      {filteredPublishers.length > 0 && (
        <section
          aria-label="Index rapide des maisons d’édition"
          className="border-b border-[#DFD6C3] bg-[#F1ECE1]/75 py-5"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2">
              {filteredPublishers.map((publisher) => (
                <button
                  key={publisher.id}
                  type="button"
                  onClick={() => scrollToPublisher(publisher.id)}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[#C8A252]/50 bg-[#FCFBF7] px-3 py-1 font-serif text-xs text-[#141A24] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{publisher.nom}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. PUBLISHER EDITORIAL FOLIO CARDS */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <CrownFolioDivider tone="burgundy" className="mb-10" />

        {filteredPublishers.length === 0 ? (
          <div className="folio-frame-light bg-[#FCFBF7] p-12 text-center max-w-xl mx-auto">
            <h2 className="font-display text-2xl font-semibold text-[#141A24]">
              Aucune maison d’édition trouvée
            </h2>
            <p className="mt-2 font-serif text-sm text-[#4A5362]">
              Essayez un autre mot-clé ou réinitialisez le filtre de catégorie pour
              afficher l’ensemble des {maisonsEdition.length} maisons d’édition.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('tous');
                setSearchQuery('');
              }}
              className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0D1626] px-6 py-2 font-serif text-sm text-[#F8F5EE] hover:bg-[#1B3B2B] transition-colors cursor-pointer"
            >
              Afficher toutes les maisons
            </button>
          </div>
        ) : (
          <div className="columns-1 md:columns-2 gap-6">
            {filteredPublishers.map((publisher) => {
              const count = publisherStats.counts.get(publisher.id) ?? 0;
              const accent = CATEGORY_ACCENTS[publisher.categorie];

              return (
                <article
                  key={publisher.id}
                  id={`editeur-${publisher.id}`}
                  className="group break-inside-avoid mb-6 inline-flex w-full flex-col justify-between scroll-mt-24 relative rounded-[22px] border border-[#C8A252]/55 bg-[#FCFBF7] p-6 sm:p-8 shadow-[0_14px_34px_-22px_rgba(13,22,38,0.22),inset_0_0_0_4px_rgba(248,245,238,0.88),inset_0_0_0_5px_rgba(200,162,82,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C8A252] hover:shadow-[0_22px_42px_-22px_rgba(13,22,38,0.32),0_0_0_1px_rgba(200,162,82,0.35)]"
                >
                  <div>
                    {/* Top Row: Engraved Emblem + Publisher Title & Editorial Family */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <PublisherColophonEmblem
                          name={publisher.nom}
                          categorie={publisher.categorie}
                        />
                        <div className="min-w-0">
                          <p
                            className={`font-serif text-xs font-semibold tracking-[0.08em] ${accent.textClass}`}
                          >
                            {accent.label}
                          </p>
                          <h2 className="mt-0.5 font-display text-2xl sm:text-[1.65rem] font-semibold leading-tight text-[#141A24] group-hover:text-[#4E1D2B] transition-colors">
                            {publisher.nom}
                          </h2>
                        </div>
                      </div>

                      <span className="shrink-0 font-serif text-xs font-medium text-[#6B5733] tabular-nums pt-1">
                        {count} {count > 1 ? 'romans' : 'roman'}
                      </span>
                    </div>

                    {/* Subtle Gold Hairline Divider */}
                    <div
                      aria-hidden="true"
                      className={`mt-4 h-[1px] w-full bg-gradient-to-r ${accent.accentBar}`}
                    />

                    {/* Editorial Line Description */}
                    <p className="mt-4 font-serif text-sm sm:text-[15px] leading-relaxed text-[#2B3340]">
                      {publisher.description ||
                        'Maison d’édition présente dans les rayonnages imaginaires de la bibliothèque.'}
                    </p>

                    {/* Dedicated Labels & Collections Block */}
                    {publisher.labels.length > 0 && (
                      <div className="mt-5 rounded-[14px] border border-[#DFD6C3] bg-[#F8F5EE]/90 p-4 sm:p-4.5">
                        <div className="flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#4E1D2B]">
                          <Layers
                            className="h-3.5 w-3.5 text-[#C8A252]"
                            aria-hidden="true"
                          />
                          <span>
                            {publisher.labels.length > 1
                              ? 'Labels & collections associés'
                              : 'Label & collection associé'}
                          </span>
                        </div>

                        <dl className="mt-3 space-y-2.5 divide-y divide-[#DFD6C3]/75">
                          {publisher.labels.map((label, index) => (
                            <div
                              key={label.nom}
                              className={index > 0 ? 'pt-2.5' : ''}
                            >
                              <dt className="font-display text-sm font-semibold text-[#152238]">
                                {label.nom}
                              </dt>
                              {label.description && (
                                <dd className="mt-0.5 font-serif text-xs sm:text-[13px] leading-relaxed text-[#4A5362]">
                                  {label.description}
                                </dd>
                              )}
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Dynamic Book Count + Direct Catalogue Filter CTA */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#DFD6C3]/90 pt-4">
                    <div className="inline-flex items-center gap-2 font-serif text-xs text-[#4A5362]">
                      <BookOpen
                        className="h-3.5 w-3.5 text-[#735217]"
                        aria-hidden="true"
                      />
                      <span className="tabular-nums">
                        {count > 0
                          ? `${count} ${count > 1 ? 'ouvrages disponibles' : 'ouvrage disponible'} dans le catalogue`
                          : 'Bientôt enrichi dans le catalogue'}
                      </span>
                    </div>

                    {count > 0 ? (
                      <button
                        type="button"
                        onClick={() => handleExplorePublisher(publisher)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#0D1626] bg-[#0D1626] px-4 py-1.5 font-serif text-xs font-medium text-[#F8F5EE] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Explorer le catalogue de cet éditeur</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 text-[#DFC07A]"
                          aria-hidden="true"
                        />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#DFD6C3] bg-[#F1ECE1] px-4 py-1.5 font-serif text-xs italic text-[#6B5D47] cursor-not-allowed whitespace-nowrap"
                      >
                        <span>Prochainement au catalogue</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom Editorial Callout linking to Catalogue & Grimoire */}
        <div className="mt-16 folio-frame-dark bg-[#0D1626] px-6 py-10 sm:px-12 sm:py-12 text-center text-[#F8F5EE]">
          <p className="font-serif text-xs italic tracking-[0.16em] text-[#DFC07A]">
            Poursuivre l’exploration
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#F8F5EE]">
            Envie de croiser un éditeur avec un genre ou un trope ?
          </h2>
          <p className="mx-auto mt-3 max-w-xl font-serif text-sm sm:text-base text-[#EAE3D2]/85">
            Depuis le Catalogue, combinez librement une maison d’édition avec nos filtres
            de genres, de tropes, de créatures, de niveau spicy ou de Fantasy francophone.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href={hrefFor('catalogue')}
              onClick={(e) => {
                e.preventDefault();
                navigate('catalogue');
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#DFC07A] bg-[#C8A252] px-7 py-2.5 font-serif text-sm font-semibold text-[#0D1626] hover:bg-[#DFC07A] transition-colors whitespace-nowrap"
            >
              <span>Ouvrir le Catalogue complet</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={hrefFor('grimoire')}
              onClick={(e) => {
                e.preventDefault();
                navigate('grimoire');
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C8A252]/55 bg-[#152238] px-6 py-2.5 font-serif text-sm text-[#F8F5EE] hover:border-[#DFC07A] hover:text-[#DFC07A] transition-colors whitespace-nowrap"
            >
              <span>Consulter le Grimoire des genres</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
