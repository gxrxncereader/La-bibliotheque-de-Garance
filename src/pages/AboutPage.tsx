import React, {useState} from 'react';
import {ArrowRight, Edit3} from 'lucide-react';
import {
  CrownFolioDivider,
  KeyAndVinesDivider,
} from '../components/ornaments/EngravedDividers';
import {IlluminatedDropCap} from '../components/ornaments/IlluminatedDropCap';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';

export function AboutPage() {
  const {data} = useLibrary();
  const {navigate, hrefFor} = useRouter();
  const [portraitFailed, setPortraitFailed] = useState(false);

  const apropos = data.aPropos;
  const hasPortrait = Boolean(apropos.portraitUrl?.trim()) && !portraitFailed;

  return (
    <div className="min-h-screen">
      {/* Header Band */}
      <section className="border-b border-[#C29A45]/25 bg-gradient-to-b from-[#061E15] to-[#0D3424] py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-serif text-xs tracking-[0.22em] text-[#D9B96C]">
            L’histoire du lieu
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F7F1E3]">
            À propos de La Bibliothèque de Garance
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-serif text-base text-[#E9DFC9]/85">
            {apropos.sousTitre ||
              'Un catalogue littéraire personnel consacré aux romans fantasy.'}
          </p>
          <CrownFolioDivider className="mt-7" />
        </div>
      </section>

      {/* Main Content: Portrait Frame + Customizable Editorial Zones */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Engraved Portrait Medallion Slot + Instagram */}
          <div className="lg:col-span-4 space-y-6">
            <div className="folio-frame bg-[#0A2E20] p-6 text-center">
              <div className="relative mx-auto aspect-[3/4] w-full max-w-[280px] overflow-hidden border border-[#C29A45]/50 bg-[#061E15]">
                {hasPortrait ? (
                  <img
                    src={apropos.portraitUrl}
                    alt="Portrait de la créatrice de La Bibliothèque de Garance"
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                    {/* Bespoke Ornamental Cameo Frame (no fictional portrait or silhouette) */}
                    <svg
                      viewBox="0 0 180 220"
                      fill="none"
                      className="w-36 h-auto mb-4"
                      aria-hidden="true"
                    >
                      <ellipse
                        cx="90"
                        cy="108"
                        rx="66"
                        ry="86"
                        stroke="#C29A45"
                        strokeWidth="1.2"
                      />
                      <ellipse
                        cx="90"
                        cy="108"
                        rx="58"
                        ry="78"
                        stroke="#C29A45"
                        strokeOpacity="0.45"
                        strokeWidth="0.75"
                        strokeDasharray="3 3"
                      />
                      {/* Engraved crown & botanical garland */}
                      <path
                        d="M72 22L69 12L80 17L90 7L100 17L111 12L108 22H72Z"
                        stroke="#D9B96C"
                        strokeWidth="1.15"
                        fill="#C29A45"
                        fillOpacity="0.15"
                      />
                      {/* Open book crest inside medallion */}
                      <path
                        d="M90 96C80 91 67 91 58 96V124C67 119 80 119 90 124C100 119 113 119 122 124V96C113 91 100 91 90 96Z"
                        stroke="#D9B96C"
                        strokeWidth="1.2"
                        fill="#176B48"
                        fillOpacity="0.22"
                      />
                      <path d="M90 96V124" stroke="#D9B96C" strokeWidth="1" />
                      {/* Star above book */}
                      <path
                        d="M90 72L92.5 78.5L99 81L92.5 83.5L90 90L87.5 83.5L81 81L87.5 78.5L90 72Z"
                        fill="#D9B96C"
                        fillOpacity="0.8"
                      />
                      <path
                        d="M52 174C68 190 112 190 128 174"
                        stroke="#C29A45"
                        strokeWidth="0.95"
                      />
                    </svg>
                    <p className="font-display text-xs tracking-wider text-[#D9B96C]">
                      Emplacement portrait
                    </p>
                    <p className="mt-2 font-serif text-xs leading-relaxed text-[#E9DFC9]/70">
                      Ajoutez ultérieurement votre photo depuis l’onglet « Page À propos
                      » de l’Administration.
                    </p>
                  </div>
                )}
              </div>

              {apropos.portraitLegende && (
                <p className="mt-4 font-serif text-xs italic text-[#E9DFC9]/75">
                  {apropos.portraitLegende}
                </p>
              )}
            </div>

            {/* Instagram & Customization Quick Actions */}
            <div className="border border-[#C29A45]/30 bg-[#123D2A]/85 p-6 space-y-5">
              <div>
                <h2 className="font-display text-sm font-semibold tracking-wider text-[#D9B96C]">
                  Retrouver Garance
                </h2>
                <p className="mt-2 font-serif text-sm text-[#E9DFC9]/85">
                  Échangez autour de vos lectures fantasy et découvrez les nouveautés
                  sur Instagram :
                </p>
                <a
                  href={
                    apropos.instagramUrl ||
                    'https://www.instagram.com/gxrxnce_reader/'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#D9B96C] bg-[#08291D] px-4 py-2.5 font-display text-xs font-semibold tracking-wider text-[#D9B96C] hover:bg-[#C29A45] hover:text-[#061E15] transition-colors"
                >
                  <span>{apropos.instagramHandle || '@gxrxnce_reader'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="border-t border-[#C29A45]/20 pt-5">
                <p className="font-serif text-xs text-[#E9DFC9]/70">
                  Vous êtes la créatrice du site ? Personnalisez librement ces textes et
                  ajoutez votre portrait sans toucher au code.
                </p>
                <a
                  href={hrefFor('admin')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('admin');
                  }}
                  className="mt-3 inline-flex items-center gap-2 font-serif text-xs text-[#D9B96C] hover:text-[#F7F1E3] underline underline-offset-4"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Personnaliser cette page dans l’Administration</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Illuminated Manuscript Customizable Chapters */}
          <div className="lg:col-span-8 space-y-8">
            <article className="vellum-folio-surface border-2 border-[#C29A45]/75 p-7 sm:p-11 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]">
              <p className="font-serif text-xs tracking-[0.18em] text-[#176B48]">
                Chapitre I · Origine du projet
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#08291D]">
                L’histoire de la bibliothèque
              </h2>
              <div className="mt-6 max-w-prose font-serif text-[15px] sm:text-base text-[#08291D]">
                <IlluminatedDropCap
                  variant="vellum"
                  text={apropos.histoireProjet}
                />
              </div>

              <KeyAndVinesDivider tone="forest" className="my-9 opacity-60" />

              <p className="font-serif text-xs tracking-[0.18em] text-[#176B48]">
                Chapitre II · La créatrice
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-[#08291D]">
                À propos de Garance
              </h2>
              <p className="mt-4 max-w-prose font-serif text-[15px] sm:text-base leading-[1.82] text-[#123D2A] whitespace-pre-line">
                {apropos.quiSuisJe}
              </p>
            </article>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="folio-frame bg-[#123D2A]/85 p-6 sm:p-7">
                <p className="font-serif text-xs tracking-[0.18em] text-[#D9B96C]">
                  Chapitre III
                </p>
                <h2 className="mt-2 font-display text-xl font-semibold text-[#F7F1E3]">
                  Univers de prédilection
                </h2>
                <p className="mt-3.5 font-serif text-sm leading-relaxed text-[#E9DFC9]/90 whitespace-pre-line">
                  {apropos.universDePredilection}
                </p>
              </div>

              <div className="folio-frame bg-[#0A2E20]/95 p-6 sm:p-7">
                <p className="font-serif text-xs tracking-[0.18em] text-[#D9B96C]">
                  Chapitre IV
                </p>
                <h2 className="mt-2 font-display text-xl font-semibold text-[#F7F1E3]">
                  Le mot de la créatrice
                </h2>
                <p className="mt-3.5 font-serif text-sm italic leading-relaxed text-[#E9DFC9]/90 whitespace-pre-line">
                  {apropos.noteDeGarance}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
