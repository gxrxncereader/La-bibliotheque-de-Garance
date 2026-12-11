import React, {useMemo, useState} from 'react';
import {BookCard} from '../components/BookCard';
import {
  DragonCrestDivider,
  KeyAndVinesDivider,
} from '../components/ornaments/EngravedDividers';
import {useLibrary} from '../context/LibraryContext';
import {Livre} from '../types/library';
import {formatMonthYear, normalizeText} from '../utils/libraryEngine';

export function NewArrivalsPage() {
  const {data, taxonomy} = useLibrary();
  const [selectedGenre, setSelectedGenre] = useState<string>('');

  const chronologicalBooks = useMemo(() => {
    const filtered = selectedGenre
      ? data.livres.filter(
          (l) => normalizeText(l.genrePrincipal) === normalizeText(selectedGenre),
        )
      : data.livres;

    return [...filtered].sort((a, b) =>
      (b.dateAjout || '').localeCompare(a.dateAjout || ''),
    );
  }, [data.livres, selectedGenre]);

  const groupedByMonth = useMemo(() => {
    const groups: {monthLabel: string; livres: Livre[]}[] = [];
    const indexByLabel = new Map<string, number>();

    for (const livre of chronologicalBooks) {
      const label = formatMonthYear(livre.dateAjout);
      const existingIdx = indexByLabel.get(label);
      if (existingIdx !== undefined) {
        groups[existingIdx].livres.push(livre);
      } else {
        indexByLabel.set(label, groups.length);
        groups.push({monthLabel: label, livres: [livre]});
      }
    }
    return groups;
  }, [chronologicalBooks]);

  return (
    <div className="min-h-screen">
      {/* Header Band */}
      <section className="border-b border-[#C29A45]/25 bg-gradient-to-b from-[#061E15] to-[#0D3424] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-serif text-xs tracking-[0.22em] text-[#D9B96C]">
            Registre chronologique
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F7F1E3]">
            Nouveautés de la bibliothèque
          </h1>
          <p className="mx-auto mt-3 max-w-2xl font-serif text-sm sm:text-base text-[#E9DFC9]/80">
            Retrouvez les derniers ouvrages ajoutés au catalogue, classés du plus récent
            au plus ancien.
          </p>

          <DragonCrestDivider className="mt-7" />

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
              className={`min-h-[40px] border px-4 py-1.5 font-serif text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap ${
                selectedGenre === ''
                  ? 'border-[#D9B96C] bg-[#C29A45] text-[#061E15] font-medium'
                  : 'border-[#C29A45]/35 bg-[#08291D]/80 text-[#E9DFC9] hover:border-[#D9B96C]'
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
                  className={`min-h-[40px] border px-4 py-1.5 font-serif text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'border-[#D9B96C] bg-[#176B48] text-[#F7F1E3]'
                      : 'border-[#C29A45]/35 bg-[#08291D]/80 text-[#E9DFC9] hover:border-[#D9B96C]'
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Chronological Ledger */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {groupedByMonth.length === 0 ? (
          <div className="folio-frame bg-[#0A2E20] px-6 py-14 text-center">
            <h2 className="font-display text-xl font-medium text-[#F7F1E3]">
              Aucun ouvrage dans cette sélection
            </h2>
            <p className="mt-2 font-serif text-sm text-[#E9DFC9]/75">
              Ajoutez vos lectures depuis l’interface d’Administration ou affichez tous
              les genres.
            </p>
          </div>
        ) : (
          <div className="space-y-16">
            {groupedByMonth.map((group, index) => (
              <div key={group.monthLabel}>
                {index > 0 && <KeyAndVinesDivider className="mb-12 opacity-70" />}

                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#C29A45]/30 pb-3">
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F7F1E3]">
                    {group.monthLabel}
                  </h2>
                  <p className="font-serif text-xs text-[#D9B96C] tabular-nums">
                    {group.livres.length}{' '}
                    {group.livres.length > 1 ? 'entrées' : 'entrée'}
                  </p>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 sm:gap-x-7">
                  {group.livres.map((livre) => (
                    <BookCard key={livre.id} livre={livre} showDate />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
