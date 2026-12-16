import React, {useMemo, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  Compass,
  Globe,
  Info,
  Instagram,
  MapPin,
  Scale,
  Search,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import {
  CrownFolioDivider,
  GrimoireAstrolabeDivider,
} from '../components/ornaments/EngravedDividers';
import {MidnightArchTransition} from '../components/ornaments/MidnightArchTransition';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {parseBookstoreEntry} from '../data/bookstoreDirectoryMeta';
import {
  countBooksForPublisher,
  getPublisherMatchTerms,
  matchesAnyPublisherTerm,
} from '../data/defaultPublishers';
import {buildAbsoluteSiteUrl, useSEO} from '../hooks/useSEO';
import {DossierEditorial, DossierListeItem, DossierSection} from '../types/library';
import {formatFrenchDate, normalizeText} from '../utils/libraryEngine';

interface PublisherLookupResult {
  count: number;
  editeurNom: string;
  terms: string[];
}

type BookstoreSpecialtyFilter = 'tous' | 'romance' | 'imaginaire';

function getDossierIcon(dossierId: string) {
  const id = dossierId.toLowerCase();
  if (id.includes('lang') || id.includes('prix')) {
    return <Scale className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
  if (id.includes('librair') || id.includes('argent')) {
    return <Store className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
  if (id.includes('carte') || id.includes('edition')) {
    return <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
  return <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />;
}

function classifyBookstoreSpecialty(
  item: DossierListeItem,
): 'romance' | 'imaginaire' {
  const norm = normalizeText(item.valeur ?? '');
  if (norm.includes('imaginaire') && !norm.includes('romance')) {
    return 'imaginaire';
  }
  return 'romance';
}

function BookstoreDirectoryBlock({
  items,
}: {
  items: DossierListeItem[];
}) {
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState<BookstoreSpecialtyFilter>('tous');

  const counts = useMemo(() => {
    let romanceShops = 0;
    let imaginaireShops = 0;
    for (const item of items) {
      const shopCount = Math.max(1, item.elements?.length ?? 0);
      if (classifyBookstoreSpecialty(item) === 'imaginaire') {
        imaginaireShops += shopCount;
      } else {
        romanceShops += shopCount;
      }
    }
    return {
      total: romanceShops + imaginaireShops,
      romance: romanceShops,
      imaginaire: imaginaireShops,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = normalizeText(query);
    return items.filter((item) => {
      const kind = classifyBookstoreSpecialty(item);
      if (specialty !== 'tous' && kind !== specialty) return false;
      if (!q) return true;
      const haystack = normalizeText(
        [
          item.titre,
          item.valeur ?? '',
          item.detail ?? '',
          ...(item.elements ?? []),
        ].join(' '),
      );
      return haystack.includes(q);
    });
  }, [items, query, specialty]);

  const romanceEntries = useMemo(
    () =>
      filteredItems.filter(
        (item) => classifyBookstoreSpecialty(item) === 'romance',
      ),
    [filteredItems],
  );

  const imaginaireEntries = useMemo(
    () =>
      filteredItems.filter(
        (item) => classifyBookstoreSpecialty(item) === 'imaginaire',
      ),
    [filteredItems],
  );

  const visibleShopCount = useMemo(
    () =>
      filteredItems.reduce(
        (acc, item) => acc + Math.max(1, item.elements?.length ?? 0),
        0,
      ),
    [filteredItems],
  );

  const renderGroupGrid = (
    heading: string,
    entries: DossierListeItem[],
    tone: 'romance' | 'imaginaire',
  ) => {
    if (entries.length === 0) return null;
    const isRomance = tone === 'romance';
    return (
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DFD6C3] pb-2">
          <h4
            className={`font-display text-lg sm:text-xl font-semibold ${
              isRomance ? 'text-[#4E1D2B]' : 'text-[#1B3B2B]'
            }`}
          >
            {heading}
          </h4>
          <span className="font-serif text-xs text-[#7A6B4F] tabular-nums">
            {entries.reduce(
              (acc, item) => acc + Math.max(1, item.elements?.length ?? 0),
              0,
            )}{' '}
            boutiques · {entries.length}{' '}
            {entries.length > 1 ? 'villes' : 'ville'}
          </span>
        </div>

        <div className="columns-1 md:columns-2 lg:columns-3 gap-6">
          {entries.map((entry, idx) => (
            <article
              key={`${tone}-${entry.titre}-${idx}`}
              className="break-inside-avoid mb-6 inline-flex w-full flex-col justify-between rounded-[14px] border border-[#DFD6C3] bg-[#FCFBF7] p-4 hover:border-[#C8A252]/80 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h5 className="inline-flex items-start gap-1.5 font-display text-[15px] font-semibold leading-snug text-[#141A24]">
                    <MapPin
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isRomance ? 'text-[#4E1D2B]' : 'text-[#1B3B2B]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{entry.titre}</span>
                  </h5>
                </div>

                {entry.elements && entry.elements.length > 0 ? (
                  <ul className="mt-2.5 space-y-3 border-t border-[#DFD6C3]/70 pt-2.5 divide-y divide-[#DFD6C3]/50">
                    {entry.elements.map((shopRaw, sIdx) => {
                      const shop = parseBookstoreEntry(shopRaw, entry.titre);
                      return (
                        <li
                          key={`${shopRaw}-${sIdx}`}
                          className={sIdx > 0 ? 'pt-2.5' : ''}
                        >
                          <p className="font-display text-[13.5px] font-semibold leading-snug text-[#141A24]">
                            {shop.name}
                          </p>
                          {shop.specialty && (
                            <p className="mt-0.5 font-serif text-[11.5px] italic leading-snug text-[#4A5362]">
                              {shop.specialty}
                            </p>
                          )}
                          <a
                            href={shop.mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-start gap-1 font-serif text-[11.5px] leading-snug text-[#2B3340] hover:text-[#4E1D2B] underline decoration-[#C8A252]/45 underline-offset-2 transition-colors"
                          >
                            <span>{shop.address ?? `${entry.titre} · Voir l’adresse`}</span>
                          </a>

                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-serif text-[11px]">
                            <a
                              href={shop.instagramUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#4E1D2B] hover:text-[#141A24] transition-colors"
                            >
                              <Instagram className="h-3 w-3 shrink-0 text-[#9E7D38]" aria-hidden="true" />
                              <span>Instagram</span>
                              <ArrowUpRight className="h-2.5 w-2.5 shrink-0 opacity-75" aria-hidden="true" />
                            </a>
                            <a
                              href={shop.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#152238] hover:text-[#4E1D2B] transition-colors"
                            >
                              <Globe className="h-3 w-3 shrink-0 text-[#9E7D38]" aria-hidden="true" />
                              <span>{shop.hasDirectWebsite ? 'Site web' : 'Infos & site'}</span>
                              <ArrowUpRight className="h-2.5 w-2.5 shrink-0 opacity-75" aria-hidden="true" />
                            </a>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  entry.detail && (
                    <p className="mt-2 font-serif text-xs text-[#4A5362]">
                      {entry.detail}
                    </p>
                  )
                )}
              </div>

              <p
                className={`mt-3 pt-2 border-t border-[#DFD6C3]/50 font-serif text-[11px] font-medium ${
                  isRomance ? 'text-[#4E1D2B]/85' : 'text-[#1B3B2B]/85'
                }`}
              >
                {entry.valeur ||
                  (isRomance ? 'Romance / Romantasy' : 'Imaginaire')}
              </p>
            </article>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 pt-1">
      {/* Search & Specialty Filter Bar */}
      <div className="rounded-[18px] border border-[#C8A252]/55 bg-[#FAF7F0] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Quick city / postal code search */}
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9E7D38]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher par ville, code postal ou librairie (ex. Paris, Lyon, 33000)…"
              aria-label="Rechercher une librairie par ville, code postal ou nom"
              className="h-11 w-full rounded-[10px] border border-[#DFD6C3] bg-white pl-10 pr-9 font-serif text-sm text-[#141A24] placeholder:text-[#4A5362]/65 focus:border-[#C8A252] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Effacer la recherche"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center text-[#7A6B4F] hover:text-[#4E1D2B] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Specialty filter segmented buttons */}
          <div
            role="group"
            aria-label="Filtrer par spécialité de librairie"
            className="flex flex-wrap items-center gap-1.5"
          >
            {[
              {
                id: 'tous' as BookstoreSpecialtyFilter,
                label: 'Toutes',
                count: counts.total,
              },
              {
                id: 'romance' as BookstoreSpecialtyFilter,
                label: 'Romance / Romantasy',
                count: counts.romance,
              },
              {
                id: 'imaginaire' as BookstoreSpecialtyFilter,
                label: 'Imaginaire',
                count: counts.imaginaire,
              },
            ].map((opt) => {
              const active = specialty === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSpecialty(opt.id)}
                  aria-pressed={active}
                  className={`inline-flex h-11 items-center gap-1.5 rounded-[10px] border px-3.5 font-serif text-xs sm:text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? opt.id === 'imaginaire'
                        ? 'border-[#1B3B2B] bg-[#1B3B2B] text-[#F8F5EE] font-medium'
                        : 'border-[#4E1D2B] bg-[#4E1D2B] text-[#F8F5EE] font-medium'
                      : 'border-[#DFD6C3] bg-white text-[#141A24] hover:border-[#C8A252]'
                  }`}
                >
                  <span>{opt.label}</span>
                  <span
                    className={`tabular-nums text-[11px] ${
                      active ? 'text-[#DFC07A]' : 'text-[#7A6B4F]'
                    }`}
                  >
                    ({opt.count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 font-serif text-xs text-[#4A5362]">
          <span className="tabular-nums">
            {visibleShopCount}{' '}
            {visibleShopCount > 1 ? 'librairies trouvées' : 'librairie trouvée'}
            {query.trim() ? ` pour « ${query.trim()} »` : ''}
          </span>
          {(query || specialty !== 'tous') && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSpecialty('tous');
              }}
              className="text-[#4E1D2B] underline underline-offset-4 hover:text-[#141A24] cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {filteredItems.length === 0 ? (
        <div className="rounded-[18px] border border-[#DFD6C3] bg-[#FCFBF7] p-8 text-center">
          <p className="font-display text-lg font-semibold text-[#141A24]">
            Aucune librairie trouvée pour « {query.trim()} »
          </p>
          <p className="mt-1.5 font-serif text-sm text-[#4A5362]">
            Essayez avec un autre nom de ville, un début de code postal (ex. 75, 69,
            33) ou réinitialisez le filtre.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSpecialty('tous');
            }}
            className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[#0D1626] bg-[#0D1626] px-4 py-2 font-serif text-xs text-[#F8F5EE] hover:bg-[#1B3B2B] hover:border-[#1B3B2B] cursor-pointer"
          >
            Afficher tout l’annuaire
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {renderGroupGrid(
            'Librairies spécialisées Romance / Romantasy',
            romanceEntries,
            'romance',
          )}
          {renderGroupGrid(
            'Librairies spécialisées en Imaginaire',
            imaginaireEntries,
            'imaginaire',
          )}
        </div>
      )}
    </div>
  );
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
    const pageUrl = buildAbsoluteSiteUrl('coulisses');
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${pageUrl}#collection`,
          name: 'Coulisses du livre — Loi Lang, librairies spécialisées et carte de l’édition en France',
          description:
            'Dossiers éditoriaux sur la loi Lang et le prix unique du livre, les circuits d’achat avec annuaire des librairies Romance/Romantasy et Imaginaire, et la carte de l’édition en France.',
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
      'Coulisses du livre — Loi Lang, Focus librairie & Carte de l’édition | Pick My Next Read',
    description:
      'Comprenez la loi Lang et le prix unique du livre, explorez l’annuaire des librairies spécialisées Romance/Romantasy et Imaginaire, et découvrez qui possède quoi dans l’édition française.',
    path: 'coulisses',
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

      // Strip parenthetical clarifications (e.g. "Bragelonne (Big Bang, ...)" -> "Bragelonne")
      const cleaned = rawLabel.replace(/\s*\([^)]*\)\s*/g, '').trim();
      const cleanedNorm = normalizeText(cleaned);

      // 1. Direct match against maisonsEdition
      const matchedMaison = maisonsEdition.find((m) => {
        if (normalizeText(m.nom) === cleanedNorm) return true;
        if (m.labels.some((l) => normalizeText(l.nom) === cleanedNorm)) return true;
        if (
          (m.editeursAssocies ?? []).some(
            (alias) => normalizeText(alias) === cleanedNorm,
          )
        ) {
          return true;
        }
        return false;
      });

      if (matchedMaison) {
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
        .replace(
          /^(?:éditions?|editions?|collection)\s+(?:du\s+|de\s+la\s+|de\s+l['’]|des\s+|d['’]|de\s+)?/i,
          '',
        )
        .trim();
      if (
        strippedEditions.length >= 3 &&
        normalizeText(strippedEditions) !== cleanedNorm
      ) {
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
          title={`Voir les ${match.count} ${
            match.count > 1 ? 'romans' : 'roman'
          } de ${match.editeurNom} dans le catalogue`}
          className="group/pub inline-flex items-center gap-1.5 border-b border-[#C8A252] bg-[#FAF7F0] px-2.5 py-1 font-serif text-xs sm:text-[13px] text-[#141A24] hover:border-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer text-left"
        >
          <span className="font-medium">{element}</span>
          <span className="text-[11px] tabular-nums text-[#7A6B4F] group-hover/pub:text-[#DFC07A]">
            ({match.count})
          </span>
          <ArrowUpRight
            className="h-3 w-3 shrink-0 text-[#9E7D38] group-hover/pub:text-[#DFC07A]"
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

  const renderSection = (section: DossierSection, dossierId: string) => {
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
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          <h3 className="font-display text-2xl sm:text-[1.75rem] font-semibold text-[#141A24]">
            {section.titreSection}
          </h3>
        </div>

        {section.contenu && (
          <div className="max-w-3xl">{renderParagraphs(section.contenu)}</div>
        )}

        {presentation === 'annuaire' && section.liste && section.liste.length > 0 && (
          <BookstoreDirectoryBlock items={section.liste} />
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
              Comment fonctionne la loi Lang ? Où acheter ses romans et trouver une
              librairie spécialisée ? Qui possède réellement les maisons d’édition en
              France ? Explorez nos guides documentés sur les coulisses de vos lectures.
            </p>
          </div>

          <GrimoireAstrolabeDivider tone="gold" className="mt-7" />

          {/* Dossier Selector Tabs — strictly NO numbering ("Dossier 1/2/3") */}
          {dossiers.length > 0 && (
            <div
              id="coulisses-guides-sommaire"
              role="tablist"
              aria-label="Choisir un sujet des Coulisses du livre"
              className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-3 scroll-mt-24"
            >
              {dossiers.map((dossier) => {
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
                    <div className="flex items-center gap-2 text-[11px] font-serif text-[#DFC07A]">
                      {getDossierIcon(dossier.id)}
                      <span className="italic truncate">{dossier.badge}</span>
                    </div>
                    <p
                      className={`mt-2.5 font-display text-base font-semibold leading-snug ${
                        isActive
                          ? 'text-[#F8F5EE]'
                          : 'text-[#EAE3D2] group-hover:text-[#F8F5EE]'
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
              Aucun contenu disponible pour le moment
            </h2>
            <p className="mt-2 font-serif text-sm text-[#4A5362]">
              Ajoutez ou rétablissez les dossiers depuis l’onglet Coulisses du livre de
              l’Administration.
            </p>
          </div>
        ) : (
          <article className="space-y-10">
            {/* Editorial Magazine Lead Header */}
            <header className="rounded-[22px] border border-[#C8A252]/60 bg-[#FCFBF7] p-6 sm:p-10 shadow-[0_16px_36px_-24px_rgba(13,22,38,0.22),inset_0_0_0_5px_rgba(248,245,238,0.88),inset_0_0_0_6px_rgba(200,162,82,0.2)]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-serif text-xs text-[#4E1D2B]">
                <span className="font-semibold tracking-wide">
                  {activeDossier.badge}
                </span>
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

              {/* Quick Section Summary Links */}
              {activeDossier.sections.length > 2 && (
                <nav
                  aria-label="Sommaire"
                  className="mt-6 flex flex-wrap items-center gap-x-3.5 gap-y-2 border-t border-[#DFD6C3]/80 pt-4 font-serif text-xs text-[#4A5362]"
                >
                  <span className="inline-flex items-center gap-1 font-medium text-[#152238]">
                    <Compass
                      className="h-3.5 w-3.5 text-[#C8A252]"
                      aria-hidden="true"
                    />
                    <span>Accès rapide :</span>
                  </span>
                  {activeDossier.sections.map((section) => (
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
                      {section.titreSection}
                    </a>
                  ))}
                </nav>
              )}
            </header>

            {activeDossier.id === 'carte-edition-france' && (
              <div className="flex items-center gap-2.5 rounded-[14px] border border-[#C8A252]/45 bg-[#FAF7F0] px-4 py-3 font-serif text-xs sm:text-sm text-[#4A5362]">
                <Sparkles
                  className="h-4 w-4 shrink-0 text-[#4E1D2B]"
                  aria-hidden="true"
                />
                <span>
                  Astuce : les éditeurs soulignés en doré avec un compteur renvoient
                  directement vers leurs romans disponibles dans le catalogue.
                </span>
              </div>
            )}

            {/* Magazine Sections */}
            <div className="space-y-12">
              {activeDossier.sections.map((section) =>
                renderSection(section, activeDossier.id),
              )}
            </div>

            <CrownFolioDivider tone="burgundy" className="pt-4" />

            {/* Previous / Next Subject Navigation (balanced left & right) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {prevDossier ? (
                <button
                  type="button"
                  onClick={() => handleSelectDossier(prevDossier.id)}
                  className="flex flex-col items-start rounded-[16px] border border-[#DFD6C3] bg-[#FCFBF7] p-5 text-left hover:border-[#C8A252] transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 font-serif text-xs italic text-[#7A6B4F]">
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Lecture précédente</span>
                  </span>
                  <span className="mt-1.5 font-display text-lg font-semibold text-[#141A24]">
                    {prevDossier.titre}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const summaryEl = document.getElementById('coulisses-guides-sommaire');
                    if (summaryEl) {
                      summaryEl.scrollIntoView({behavior: 'smooth', block: 'center'});
                    } else {
                      window.scrollTo({top: 0, behavior: 'smooth'});
                    }
                  }}
                  className="flex flex-col items-start rounded-[16px] border border-[#DFD6C3] bg-[#FCFBF7] p-5 text-left hover:border-[#C8A252] transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 font-serif text-xs italic text-[#7A6B4F]">
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sommaire des dossiers</span>
                  </span>
                  <span className="mt-1.5 font-display text-lg font-semibold text-[#141A24]">
                    Retour au sommaire des guides
                  </span>
                </button>
              )}

              {nextDossier ? (
                <button
                  type="button"
                  onClick={() => handleSelectDossier(nextDossier.id)}
                  className="flex flex-col items-end rounded-[16px] border border-[#DFD6C3] bg-[#FCFBF7] p-5 text-right hover:border-[#C8A252] transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 font-serif text-xs italic text-[#7A6B4F]">
                    <span>Continuer la lecture</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="mt-1.5 font-display text-lg font-semibold text-[#141A24]">
                    {nextDossier.titre}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const summaryEl = document.getElementById('coulisses-guides-sommaire');
                    if (summaryEl) {
                      summaryEl.scrollIntoView({behavior: 'smooth', block: 'center'});
                    } else {
                      window.scrollTo({top: 0, behavior: 'smooth'});
                    }
                  }}
                  className="flex flex-col items-end rounded-[16px] border border-[#DFD6C3] bg-[#FCFBF7] p-5 text-right hover:border-[#C8A252] transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 font-serif text-xs italic text-[#7A6B4F]">
                    <span>Sommaire des dossiers</span>
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="mt-1.5 font-display text-lg font-semibold text-[#141A24]">
                    Retour au sommaire des guides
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
