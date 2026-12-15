import React, {useMemo, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  Compass,
  Info,
  Scale,
  Store,
} from 'lucide-react';
import {
  CrownFolioDivider,
  GrimoireAstrolabeDivider,
} from '../components/ornaments/EngravedDividers';
import {MidnightArchTransition} from '../components/ornaments/MidnightArchTransition';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {
  countBooksForPublisher,
  getPublisherMatchTerms,
  matchesAnyPublisherTerm,
} from '../data/defaultPublishers';
import {buildAbsoluteSiteUrl, useSEO} from '../hooks/useSEO';
import {DossierEditorial, DossierSection} from '../types/library';
import {formatFrenchDate, normalizeText} from '../utils/libraryEngine';

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

interface PublisherLookupResult {
  count: number;
  editeurNom: string;
  terms: string[];
}

function getDossierIcon(dossierId: string, index: number) {
  if (dossierId.includes('carte') || index === 0) {
    return <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
  if (dossierId.includes('argent') || index === 1) {
    return <Store className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
  if (dossierId.includes('lang') || index === 2) {
    return <Scale className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
  return <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />;
}

export function CoulissesPage() {
  const {data, dossiers, maisonsEdition} = useLibrary();
  const {openCatalogueWith, navigate, hrefFor} = useRouter();
  const [activeDossierId, setActiveDossierId] = useState<string>(
    () => dossiers[0]?.id ?? '',
  );

  const activeDossier: DossierEditorial | undefined = useMemo(() => {
    if (dossiers.length === 0) return undefined;
    return dossiers.find((d) => d.id === activeDossierId) ?? dossiers[0];
  }, [dossiers, activeDossierId]);

  const activeIndex = useMemo(() => {
    if (!activeDossier) return 0;
    return Math.max(
      0,
      dossiers.findIndex((d) => d.id === activeDossier.id),
    );
  }, [dossiers, activeDossier]);

  const coulissesJsonLd = useMemo(() => {
    const pageUrl = buildAbsoluteSiteUrl('coulisses.html');
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${pageUrl}#collection`,
          name: 'Coulisses du livre — Édition française, librairies et loi Lang',
          description:
            'Dossiers éditoriaux sur la carte de l’édition en France, l’économie de l’achat de livres et la loi Lang sur le prix unique.',
          url: pageUrl,
          inLanguage: 'fr-FR',
        },
        ...dossiers.map((dossier) => ({
          '@type': 'Article',
          headline: dossier.titre,
          description: dossier.sousTitre,
          dateModified: dossier.dateMiseAJour,
          inLanguage: 'fr-FR',
          mainEntityOfPage: `${pageUrl}#${dossier.id}`,
          author: {
            '@type': 'Person',
            name: 'Garance',
          },
          publisher: {
            '@type': 'Organization',
            name: 'Pick My Next Read',
          },
        })),
      ],
    };
  }, [dossiers]);

  useSEO({
    title:
      'Coulisses du livre — Carte de l’édition, librairies & loi Lang | Pick My Next Read',
    description:
      'Comprenez qui possède quoi dans l’édition française (CA 2025), où va votre argent à l’achat d’un roman et comment fonctionne la loi Lang sur le prix unique du livre.',
    path: 'coulisses.html',
    type: 'article',
    jsonLd: coulissesJsonLd,
  });

  // Build fast lookup for publisher links against live catalogue books & maisonsEdition
  const lookupPublisher = useMemo(() => {
    const cache = new Map<string, PublisherLookupResult | null>();

    return (rawLabel: string): PublisherLookupResult | null => {
      const key = normalizeText(rawLabel);
      if (!key) return null;
      if (cache.has(key)) return cache.get(key) ?? null;

      // Clean parenthetical hints when checking publisher names
      const cleaned = rawLabel.replace(/\s*\([^)]*\)\s*/g, '').trim();
      const cleanedNorm = normalizeText(cleaned);

      // 1. Check direct match against maisonsEdition (exact name, associated terms, or label name)
      const matchedMaison = maisonsEdition.find((m) => {
        if (normalizeText(m.nom) === cleanedNorm) return true;
        if (m.labels.some((l) => normalizeText(l.nom) === cleanedNorm)) return true;
        if (
          (m.editeursAssocies ?? []).some((alias) => normalizeText(alias) === cleanedNorm)
        ) {
          return true;
        }
        return false;
      });

      if (matchedMaison) {
        // If user clicked a specific imprint/label (e.g. "Milady" or "Sabran"), filter tightly by that term when it has books, else by the parent house
        const exactLabelCount = data.livres.filter((l) =>
          matchesAnyPublisherTerm(l.editeur, [cleaned]),
        ).length;

        if (exactLabelCount > 0 && normalizeText(matchedMaison.nom) !== cleanedNorm) {
          const result: PublisherLookupResult = {
            count: exactLabelCount,
            editeurNom: cleaned,
            terms: [cleaned],
          };
          cache.set(key, result);
          return result;
        }

        const houseCount = countBooksForPublisher(data.livres, matchedMaison);
        if (houseCount > 0) {
          const result: PublisherLookupResult = {
            count: houseCount,
            editeurNom: matchedMaison.nom,
            terms: getPublisherMatchTerms(matchedMaison),
          };
          cache.set(key, result);
          return result;
        }
      }

      // 2. Fallback: direct match on livre.editeur in the live catalog
      const directTerms = [cleaned];
      const strippedEditions = cleaned
        .replace(/^(?:éditions?|editions?|collection)\s+(?:du\s+|de\s+la\s+|de\s+l['’]|des\s+|d['’]|de\s+)?/i, '')
        .trim();
      if (strippedEditions.length >= 3 && normalizeText(strippedEditions) !== cleanedNorm) {
        directTerms.push(strippedEditions);
      }

      const directCount = data.livres.filter((l) =>
        matchesAnyPublisherTerm(l.editeur, directTerms),
      ).length;

      if (directCount > 0) {
        const result: PublisherLookupResult = {
          count: directCount,
          editeurNom: cleaned,
          terms: directTerms,
        };
        cache.set(key, result);
        return result;
      }

      cache.set(key, null);
      return null;
    };
  }, [data.livres, maisonsEdition]);

  const handleSelectDossier = (id: string) => {
    setActiveDossierId(id);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const renderPublisherOrElement = (
    element: string,
    index: number,
    enablePublisherLinks: boolean,
  ) => {
    const match = enablePublisherLinks ? lookupPublisher(element) : null;
    if (match) {
      return (
        <button
          key={`${element}-${index}`}
          type="button"
          onClick={() =>
            openCatalogueWith({
              editeurs: match.terms,
              editeurNom: match.editeurNom,
            })
          }
          title={`Voir les ${match.count} ${match.count > 1 ? 'romans' : 'roman'} de ${match.editeurNom} dans le catalogue`}
          className="group/pub inline-flex items-center gap-1.5 border-b border-[#C8A252] bg-[#FAF7F0] px-2.5 py-1 font-serif text-xs sm:text-[13px] text-[#141A24] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer"
        >
          <span className="font-medium">{element}</span>
          <span className="text-[11px] tabular-nums text-[#7A6B4F] group-hover/pub:text-[#DFC07A]">
            ({match.count})
          </span>
          <ArrowUpRight
            className="h-3 w-3 text-[#9E7D38] group-hover/pub:text-[#DFC07A]"
            aria-hidden="true"
          />
        </button>
      );
    }

    return (
      <span
        key={`${element}-${index}`}
        className="inline-flex items-center border border-[#DFD6C3]/80 bg-[#F8F5EE]/75 px-2.5 py-1 font-serif text-xs sm:text-[13px] text-[#2B3340]"
      >
        {element}
      </span>
    );
  };

  const renderParagraphs = (text: string, className = '') => {
    const paragraphs = text
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    return paragraphs.map((paragraph, idx) => (
      <p
        key={idx}
        className={`font-serif text-[15px] sm:text-base leading-[1.8] text-[#1E2530] ${
          idx > 0 ? 'mt-4' : ''
        } ${className}`}
      >
        {paragraph}
      </p>
    ));
  };

  const renderSection = (section: DossierSection, sectionIdx: number, dossierId: string) => {
    const presentation = section.presentation ?? 'texte';
    const enablePublisherLinks = dossierId === 'carte-edition-france';

    if (presentation === 'encadre') {
      return (
        <section
          key={section.id}
          id={`section-${section.id}`}
          className="scroll-mt-24 rounded-[20px] border border-[#C8A252]/65 bg-[#F1ECE1]/90 p-6 sm:p-8 shadow-[inset_0_0_0_4px_rgba(252,251,247,0.75)]"
        >
          <div className="flex items-start gap-3">
            <Info
              className="mt-1 h-5 w-5 shrink-0 text-[#4E1D2B]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#141A24]">
                {section.titreSection}
              </h3>
              {section.contenu && (
                <div className="mt-3 max-w-3xl">{renderParagraphs(section.contenu)}</div>
              )}

              {section.liste && section.liste.length > 0 && (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  {section.liste.map((item, idx) => (
                    <div
                      key={`${item.titre}-${idx}`}
                      className="rounded-[14px] border border-[#DFD6C3] bg-[#FCFBF7] p-4 sm:p-5 flex flex-col justify-between"
                    >
                      <div>
                        <h4 className="font-display text-base font-semibold text-[#141A24]">
                          {item.titre}
                        </h4>
                        {item.valeur && (
                          <p className="mt-1 font-serif text-xs font-semibold text-[#4E1D2B]">
                            {item.valeur}
                          </p>
                        )}
                        {item.detail && (
                          <p className="mt-2 font-serif text-xs sm:text-[13px] leading-relaxed text-[#4A5362]">
                            {item.detail}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    return (
      <section
        key={section.id}
        id={`section-${section.id}`}
        className="scroll-mt-24 space-y-5"
      >
        <div className="border-b border-[#DFD6C3] pb-3">
          <p className="font-serif text-[11px] italic tracking-[0.14em] text-[#7A6B4F]">
            {String(sectionIdx + 1).padStart(2, '0')}. Chapitre
          </p>
          <h3 className="mt-1 font-display text-2xl sm:text-[1.75rem] font-semibold text-[#141A24]">
            {section.titreSection}
          </h3>
        </div>

        {section.contenu && (
          <div className="max-w-3xl">{renderParagraphs(section.contenu)}</div>
        )}

        {presentation === 'groupes' && section.liste && section.liste.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
            {section.liste.map((item, idx) => (
              <article
                key={`${item.titre}-${idx}`}
                className="flex flex-col justify-between rounded-[18px] border border-[#C8A252]/55 bg-[#FCFBF7] p-5 sm:p-6 shadow-[0_12px_28px_-22px_rgba(13,22,38,0.22)]"
              >
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DFD6C3]/85 pb-3">
                    <h4 className="font-display text-xl font-semibold text-[#141A24]">
                      {item.titre}
                    </h4>
                    {item.valeur && (
                      <span className="font-serif text-xs sm:text-[13px] font-semibold text-[#4E1D2B] tabular-nums bg-[#4E1D2B]/8 border border-[#4E1D2B]/20 px-2.5 py-0.5 rounded-[4px]">
                        {item.valeur}
                      </span>
                    )}
                  </div>

                  {item.detail && (
                    <p className="mt-3 font-serif text-xs sm:text-sm leading-relaxed text-[#4A5362]">
                      {item.detail}
                    </p>
                  )}

                  {item.elements && item.elements.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 font-serif text-[11px] italic text-[#7A6B4F]">
                        {enablePublisherLinks
                          ? 'Maisons, collections & labels :'
                          : 'Repères associés :'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.elements.map((el, elIdx) =>
                          renderPublisherOrElement(el, elIdx, enablePublisherLinks),
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {presentation === 'liste' && section.liste && section.liste.length > 0 && (
          <div className="space-y-4 pt-1">
            {section.liste.map((item, idx) => (
              <article
                key={`${item.titre}-${idx}`}
                className="rounded-[18px] border border-[#DFD6C3] bg-[#FCFBF7] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="font-display text-lg sm:text-xl font-semibold text-[#141A24]">
                    {item.titre}
                  </h4>
                  {item.valeur && (
                    <span className="font-serif text-xs font-semibold text-[#1B3B2B] tabular-nums">
                      {item.valeur}
                    </span>
                  )}
                </div>

                {item.detail && (
                  <p className="mt-2 max-w-3xl font-serif text-sm leading-relaxed text-[#4A5362]">
                    {item.detail}
                  </p>
                )}

                {item.elements && item.elements.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.elements.map((el, elIdx) =>
                      renderPublisherOrElement(el, elIdx, enablePublisherLinks),
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    );
  };

  const prevDossier = activeIndex > 0 ? dossiers[activeIndex - 1] : null;
  const nextDossier =
    activeIndex < dossiers.length - 1 ? dossiers[activeIndex + 1] : null;

  return (
    <div className="min-h-screen parchment-paper-surface text-[#141A24]">
      {/* 1. MIDNIGHT BLUE EDITORIAL HEADER */}
      <section className="midnight-header-surface relative overflow-hidden pt-12 sm:pt-16 text-[#F8F5EE]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-10 sm:pb-12">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-serif text-xs italic tracking-[0.18em] text-[#DFC07A]">
              Enquêtes & repères du monde éditorial
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EE] text-balance">
              Coulisses{' '}
              <span className="italic font-normal text-[#DFC07A]">du livre</span>
            </h1>
            <p className="mt-4 font-serif text-sm sm:text-base leading-relaxed text-[#EAE3D2]/88">
              Qui détient les maisons d’édition en France ? Où va réellement le prix d’un
              roman ? Pourquoi un livre coûte-t-il le même prix partout ? Trois dossiers
              documentés pour mieux comprendre les coulisses de vos lectures.
            </p>
          </div>

          <GrimoireAstrolabeDivider tone="gold" className="mt-7" />

          {/* Dossier Selector Tabs */}
          {dossiers.length > 0 && (
            <div
              role="tablist"
              aria-label="Choisir un dossier des Coulisses du livre"
              className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-3"
            >
              {dossiers.map((dossier, idx) => {
                const isActive = dossier.id === activeDossier?.id;
                return (
                  <button
                    key={dossier.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveDossierId(dossier.id)}
                    className={`group flex flex-col justify-between rounded-[16px] border p-4 text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#DFC07A] bg-[#152238] text-[#F8F5EE] shadow-[0_14px_30px_-14px_rgba(200,162,82,0.45)]'
                        : 'border-[#C8A252]/35 bg-[#09101D]/65 text-[#EAE3D2]/85 hover:border-[#DFC07A]/75 hover:bg-[#152238]/75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-serif">
                      <span className="inline-flex items-center gap-1.5 italic text-[#DFC07A]">
                        {getDossierIcon(dossier.id, idx)}
                        <span>Dossier {ROMAN_NUMERALS[idx] ?? idx + 1}</span>
                      </span>
                      <span className="text-[#EAE3D2]/65 truncate">{dossier.badge}</span>
                    </div>
                    <p
                      className={`mt-2 font-display text-base font-semibold leading-snug ${
                        isActive ? 'text-[#F8F5EE]' : 'text-[#EAE3D2] group-hover:text-[#F8F5EE]'
                      }`}
                    >
                      {dossier.titre}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <MidnightArchTransition bottomFill="#F8F5EE" />
      </section>

      {/* 2. ACTIVE MAGAZINE DOSSIER BODY */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {!activeDossier ? (
          <div className="folio-frame-light bg-[#FCFBF7] p-12 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#141A24]">
              Aucun dossier disponible pour le moment
            </h2>
            <p className="mt-2 font-serif text-sm text-[#4A5362]">
              Ajoutez ou rétablissez les dossiers depuis l’espace Administration.
            </p>
          </div>
        ) : (
          <article className="space-y-10">
            {/* Editorial Magazine Lead Header */}
            <header className="rounded-[22px] border border-[#C8A252]/60 bg-[#FCFBF7] p-6 sm:p-10 shadow-[0_16px_36px_-24px_rgba(13,22,38,0.22),inset_0_0_0_5px_rgba(248,245,238,0.88),inset_0_0_0_6px_rgba(200,162,82,0.2)]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-serif text-xs text-[#4E1D2B]">
                <span className="font-semibold tracking-wide">{activeDossier.badge}</span>
                <span aria-hidden="true" className="text-[#C8A252]">
                  ·
                </span>
                <span className="italic text-[#7A6B4F]">
                  Mis à jour le {formatFrenchDate(activeDossier.dateMiseAJour)}
                </span>
              </div>

              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold leading-tight text-[#141A24] text-balance">
                {activeDossier.titre}
              </h2>

              {activeDossier.sousTitre && (
                <p className="mt-3 max-w-3xl font-serif text-base sm:text-lg leading-relaxed text-[#4A5362]">
                  {activeDossier.sousTitre}
                </p>
              )}

              {/* Key Figures Strip */}
              {activeDossier.chiffresCles.length > 0 && (
                <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 border-t border-[#DFD6C3] pt-6">
                  {activeDossier.chiffresCles.map((stat, idx) => (
                    <div
                      key={`${stat.libelle}-${idx}`}
                      className="rounded-[14px] border border-[#DFD6C3] bg-[#FAF7F0] p-4"
                    >
                      <p className="font-display text-2xl sm:text-[1.65rem] font-semibold text-[#4E1D2B] tabular-nums leading-none">
                        {stat.valeur}
                      </p>
                      <p className="mt-2 font-display text-xs sm:text-[13px] font-semibold text-[#141A24]">
                        {stat.libelle}
                      </p>
                      {stat.precision && (
                        <p className="mt-1 font-serif text-[11.5px] leading-snug text-[#4A5362]">
                          {stat.precision}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Quick Chapter Summary Links */}
              {activeDossier.sections.length > 2 && (
                <nav
                  aria-label="Sommaire du dossier"
                  className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#DFD6C3]/80 pt-4 font-serif text-xs text-[#4A5362]"
                >
                  <span className="inline-flex items-center gap-1 font-medium text-[#152238]">
                    <Compass className="h-3.5 w-3.5 text-[#C8A252]" aria-hidden="true" />
                    <span>Sommaire :</span>
                  </span>
                  {activeDossier.sections.map((section, idx) => (
                    <a
                      key={section.id}
                      href={`#section-${section.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document
                          .getElementById(`section-${section.id}`)
                          ?.scrollIntoView({behavior: 'smooth', block: 'start'});
                      }}
                      className="hover:text-[#4E1D2B] underline decoration-[#C8A252]/60 underline-offset-4 transition-colors"
                    >
                      {idx + 1}. {section.titreSection}
                    </a>
                  ))}
                </nav>
              )}
            </header>

            {activeDossier.id === 'carte-edition-france' && (
              <div className="flex items-center gap-2.5 rounded-[14px] border border-[#C8A252]/45 bg-[#FAF7F0] px-4 py-3 font-serif text-xs sm:text-sm text-[#4A5362]">
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#4E1D2B]" aria-hidden="true" />
                <span>
                  Astuce : les éditeurs soulignés en doré avec un compteur renvoient
                  directement vers leurs romans disponibles dans le catalogue.
                </span>
              </div>
            )}

            {/* Magazine Sections */}
            <div className="space-y-12">
              {activeDossier.sections.map((section, idx) =>
                renderSection(section, idx, activeDossier.id),
              )}
            </div>

            <CrownFolioDivider tone="burgundy" className="pt-4" />

            {/* Previous / Next Dossier Navigation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {prevDossier ? (
                <button
                  type="button"
                  onClick={() => handleSelectDossier(prevDossier.id)}
                  className="flex flex-col items-start rounded-[16px] border border-[#DFD6C3] bg-[#FCFBF7] p-5 text-left hover:border-[#C8A252] transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 font-serif text-xs italic text-[#7A6B4F]">
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dossier précédent</span>
                  </span>
                  <span className="mt-1.5 font-display text-lg font-semibold text-[#141A24]">
                    {prevDossier.titre}
                  </span>
                </button>
              ) : (
                <div className="hidden sm:block" />
              )}

              {nextDossier && (
                <button
                  type="button"
                  onClick={() => handleSelectDossier(nextDossier.id)}
                  className="flex flex-col items-end rounded-[16px] border border-[#DFD6C3] bg-[#FCFBF7] p-5 text-right hover:border-[#C8A252] transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 font-serif text-xs italic text-[#7A6B4F]">
                    <span>Dossier suivant</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="mt-1.5 font-display text-lg font-semibold text-[#141A24]">
                    {nextDossier.titre}
                  </span>
                </button>
              )}
            </div>

            {/* Bottom Callout to Catalogue & Maisons d'édition */}
            <div className="folio-frame-dark bg-[#0D1626] px-6 py-9 sm:px-10 sm:py-10 text-center text-[#F8F5EE]">
              <p className="font-serif text-xs italic tracking-[0.16em] text-[#DFC07A]">
                Explorer la bibliothèque
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#F8F5EE]">
                Découvrir les maisons d’édition et leurs romans
              </h2>
              <p className="mx-auto mt-2.5 max-w-xl font-serif text-sm text-[#EAE3D2]/85">
                Retrouvez l’annuaire détaillé des maisons d’édition de l’imaginaire ou
                explorez directement les {data.livres.length} ouvrages du catalogue.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={hrefFor('editeurs')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('editeurs');
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#DFC07A] bg-[#C8A252] px-6 py-2 font-serif text-sm font-semibold text-[#0D1626] hover:bg-[#DFC07A] transition-colors whitespace-nowrap"
                >
                  <span>Annuaire des maisons d’édition</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={hrefFor('catalogue')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('catalogue');
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C8A252]/55 bg-[#152238] px-6 py-2 font-serif text-sm text-[#F8F5EE] hover:border-[#DFC07A] hover:text-[#DFC07A] transition-colors whitespace-nowrap"
                >
                  <span>Parcourir le Catalogue</span>
                </a>
              </div>
            </div>
          </article>
        )}
      </section>
    </div>
  );
}
