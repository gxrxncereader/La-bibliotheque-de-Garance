import React, {useState} from 'react';
import {Menu, X} from 'lucide-react';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {PageId} from '../types/library';
import {KeyAndVinesDivider} from './ornaments/EngravedDividers';

const NAV_ITEMS: {id: PageId; label: string}[] = [
  {id: 'accueil', label: 'Accueil'},
  {id: 'catalogue', label: 'Catalogue'},
  {id: 'nouveautes', label: 'Nouveautés'},
  {id: 'a-propos', label: 'À propos'},
];

export function Layout({children}: {children: React.ReactNode}) {
  const {route, navigate, hrefFor} = useRouter();
  const {data} = useLibrary();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (e: React.MouseEvent, page: PageId) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    navigate(page);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#08291D] text-[#F7F1E3]">
      {/* Top Bar: strict 3-zone contract (Wordmark — 4 concise links — 1 primary action) */}
      <header className="sticky top-0 z-40 border-b border-[#C29A45]/30 bg-[#061E15]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href={hrefFor('accueil')}
            onClick={(e) => handleNav(e, 'accueil')}
            className="font-display text-base sm:text-lg lg:text-xl font-semibold tracking-wide text-[#F7F1E3] hover:text-[#D9B96C] transition-colors whitespace-nowrap shrink-0"
          >
            La Bibliothèque de Garance
          </a>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-7 lg:gap-9"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                route.page === item.id ||
                (item.id === 'catalogue' && route.page === 'livre');
              return (
                <a
                  key={item.id}
                  href={hrefFor(item.id)}
                  onClick={(e) => handleNav(e, item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1 font-serif text-sm tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#D9B96C]'
                      : 'text-[#E9DFC9]/85 hover:text-[#F7F1E3]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#C29A45]"
                      aria-hidden="true"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (+ mobile menu toggle) */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={hrefFor('admin')}
              onClick={(e) => handleNav(e, 'admin')}
              className={`hidden md:inline-flex items-center justify-center rounded-[2px] border px-4 py-2 font-serif text-xs font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                route.page === 'admin'
                  ? 'border-[#D9B96C] bg-[#C29A45] text-[#061E15]'
                  : 'border-[#C29A45]/60 bg-[#123D2A] text-[#F7F1E3] hover:border-[#D9B96C] hover:bg-[#176B48]'
              }`}
            >
              Administration
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-[2px] border border-[#C29A45]/45 text-[#F7F1E3] hover:bg-[#123D2A] transition-colors"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navigation mobile"
            className="md:hidden border-t border-[#C29A45]/25 bg-[#061E15] px-4 py-4 space-y-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                route.page === item.id ||
                (item.id === 'catalogue' && route.page === 'livre');
              return (
                <a
                  key={item.id}
                  href={hrefFor(item.id)}
                  onClick={(e) => handleNav(e, item.id)}
                  className={`flex min-h-[44px] items-center px-3 font-serif text-base transition-colors ${
                    isActive
                      ? 'bg-[#123D2A] text-[#D9B96C] border border-[#C29A45]/35'
                      : 'text-[#E9DFC9] hover:bg-[#123D2A]/60'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <div className="pt-2">
              <a
                href={hrefFor('admin')}
                onClick={(e) => handleNav(e, 'admin')}
                className="flex min-h-[44px] items-center justify-center border border-[#C29A45]/60 bg-[#123D2A] px-4 font-serif text-sm font-medium text-[#F7F1E3]"
              >
                Administration
              </a>
            </div>
          </nav>
        )}
      </header>

      {/* Main Page Content */}
      <main className="flex-1">{children}</main>

      {/* Quiet Editorial Colophon Footer */}
      <footer className="mt-16 border-t border-[#C29A45]/30 bg-[#061E15] text-[#E9DFC9]/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <KeyAndVinesDivider className="mb-10 opacity-85" />

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:items-start">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F7F1E3]">
                La Bibliothèque de Garance
              </h2>
              <p className="mt-2.5 max-w-sm font-serif text-sm leading-relaxed text-[#E9DFC9]/75">
                Catalogue littéraire personnel consacré à la fantasy, à la romantasy et
                aux mondes imaginaires, classé par genres, tropes, univers et ambiances.
              </p>
            </div>

            <div className="md:justify-self-center">
              <h3 className="font-display text-sm font-medium tracking-wider text-[#D9B96C]">
                Navigation
              </h3>
              <ul className="mt-3 space-y-2 font-serif text-sm">
                {[...NAV_ITEMS, {id: 'admin' as PageId, label: 'Administration'}].map(
                  (item) => (
                    <li key={item.id}>
                      <a
                        href={hrefFor(item.id)}
                        onClick={(e) => handleNav(e, item.id)}
                        className="text-[#E9DFC9]/80 hover:text-[#D9B96C] transition-colors"
                      >
                        {item.label}
                      </a>
                    </li>
                  ),
                )}
              </ul>
            </div>

            <div className="md:justify-self-end">
              <h3 className="font-display text-sm font-medium tracking-wider text-[#D9B96C]">
                Suivre les lectures
              </h3>
              <p className="mt-3 font-serif text-sm text-[#E9DFC9]/75">
                Retrouvez les chroniques et lectures du moment sur Instagram :
              </p>
              <a
                href={data.aPropos.instagramUrl || 'https://www.instagram.com/gxrxnce_reader/'}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 border-b border-[#C29A45]/60 pb-0.5 font-display text-sm text-[#D9B96C] hover:text-[#F7F1E3] hover:border-[#F7F1E3] transition-colors"
              >
                {data.aPropos.instagramHandle || '@gxrxnce_reader'}
              </a>
            </div>
          </div>

          <div className="mt-10 border-t border-[#C29A45]/20 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#E9DFC9]/60">
            <p>© {new Date().getFullYear()} La Bibliothèque de Garance</p>
            <p className="tabular-nums">
              {data.livres.length} {data.livres.length > 1 ? 'ouvrages répertoriés' : 'ouvrage répertorié'}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
