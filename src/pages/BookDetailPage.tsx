import React, {useEffect, useMemo, useState} from 'react';
import {ArrowLeft} from 'lucide-react';
import {BookCard} from '../components/BookCard';
import {BookCover} from '../components/BookCover';
import {getSpicyMeta, SpicyIndicator} from '../components/SpicyIndicator';
import {
  CrownFolioDivider,
  KeyAndVinesDivider,
} from '../components/ornaments/EngravedDividers';
import {IlluminatedDropCap} from '../components/ornaments/IlluminatedDropCap';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {
  formatFrenchDate,
  formatPublicAuthor,
  getBookPublics,
  getSimilarBooks,
} from '../utils/libraryEngine';
import {
  fetchOfficialBookSummary,
  getCachedOfficialSummary,
} from '../utils/summaryLookup';

export function BookDetailPage() {
  const {data} = useLibrary();
  const {route, navigate, openCatalogueWith, hrefFor} = useRouter();

  const livre = useMemo(() => {
    if (!route.bookId) return data.livres[0] ?? null;
    return data.livres.find((item) => item.id === route.bookId) ?? null;
  }, [data.livres, route.bookId]);

  const recommendations = useMemo(() => {
    if (!livre) return [];
    return getSimilarBooks(livre, data.livres, 4);
  }, [livre, data.livres]);

  const normalizedAuthor = livre ? formatPublicAuthor(livre.auteur) : '';

  const [officialSummary, setOfficialSummary] = useState<string | null>(() =>
    livre ? getCachedOfficialSummary(livre.titre, normalizedAuthor) : null,
  );

  useEffect(() => {
    if (!livre) {
      setOfficialSummary(null);
      return;
    }

    const cached = getCachedOfficialSummary(livre.titre, normalizedAuthor);
    setOfficialSummary(cached);
    if (cached) return;

    let cancelled = false;
    fetchOfficialBookSummary(livre.titre, normalizedAuthor).then((found) => {
      if (!cancelled && found) {
        setOfficialSummary(found);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [livre?.id, livre?.titre, normalizedAuthor]);

  if (!livre) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="folio-frame-light bg-[#FAF7F0] p-10">
          <h1 className="font-display text-2xl font-semibold text-[#141A24]">
            Ouvrage introuvable
          </h1>
          <p className="mt-3 font-serif text-sm text-[#4A5362]">
            Ce livre ne figure plus dans les rayonnages ou son identifiant a été
            modifié.
          </p>
          <button
            type="button"
            onClick={() => navigate('catalogue')}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 bg-[#0D1626] px-6 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Retour au catalogue</span>
          </button>
        </div>
      </div>
    );
  }

  const publicAuthor = formatPublicAuthor(livre.auteur);
  const spicyLevel = livre.spicy ?? 0;
  const spicyMeta = getSpicyMeta(spicyLevel);
  const bookPublics = getBookPublics(livre);
  const creatures = livre.creatures ?? [];
  const geographie = livre.geographie ?? [];
  const info = livre.infosComplementaires ?? {};
  const accessionRows: {label: string; value: string}[] = [
    {label: 'Maison d’édition', value: livre.editeur},
    {label: 'Niveau Spicy', value: spicyMeta.description},
    {label: 'Ajouté le', value: formatFrenchDate(livre.dateAjout)},
    ...(info.serie ? [{label: 'Série / Saga', value: info.serie}] : []),
    ...(info.tome ? [{label: 'Volume', value: info.tome}] : []),
    ...(info.pages ? [{label: 'Pagination', value: `${info.pages} pages`}] : []),
    ...(info.anneeParution
      ? [{label: 'Parution', value: String(info.anneeParution)}]
      : []),
    ...(info.langue ? [{label: 'Langue', value: info.langue}] : []),
    ...(info.format ? [{label: 'Format', value: info.format}] : []),
    ...(info.publicCible ? [{label: 'Public', value: info.publicCible}] : []),
    ...(info.isbn ? [{label: 'ISBN', value: info.isbn}] : []),
  ];

  return (
    <div className="min-h-screen bg-[#F8F5EE] text-[#141A24]">
      {/* Breadcrumb Bar in Midnight Blue */}
      <div className="border-b border-[#C8A252]/30 bg-[#152238] text-[#EAE3D2]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center gap-2 font-serif text-xs">
          <a
            href={hrefFor('catalogue')}
            onClick={(e) => {
              e.preventDefault();
              navigate('catalogue');
            }}
            className="inline-flex items-center gap-1.5 text-[#DFC07A] hover:text-[#F8F5EE] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Catalogue</span>
          </a>
          <span aria-hidden="true" className="text-[#C8A252]/55">
            /
          </span>
          <button
            type="button"
            onClick={() => openCatalogueWith({genres: [livre.genrePrincipal]})}
            className="hover:text-[#DFC07A] transition-colors cursor-pointer"
          >
            {livre.genrePrincipal}
          </button>
          <span aria-hidden="true" className="text-[#C8A252]/55">
            /
          </span>
          <span className="text-[#F8F5EE] truncate max-w-xs sm:max-w-md">
            {livre.titre}
          </span>
        </div>
      </div>

      {/* Main Book Folio Presentation on Light Parchment */}
      <article className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Framed Book Cover & Archival Accession Sheet */}
          <div className="lg:col-span-4 space-y-6">
            <div className="mx-auto max-w-[300px] lg:max-w-none folio-frame-light bg-[#FCFBF7] p-3.5">
              <BookCover key={livre.id} livre={livre} size="lg" />
            </div>

            {/* Archival Definition List */}
            <div className="border border-[#DFD6C3] bg-[#F1ECE1] p-5">
              <h2 className="font-display text-base font-semibold text-[#141A24]">
                Notice de l’ouvrage
              </h2>
              <dl className="mt-4 divide-y divide-[#DFD6C3] text-sm">
                {accessionRows.map((row) => (
                  <div
                    key={row.label}
                    className="py-2.5 flex items-baseline justify-between gap-4"
                  >
                    <dt className="font-serif text-xs text-[#4A5362] shrink-0">
                      {row.label}
                    </dt>
                    <dd className="font-serif text-xs sm:text-sm text-right text-[#141A24] tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Right Column: Title, Author, Illuminated Summary, Interactive Taxonomy */}
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3 font-serif text-xs tracking-wide text-[#4E1D2B]">
              <button
                type="button"
                onClick={() => openCatalogueWith({genres: [livre.genrePrincipal]})}
                className="font-semibold hover:underline underline-offset-4 cursor-pointer"
              >
                {livre.genrePrincipal}
              </button>
              {bookPublics.map((pub) => (
                <React.Fragment key={pub}>
                  <span aria-hidden="true" className="text-[#C8A252]">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => openCatalogueWith({publics: [pub]})}
                    className="border border-[#152238]/30 bg-[#FCFBF7] px-2.5 py-0.5 text-[#152238] hover:border-[#152238] hover:bg-[#152238] hover:text-[#F8F5EE] transition-colors cursor-pointer"
                  >
                    {pub}
                  </button>
                </React.Fragment>
              ))}
              <span aria-hidden="true" className="text-[#C8A252]">
                ·
              </span>
              <button
                type="button"
                onClick={() => openCatalogueWith({spicy: spicyLevel})}
                title={spicyMeta.description}
                className="inline-flex items-center gap-1.5 border border-[#C8A252]/55 bg-[#FCFBF7] px-2.5 py-0.5 hover:border-[#4E1D2B] transition-colors cursor-pointer"
              >
                <SpicyIndicator
                  level={spicyLevel}
                  size="sm"
                  showLabel
                  showZero
                />
              </button>
              {livre.selection && (
                <>
                  <span aria-hidden="true" className="text-[#C8A252]">
                    ·
                  </span>
                  <span className="italic text-[#1B3B2B]">
                    Sélection de la bibliothèque
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.95rem] font-semibold leading-[1.12] text-[#141A24]">
              {livre.titre}
            </h1>

            <p className="mt-3 font-serif text-lg sm:text-xl italic text-[#4A5362]">
              par{' '}
              <button
                type="button"
                onClick={() => openCatalogueWith({recherche: publicAuthor})}
                className="not-italic font-medium text-[#152238] hover:text-[#4E1D2B] hover:underline underline-offset-4 cursor-pointer"
              >
                {publicAuthor}
              </button>
            </p>

            <KeyAndVinesDivider tone="burgundy" className="my-7" />

            {/* Illuminated Summary Sheet */}
            <section
              aria-label="Résumé du livre"
              className="folio-frame-light bg-[#FCFBF7] p-6 sm:p-9"
            >
              <h2 className="font-display text-base font-semibold italic text-[#4E1D2B]">
                Résumé
              </h2>
              <div className="mt-4 max-w-prose font-serif text-[15px] sm:text-base text-[#141A24]">
                <IlluminatedDropCap
                  variant="midnight"
                  text={
                    officialSummary ||
                    livre.resume ||
                    'Aucun résumé n’a encore été rédigé pour cet ouvrage.'
                  }
                />
              </div>
            </section>

            {/* Structured Editorial Index of Tropes, Univers, Ambiances & Tags */}
            <section
              aria-label="Classification littéraire"
              className="mt-8 border border-[#DFD6C3] bg-[#F1ECE1] p-6 sm:p-8"
            >
              <h2 className="font-display text-xl font-semibold text-[#141A24]">
                Cartographie <span className="italic font-normal text-[#1B3B2B]">du roman</span>
              </h2>
              <p className="mt-1 font-serif text-xs text-[#4A5362]">
                Cliquez sur un thème pour afficher tous les ouvrages correspondants dans
                le catalogue.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#4E1D2B]">
                    Tropes
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-serif text-sm">
                    {livre.tropes.length > 0 ? (
                      livre.tropes.map((trope, idx) => (
                        <React.Fragment key={trope}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#C8A252]">
                              ·
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openCatalogueWith({tropes: [trope]})}
                            className="text-[#141A24] hover:text-[#4E1D2B] underline decoration-[#C8A252]/65 underline-offset-4 hover:decoration-[#4E1D2B] transition-colors cursor-pointer"
                          >
                            {trope}
                          </button>
                        </React.Fragment>
                      ))
                    ) : (
                      <span className="italic text-[#4A5362]">Non renseigné</span>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-sm font-semibold text-[#1B3B2B]">
                    Ambiances
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-serif text-sm">
                    {livre.ambiances.length > 0 ? (
                      livre.ambiances.map((a, idx) => (
                        <React.Fragment key={a}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#C8A252]">
                              ·
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openCatalogueWith({ambiances: [a]})}
                            className="text-[#141A24] hover:text-[#1B3B2B] underline decoration-[#C8A252]/65 underline-offset-4 hover:decoration-[#1B3B2B] transition-colors cursor-pointer"
                          >
                            {a}
                          </button>
                        </React.Fragment>
                      ))
                    ) : (
                      <span className="italic text-[#4A5362]">Non renseigné</span>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-sm font-semibold text-[#244435]">
                    Géographie
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-serif text-sm">
                    {geographie.length > 0 ? (
                      geographie.map((geo, idx) => (
                        <React.Fragment key={geo}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#C8A252]">
                              ·
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openCatalogueWith({geographie: [geo]})}
                            className="text-[#141A24] hover:text-[#1B3B2B] underline decoration-[#C8A252]/65 underline-offset-4 hover:decoration-[#1B3B2B] transition-colors cursor-pointer"
                          >
                            {geo}
                          </button>
                        </React.Fragment>
                      ))
                    ) : (
                      <span className="italic text-[#4A5362]">Non renseigné</span>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-sm font-semibold text-[#4E1D2B]">
                    Créatures
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-serif text-sm">
                    {creatures.length > 0 ? (
                      creatures.map((creature, idx) => (
                        <React.Fragment key={creature}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#C8A252]">
                              ·
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openCatalogueWith({creatures: [creature]})}
                            className="text-[#141A24] hover:text-[#4E1D2B] underline decoration-[#C8A252]/65 underline-offset-4 hover:decoration-[#4E1D2B] transition-colors cursor-pointer"
                          >
                            {creature}
                          </button>
                        </React.Fragment>
                      ))
                    ) : (
                      <span className="italic text-[#4A5362]">Aucune créature particulière</span>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-2 border-t border-[#DFD6C3] pt-4">
                  <h3 className="font-display text-sm font-semibold text-[#152238]">
                    Mots-clés & tags
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-serif text-sm">
                    {livre.tags.length > 0 ? (
                      livre.tags.map((tag, idx) => (
                        <React.Fragment key={tag}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#C8A252]">
                              ·
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openCatalogueWith({tags: [tag]})}
                            className="text-[#2B3340] hover:text-[#1B3B2B] underline decoration-[#C8A252]/55 underline-offset-4 hover:decoration-[#1B3B2B] transition-colors cursor-pointer"
                          >
                            {tag}
                          </button>
                        </React.Fragment>
                      ))
                    ) : (
                      <span className="italic text-[#4A5362]">Aucun tag</span>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Informations complémentaires */}
            {(info.notePersonnelle || info.avertissements) && (
              <section
                aria-label="Informations complémentaires"
                className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6"
              >
                {info.notePersonnelle && (
                  <div className="border border-[#DFD6C3] bg-[#FCFBF7] p-5">
                    <h3 className="font-display text-sm font-semibold text-[#1B3B2B]">
                      Note de lecture
                    </h3>
                    <p className="mt-2 font-serif text-sm leading-relaxed text-[#2B3340]">
                      {info.notePersonnelle}
                    </p>
                  </div>
                )}

                {info.avertissements && (
                  <div className="border border-[#DFD6C3] bg-[#FCFBF7] p-5">
                    <h3 className="font-display text-sm font-semibold text-[#4E1D2B]">
                      Avertissements de contenu
                    </h3>
                    <p className="mt-2 font-serif text-sm leading-relaxed text-[#2B3340]">
                      {info.avertissements}
                    </p>
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </article>

      {/* Similar Books Recommendations */}
      {recommendations.length > 0 && (
        <section className="parchment-warm-surface border-t border-[#DFD6C3] py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <CrownFolioDivider tone="ink" className="mb-8" />
            <div className="text-center">
              <p className="font-serif text-xs italic tracking-[0.14em] text-[#4E1D2B]">
                Dans le même esprit
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-semibold text-[#141A24]">
                Recommandations <span className="italic font-normal text-[#1B3B2B]">similaires</span>
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-7 lg:grid-cols-4">
              {recommendations.map((rec) => (
                <BookCard
                  key={rec.livre.id}
                  livre={rec.livre}
                  subtitleNote={
                    rec.raisons.length > 0
                      ? `En commun : ${rec.raisons.slice(0, 2).join(' · ')}`
                      : undefined
                  }
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
