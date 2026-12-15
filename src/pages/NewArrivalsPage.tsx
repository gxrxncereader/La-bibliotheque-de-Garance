import React, {useMemo, useState} from 'react';
import {BookCard} from '../components/BookCard';
import {DragonCrestDivider} from '../components/ornaments/EngravedDividers';
import {MidnightArchTransition} from '../components/ornaments/MidnightArchTransition';
import {useLibrary} from '../context/LibraryContext';
import {useSEO} from '../hooks/useSEO';
import {normalizeText} from '../utils/libraryEngine';

export function NewArrivalsPage() {
  const {data, taxonomy} = useLibrary();
  const [selectedGenre, setSelectedGenre] = useState<string>('');

  useSEO({
    title: 'Derniers ajouts Fantasy & Romantasy | Pick My Next Read',
    description:
      'Découvrez les derniers romans Fantasy, Romantasy, Dark Fantasy, Cozy Fantasy et Young Adult ajoutés dans les rayonnages de Pick My Next Read.',
    path: 'nouveautes.html',
  });

  const latestBooks = useMemo(() => {
    const filtered = selectedGenre
      ? data.livres.filter(
          (l) => normalizeText(l.genrePrincipal) === normalizeText(selectedGenre),
        )
      : data.livres;

    return [...filtered].sort((a, b) =>
      (b.dateAjout || '').localeCompare(a.dateAjout || ''),
    );
  }, [data.livres, selectedGenre]);

  return (
    <div className="min-h-screen parchment-paper-surface text-[#141A24]">
      {/* Elegant Editorial Midnight Header Band with Sculpted Golden Arch */}
      <section className="midnight-header-surface relative overflow-hidden pt-12 sm:pt-16 text-[#F8F5EE]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 text-center">
          <p className="font-serif text-xs italic tracking-[0.16em] text-[#DFC07A]">
            Dernières entrées au catalogue
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EE]">
            Nouveautés{' '}
            <span className="italic font-normal text-[#DFC07A]">de la bibliothèque</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl font-serif text-sm sm:text-base text-[#EAE3D2]/85">
            Découvrez les derniers romans ajoutés aux rayonnages, présentés du plus récent
            au plus ancien.
          </p>

          <DragonCrestDivider tone="gold" className="mt-7" />

          {/* Functional Genre Filter Bar */}
          <div
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
            role="group"
            aria-label="Filtrer les nouveautés par genre"
          >
            <button
              type="button"
              onClick={() => setSelectedGenre('')}
              aria-pressed={selectedGenre === ''}
              className={`min-h-[40px] rounded-full border px-4 py-1.5 font-serif text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap ${
                selectedGenre === ''
                  ? 'border-[#DFC07A] bg-[#C8A252] text-[#0D1626] font-semibold'
                  : 'border-[#C8A252]/40 bg-[#152238]/85 text-[#EAE3D2] hover:border-[#DFC07A]'
              }`}
            >
              Tous les genres ({data.livres.length})
            </button>

            {taxonomy.genres.map((genre) => {
              const isActive =
                normalizeText(selectedGenre) === normalizeText(genre);
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setSelectedGenre(isActive ? '' : genre)}
                  aria-pressed={isActive}
                  className={`min-h-[40px] rounded-full border px-4 py-1.5 font-serif text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'border-[#DFC07A] bg-[#4E1D2B] text-[#F8F5EE]'
                      : 'border-[#C8A252]/40 bg-[#152238]/85 text-[#EAE3D2] hover:border-[#DFC07A]'
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>
        </div>
        <MidnightArchTransition bottomFill="#F8F5EE" />
      </section>

      {/* Continuous Harmonious Grid (Newest to Oldest, No Month/Year Headings or Dates) */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {latestBooks.length === 0 ? (
          <div className="folio-frame-light bg-[#FAF7F0] px-6 py-14 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#141A24]">
              Aucun ouvrage dans cette sélection
            </h2>
            <p className="mt-2 font-serif text-sm text-[#4A5362]">
              Ajoutez vos lectures depuis l’interface d’Administration ou affichez tous
              les genres.
            </p>
          </div>
        ) : (
          <div>
            {selectedGenre && (
              <div className="mb-7 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DFD6C3] pb-3">
                <p className="font-serif text-sm italic text-[#4E1D2B]">
                  Sélection : <span className="font-semibold not-italic text-[#141A24]">{selectedGenre}</span>
                </p>
                <p className="font-serif text-xs text-[#4A5362] tabular-nums">
                  {latestBooks.length}{' '}
                  {latestBooks.length > 1 ? 'ouvrages' : 'ouvrage'}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {latestBooks.map((livre) => (
                <BookCard key={livre.id} livre={livre} compact />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
