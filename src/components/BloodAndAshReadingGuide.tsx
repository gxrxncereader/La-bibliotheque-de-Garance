import React, {useMemo} from 'react';
import {ArrowUpRight, BookOpen} from 'lucide-react';
import {useRouter} from '../context/RouterContext';
import {Livre} from '../types/library';
import {
  formatPublicAuthor,
  getBookExplicitSerie,
  normalizeText,
} from '../utils/libraryEngine';

type UniverseTrack = 'blood-and-ash' | 'flesh-and-fire' | 'companion';

interface ReadingOrderEntry {
  step: number;
  titre: string;
  serieRef: string;
  track: UniverseTrack;
  note?: string;
  matchIds: string[];
  matchTitles: string[];
}

const BLOOD_AND_ASH_READING_ORDER: readonly ReadingOrderEntry[] = [
  {
    step: 1,
    titre: 'Le Sang et la Cendre',
    serieRef: 'Blood and Ash #1',
    track: 'blood-and-ash',
    matchIds: ['le-sang-et-la-cendre'],
    matchTitles: ['le sang et la cendre'],
  },
  {
    step: 2,
    titre: 'Un royaume de chair et de feu',
    serieRef: 'Blood and Ash #2',
    track: 'blood-and-ash',
    matchIds: ['un-royaume-de-chair-et-de-feu'],
    matchTitles: ['un royaume de chair et de feu'],
  },
  {
    step: 3,
    titre: 'La Couronne d’os dorés',
    serieRef: 'Blood and Ash #3',
    track: 'blood-and-ash',
    matchIds: ['la-couronne-d-os-dores'],
    matchTitles: ["la couronne d'os dores"],
  },
  {
    step: 4,
    titre: 'Une ombre dans la braise',
    serieRef: 'Flesh and Fire #1',
    track: 'flesh-and-fire',
    note: 'Introduit les Primordiaux et les origines indispensables pour la suite.',
    matchIds: ['une-ombre-dans-la-braise'],
    matchTitles: ['une ombre dans la braise'],
  },
  {
    step: 5,
    titre: 'La Guerre des deux reines',
    serieRef: 'Blood and Ash #4',
    track: 'blood-and-ash',
    matchIds: ['la-guerre-des-deux-reines'],
    matchTitles: ['la guerre des deux reines'],
  },
  {
    step: 6,
    titre: 'Une lumière dans la flamme',
    serieRef: 'Flesh and Fire #2',
    track: 'flesh-and-fire',
    matchIds: ['une-lumiere-dans-la-flamme'],
    matchTitles: ['une lumiere dans la flamme'],
  },
  {
    step: 7,
    titre: 'Une âme de sang et de cendre',
    serieRef: 'Blood and Ash #5',
    track: 'blood-and-ash',
    note: 'Reprend principalement le tome 1 du point de vue de Casteel, avec des scènes inédites et des chapitres au présent à la fin.',
    matchIds: ['une-ame-de-cendre-et-de-sang', 'une-ame-de-sang-et-de-cendre'],
    matchTitles: ['une ame de cendre et de sang', 'une ame de sang et de cendre'],
  },
  {
    step: 8,
    titre: 'Un feu dans la chair',
    serieRef: 'Flesh and Fire #3',
    track: 'flesh-and-fire',
    matchIds: ['un-feu-dans-la-chair'],
    matchTitles: ['un feu dans la chair'],
  },
  {
    step: 9,
    titre: 'Mémoires de la chair et du sang',
    serieRef: 'Visions of Flesh and Blood',
    track: 'companion',
    note: 'Guide de l’univers et bonus : facultatif ou à lire impérativement après Un feu dans la chair pour éviter les spoilers.',
    matchIds: ['le-sang-et-la-cendre-tome-5-5-memoires-de-la-chair-et-du-sang'],
    matchTitles: [
      'memoires de la chair et du sang',
      'le sang et la cendre, tome 5.5 : memoires de la chair et du sang',
    ],
  },
  {
    step: 10,
    titre: 'Née du sang et de la cendre',
    serieRef: 'Flesh and Fire #4',
    track: 'flesh-and-fire',
    note: 'Clôture de la série préquel, avant la suite de la saga principale.',
    matchIds: ['nee-du-sang-et-de-la-cendre'],
    matchTitles: ['nee du sang et de la cendre'],
  },
];

const UNIVERSE_SERIES_KEYS = new Set([
  'le sang et la cendre',
  'blood and ash',
  'la chair et le feu',
  'flesh and fire',
]);

