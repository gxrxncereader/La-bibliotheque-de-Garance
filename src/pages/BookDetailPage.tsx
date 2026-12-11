import React, {useMemo} from 'react';
import {ArrowLeft} from 'lucide-react';
import {BookCard} from '../components/BookCard';
import {BookCover} from '../components/BookCover';
import {
  CrownFolioDivider,
  KeyAndVinesDivider,
} from '../components/ornaments/EngravedDividers';
import {IlluminatedDropCap} from '../components/ornaments/IlluminatedDropCap';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {formatFrenchDate, getSimilarBooks} from '../utils/libraryEngine';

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

  if (!livre) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="folio-frame bg-[#0A2E20] p-10">
          <h1 className="font-display text-2xl font-semibold text-[#F7F1E3]">
            Ouvrage introuvable
          </h1>
          <p className="mt-3 font-serif text-sm text-[#E9DFC9]/80">
            Ce livre ne figure plus dans les rayonnages ou son identifiant a été
            modifié.
          </p>
          <button
            type="button"
            onClick={() => navigate('catalogue')}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 bg-[#C29A45] px-6 py-2.5 font-display text-xs font-semibold tracking-wider text-[#061E15] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Retour au catalogue</span>
          </button>
        </div>
      </div>
    );
  }

  const info = livre.infosComplementaires ?? {};
  const accessionRows: {label: string; value: string}[] = [
    {label: 'Maison d’édition', value: livre.editeur},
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
    <div className="min-h-screen">
      {/* Breadcrumb Bar */}
      <div className="border-b border-[#C29A45]/20 bg-[#061E15]/85">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center gap-2 font-serif text-xs text-[#E9DFC9]/75">
          <a
            href={hrefFor('catalogue')}
            onClick={(e) => {
              e.preventDefault();
              navigate('catalogue');
            }}
            className="inline-flex items-center gap-1.5 text-[#D9B96C] hover:text-[#F7F1E3] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Catalogue</span>
          </a>
          <span aria-hidden="true" className="text-[#C29A45]/50">
            /
          </span>
          <button
            type="button"
            onClick={() => openCatalogueWith({genre: livre.genrePrincipal})}
            className="hover:text-[#D9B96C] transition-colors cursor-pointer"
          >
            {livre.genrePrincipal}
          </button>
          <span aria-hidden="true" className="text-[#C29A45]/50">
            /
          </span>
          <span className="text-[#F7F1E3] truncate max-w-xs sm:max-w-md">
            {livre.titre}
          </span>
        </div>
      </div>

      {/* Main Book Folio Presentation */}
      <article className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Framed Book Cover & Archival Accession Sheet */}
          <div className="lg:col-span-4 space-y-6">
            <div className="mx-auto max-w-[300px] lg:max-w-none folio-frame bg-[#061E15] p-3.5">
              <BookCover livre={livre} size="lg" />
            </div>

            {/* Archival Definition List */}
            <div className="border border-[#C29A45]/30 bg-[#0A2E20]/85 p-5">
              <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-[#D9B96C]">
                Notice de l’ouvrage
              </h2>
              <dl className="mt-4 divide-y divide-[#C29A45]/18 text-sm">
                {accessionRows.map((row) => (
                  <div
                    key={row.label}
                    className="py-2.5 flex items-baseline justify-between gap-4"
                  >
                    <dt className="font-serif text-xs text-[#E9DFC9]/65 shrink-0">
                      {row.label}
                    </dt>
                    <dd className="font-serif text-xs sm:text-sm text-right text-[#F7F1E3] tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Right Column: Title, Author, Illuminated Summary, Interactive Taxonomy */}
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3 font-serif text-xs tracking-[0.18em] text-[#D9B96C]">
              <button
                type="button"
                onClick={() => openCatalogueWith({genre: livre.genrePrincipal})}
                className="hover:underline underline-offset-4 cursor-pointer"
              >
                {livre.genrePrincipal}
              </button>
              {livre.selection && (
                <>
                  <span aria-hidden="true" className="text-[#C29A45]/60">
                    ·
                  </span>
                  <span className="text-[#E9DFC9]">Sélection de la bibliothèque</span>
                </>
              )}
              {livre.exemple && (
                <>
                  <span aria-hidden="true" className="text-[#C29A45]/60">
                    ·
                  </span>
                  <span className="italic text-[#E9DFC9]/75">
                    Fiche fictive d’exemple
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold leading-[1.15] text-[#F7F1E3]">
              {livre.titre}
            </h1>

            <p className="mt-3 font-serif text-lg sm:text-xl italic text-[#E9DFC9]/90">
              par{' '}
              <button
                type="button"
                onClick={() =>
                  openCatalogueWith({
                    recherche: livre.auteur.replace(/\s*\(Exemple\)\s*/i, ''),
                  })
                }
                className="not-italic text-[#D9B96C] hover:text-[#F7F1E3] hover:underline underline-offset-4 cursor-pointer"
              >
                {livre.auteur}
              </button>
            </p>

            <KeyAndVinesDivider className="my-7" />

            {/* Illuminated Vellum Summary Folio */}
            <section
              aria-label="Résumé du livre"
              className="vellum-folio-surface border border-[#C29A45]/75 p-6 sm:p-9 shadow-[0_18px_45px_-22px_rgba(0,0,0,0.75)]"
            >
              <h2 className="font-display text-xs font-semibold tracking-[0.2em] text-[#176B48]">
                Résumé
              </h2>
              <div className="mt-4 max-w-prose font-serif text-[15px] sm:text-base text-[#08291D]">
                <IlluminatedDropCap
                  variant="vellum"
                  text={
                    livre.resume ||
                    'Aucun résumé n’a encore été rédigé pour cet ouvrage.'
                  }
                />
              </div>
            </section>

            {/* Structured Editorial Index of Tropes, Univers, Ambiances & Tags */}
            <section
              aria-label="Classification littéraire"
              className="mt-8 border border-[#C29A45]/30 bg-[#123D2A]/75 p-6 sm:p-8"
            >
              <h2 className="font-display text-sm font-semibold tracking-[0.16em] text-[#D9B96C]">
                Cartographie du roman
              </h2>
              <p className="mt-1 font-serif text-xs text-[#E9DFC9]/70">
                Cliquez sur un thème pour afficher tous les ouvrages correspondants dans
                le catalogue.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Tropes */}
                <div>
                  <h3 className="font-display text-xs tracking-widest text-[#C29A45]">
                    Tropes
                  </h3>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-serif text-sm">
                    {livre.tropes.length > 0 ? (
                      livre.tropes.map((trope, idx) => (
                        <React.Fragment key={trope}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#C29A45]/50">
                              ·
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openCatalogueWith({tropes: [trope]})}
                            className="text-[#F7F1E3] hover:text-[#D9B96C] underline decoration-[#C29A45]/40 underline-offset-4 hover:decoration-[#D9B96C] transition-colors cursor-pointer"
                          >
                            {trope}
                          </button>
                        </React.Fragment>
                      ))
                    ) : (
                      <span className="italic text-[#E9DFC9]/55">Non renseigné</span>
                    )}
                  </div>
                </div>

                {/* Univers */}
                <div>
                  <h3 className="font-display text-xs tracking-widest text-[#C29A45]">
                    Univers
                  </h3>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-serif text-sm">
                    {livre.univers.length > 0 ? (
                      livre.univers.map((u, idx) => (
                        <React.Fragment key={u}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#C29A45]/50">
                              ·
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openCatalogueWith({univers: [u]})}
                            className="text-[#F7F1E3] hover:text-[#D9B96C] underline decoration-[#C29A45]/40 underline-offset-4 hover:decoration-[#D9B96C] transition-colors cursor-pointer"
                          >
                            {u}
                          </button>
                        </React.Fragment>
                      ))
                    ) : (
                      <span className="italic text-[#E9DFC9]/55">Non renseigné</span>
                    )}
                  </div>
                </div>

                {/* Ambiances */}
                <div>
                  <h3 className="font-display text-xs tracking-widest text-[#C29A45]">
                    Ambiances
                  </h3>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-serif text-sm">
                    {livre.ambiances.length > 0 ? (
                      livre.ambiances.map((a, idx) => (
                        <React.Fragment key={a}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#C29A45]/50">
                              ·
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openCatalogueWith({ambiances: [a]})}
                            className="text-[#F7F1E3] hover:text-[#D9B96C] underline decoration-[#C29A45]/40 underline-offset-4 hover:decoration-[#D9B96C] transition-colors cursor-pointer"
                          >
                            {a}
                          </button>
                        </React.Fragment>
                      ))
                    ) : (
                      <span className="italic text-[#E9DFC9]/55">Non renseigné</span>
                    )}
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <h3 className="font-display text-xs tracking-widest text-[#C29A45]">
                    Mots-clés & tags
                  </h3>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-serif text-sm">
                    {livre.tags.length > 0 ? (
                      livre.tags.map((tag, idx) => (
                        <React.Fragment key={tag}>
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#C29A45]/50">
                              ·
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openCatalogueWith({tags: [tag]})}
                            className="text-[#E9DFC9] hover:text-[#D9B96C] underline decoration-[#C29A45]/35 underline-offset-4 hover:decoration-[#D9B96C] transition-colors cursor-pointer"
                          >
                            {tag}
                          </button>
                        </React.Fragment>
                      ))
                    ) : (
                      <span className="italic text-[#E9DFC9]/55">Aucun tag</span>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Informations complémentaires : Note personnelle & Avertissements */}
            {(info.notePersonnelle || info.avertissements) && (
              <section
                aria-label="Informations complémentaires"
                className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6"
              >
                {info.notePersonnelle && (
                  <div className="border border-[#C29A45]/30 bg-[#0A2E20]/85 p-5">
                    <h3 className="font-display text-xs tracking-widest text-[#D9B96C]">
                      Note de lecture
                    </h3>
                    <p className="mt-2.5 font-serif text-sm leading-relaxed text-[#E9DFC9]/90">
                      {info.notePersonnelle}
                    </p>
                  </div>
                )}

                {info.avertissements && (
                  <div className="border border-[#C29A45]/30 bg-[#0A2E20]/85 p-5">
                    <h3 className="font-display text-xs tracking-widest text-[#D9B96C]">
                      Avertissements de contenu
                    </h3>
                    <p className="mt-2.5 font-serif text-sm leading-relaxed text-[#E9DFC9]/90">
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
        <section className="forest-velvet-surface border-t border-[#C29A45]/25 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <CrownFolioDivider className="mb-8" />
            <div className="text-center">
              <p className="font-serif text-xs tracking-[0.2em] text-[#D9B96C]">
                Dans le même esprit
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#F7F1E3]">
                Recommandations similaires
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-7 lg:grid-cols-4">
              {recommendations.map((rec) => (
                <BookCard
                  key={rec.livre.id}
                  livre={rec.livre}
                  subtitleNote={
                    rec.raisons.length > 0
                      ? `En commun : ${rec.raisons.join(' · ')}`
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