const KNOWN_UNIVERSE_IDS = new Set(
  BLOOD_AND_ASH_READING_ORDER.flatMap((entry) => entry.matchIds),
);

const KNOWN_UNIVERSE_TITLES = new Set(
  BLOOD_AND_ASH_READING_ORDER.flatMap((entry) => entry.matchTitles),
);

/**
 * Returns true if the given book belongs to Jennifer L. Armentrout's
 * Blood and Ash (Le Sang et la Cendre) or Flesh and Fire (La Chair et le Feu) universe.
 */
export function isBloodAndAshUniverseBook(livre: Livre): boolean {
  const authorNorm = normalizeText(formatPublicAuthor(livre.auteur));
  if (!authorNorm.includes('armentrout')) return false;

  if (KNOWN_UNIVERSE_IDS.has(livre.id)) return true;

  const explicitSerie = getBookExplicitSerie(livre);
  if (explicitSerie && UNIVERSE_SERIES_KEYS.has(normalizeText(explicitSerie))) {
    return true;
  }

  if (livre.univers && UNIVERSE_SERIES_KEYS.has(normalizeText(livre.univers))) {
    return true;
  }

  const titleNorm = normalizeText(livre.titre);
  if (KNOWN_UNIVERSE_TITLES.has(titleNorm)) return true;
  for (const knownTitle of KNOWN_UNIVERSE_TITLES) {
    if (titleNorm.includes(knownTitle)) return true;
  }

  return false;
}

function resolveCatalogBook(
  entry: ReadingOrderEntry,
  allBooks: Livre[],
): Livre | null {
  for (const id of entry.matchIds) {
    const byId = allBooks.find((b) => b.id === id);
    if (byId) return byId;
  }

  for (const book of allBooks) {
    const authorNorm = normalizeText(formatPublicAuthor(book.auteur));
    if (!authorNorm.includes('armentrout')) continue;
    const titleNorm = normalizeText(book.titre);
    if (entry.matchTitles.some((t) => titleNorm === t || titleNorm.includes(t))) {
      return book;
    }
  }

  return null;
}

function getTrackLabel(track: UniverseTrack): string {
  switch (track) {
    case 'blood-and-ash':
      return 'Saga principale';
    case 'flesh-and-fire':
      return 'Préquel';
    case 'companion':
      return 'Guide & Bonus';
  }
}

interface BloodAndAshReadingGuideProps {
  currentBook: Livre;
  allBooks: Livre[];
}

export function BloodAndAshReadingGuide({
  currentBook,
  allBooks,
}: BloodAndAshReadingGuideProps) {
  const {openBook, hrefFor} = useRouter();

  const resolvedEntries = useMemo(
    () =>
      BLOOD_AND_ASH_READING_ORDER.map((entry) => ({
        entry,
        matchedBook: resolveCatalogBook(entry, allBooks),
      })),
    [allBooks],
  );

  return (
    <section
      aria-labelledby="blood-and-ash-guide-title"
      className="parchment-warm-surface border-t border-[#DFD6C3] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="folio-frame-light bg-[#FCFBF7] p-6 sm:p-10">
          {/* Editorial Header */}
          <div className="border-b border-[#DFD6C3] pb-6">
            <p className="inline-flex items-center gap-2 font-serif text-xs italic tracking-[0.14em] text-[#4E1D2B]">
              <BookOpen className="h-3.5 w-3.5 text-[#C8A252]" aria-hidden="true" />
              <span>Guide de lecture · Univers de Jennifer L. Armentrout</span>
            </p>
            <h2
              id="blood-and-ash-guide-title"
              className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#141A24] text-balance"
            >
              L’ordre de lecture recommandé par l’autrice{' '}
              <span className="italic font-normal text-[#4E1D2B]">
                (lecture entrelacée)
              </span>
            </h2>
            <p className="mt-3 max-w-3xl font-serif text-sm sm:text-[15px] leading-relaxed text-[#2B3340]">
              Cet univers réunit deux séries parallèles qui s’entrecroisent étroitement :
              la saga principale{' '}
              <strong className="font-semibold text-[#4E1D2B]">
                Le Sang et la Cendre
              </strong>{' '}
              (<em>Blood and Ash</em>) et sa série préquel{' '}
              <strong className="font-semibold text-[#1B3B2B]">
                La Chair et le Feu
              </strong>{' '}
              (<em>Flesh and Fire</em>). Pour éviter tout spoiler majeur et comprendre
              pleinement l’arrivée des Primordiaux, il est recommandé de les lire en
              alternance dans cet ordre précis :
            </p>

            {/* Discreet Typographic Legend */}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-serif text-xs text-[#4A5362]">
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rotate-45 bg-[#4E1D2B]"
                />
                <span>Le Sang et la Cendre (saga principale)</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rotate-45 bg-[#1B3B2B]"
                />
                <span>La Chair et le Feu (préquel)</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rotate-45 bg-[#C8A252]"
                />
                <span>Guide de l’univers & bonus</span>
              </span>
            </div>
          </div>

          {/* Intertwined 10-Step Reading Order List */}
          <ol className="mt-2 divide-y divide-[#DFD6C3]">
            {resolvedEntries.map(({entry, matchedBook}) => {
              const isCurrent =
                matchedBook !== null && matchedBook.id === currentBook.id;

              const trackTextColor = isCurrent
                ? 'text-[#DFC07A]'
                : entry.track === 'blood-and-ash'
                  ? 'text-[#4E1D2B]'
                  : entry.track === 'flesh-and-fire'
                    ? 'text-[#1B3B2B]'
                    : 'text-[#7A6B4F]';

              const trackDiamondColor = isCurrent
                ? 'bg-[#DFC07A]'
                : entry.track === 'blood-and-ash'
                  ? 'bg-[#4E1D2B]'
                  : entry.track === 'flesh-and-fire'
                    ? 'bg-[#1B3B2B]'
                    : 'bg-[#C8A252]';

              const stepLabel = String(entry.step).padStart(2, '0');

              const rowInner = (
                <div className="flex items-start gap-4 sm:gap-5">
                  {/* Editorial Tabular Index */}
                  <span
                    className={`mt-0.5 font-display text-lg sm:text-xl font-semibold tabular-nums shrink-0 w-7 ${
                      isCurrent ? 'text-[#DFC07A]' : 'text-[#7A6B4F]'
                    }`}
                  >
                    {stepLabel}.
                  </span>

                  {/* Book Title, Series Reference & Editorial Note */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      <span
                        className={`font-display text-base sm:text-lg font-semibold leading-snug ${
                          isCurrent
                            ? 'text-[#F8F5EE]'
                            : matchedBook
                              ? 'text-[#141A24] group-hover:text-[#4E1D2B] transition-colors'
                              : 'text-[#141A24]'
                        }`}
                      >
                        {entry.titre}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 font-serif text-xs ${trackTextColor}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rotate-45 shrink-0 ${trackDiamondColor}`}
                        />
                        <span>{entry.serieRef}</span>
                        <span aria-hidden="true" className="opacity-60">
                          ·
                        </span>
                        <span className="italic">{getTrackLabel(entry.track)}</span>
                      </span>

                      {isCurrent && (
                        <span className="font-serif text-xs font-medium italic text-[#DFC07A]">
                          — Tome en cours de consultation
                        </span>
                      )}
                    </div>

                    {entry.note && (
                      <p
                        className={`mt-1.5 font-serif text-xs sm:text-sm leading-relaxed ${
                          isCurrent ? 'text-[#EAE3D2]/90' : 'text-[#4A5362]'
                        }`}
                      >
                        {entry.note}
                      </p>
                    )}
                  </div>

                  {/* Interactive Navigation Affordance */}
                  {!isCurrent && matchedBook && (
                    <span className="mt-1 inline-flex items-center gap-1 font-serif text-xs text-[#7A6B4F] group-hover:text-[#4E1D2B] transition-colors shrink-0 whitespace-nowrap">
                      <span className="hidden sm:inline">Voir la fiche</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  )}
                </div>
              );

              if (isCurrent) {
                return (
                  <li
                    key={entry.step}
                    aria-current="page"
                    className="my-1 rounded-[8px] border border-[#C8A252]/70 bg-[#0D1626] px-4 py-4 sm:px-5"
                  >
                    {rowInner}
                  </li>
                );
              }

              if (matchedBook) {
                return (
                  <li key={entry.step}>
                    <a
                      href={hrefFor('livre', matchedBook.id)}
                      onClick={(e) => {
                        e.preventDefault();
                        openBook(matchedBook.id);
                      }}
                      className="group block px-3 py-3.5 sm:px-4 transition-colors hover:bg-[#F4EFE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A252]"
                    >
                      {rowInner}
                    </a>
                  </li>
                );
              }

              return (
                <li key={entry.step} className="px-3 py-3.5 sm:px-4">
                  {rowInner}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
