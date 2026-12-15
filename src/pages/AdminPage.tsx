import React, {useMemo, useState} from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Check,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Feather,
  FileSpreadsheet,
  FileText,
  KeyRound,
  Layers,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {BookCover} from '../components/BookCover';
import {SpicyIndicator} from '../components/SpicyIndicator';
import {WaxSealHeartIcon} from '../components/WaxSealBadge';
import {BookFormModal} from '../components/admin/BookFormModal';
import {DossierFormModal} from '../components/admin/DossierFormModal';
import {PublisherFormModal} from '../components/admin/PublisherFormModal';
import {KeyAndVinesDivider} from '../components/ornaments/EngravedDividers';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {useSEO} from '../hooks/useSEO';
import {DEFAULT_DOSSIERS} from '../data/defaultDossiers';
import {
  countBooksForPublisher,
  DEFAULT_PUBLISHERS,
  getPublisherMatchTerms,
  PUBLISHER_CATEGORIES,
} from '../data/defaultPublishers';
import {
  ContenuAPropos,
  DossierEditorial,
  Livre,
  MaisonEdition,
  TaxonomyKey,
} from '../types/library';
import {clearAllCoverCache} from '../utils/coverLookup';
import {
  createCsvTemplate,
  exportBooksToCsv,
  getBookGenres,
  getBookPublics,
  importBooksFromCsv,
  matchesSearch,
  normalizeText,
  triggerFileDownload,
  validateImportedJson,
} from '../utils/libraryEngine';

type AdminTab =
  | 'livres'
  | 'editeurs'
  | 'dossiers'
  | 'categories'
  | 'import-export'
  | 'a-propos';

// Mot de passe d'accès à l'interface d'administration (modifiez la valeur ci-dessous)
const ADMIN_PASSWORD = 'Garance2026!';
const ADMIN_SESSION_KEY = 'pmnr_admin_unlocked_v1';

function readAdminSessionUnlocked(): boolean {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

const TAXONOMY_META: {key: TaxonomyKey; label: string; singular: string}[] = [
  {key: 'genres', label: 'Genres', singular: 'un genre'},
  {key: 'publics', label: 'Public', singular: 'un public'},
  {key: 'tropes', label: 'Tropes', singular: 'un trope'},
  {key: 'ambiances', label: 'Ambiances', singular: 'une ambiance'},
  {key: 'geographie', label: 'Géographie', singular: 'une géographie'},
  {key: 'creatures', label: 'Créatures', singular: 'une créature'},
  {key: 'tags', label: 'Tags', singular: 'un tag'},
];

export function AdminPage() {
  useSEO({
    title: 'Administration — Pick My Next Read',
    description: "Espace d'administration du catalogue Pick My Next Read.",
    path: 'admin.html',
    robots: 'noindex, nofollow',
  });

  const {
    data,
    taxonomy,
    maisonsEdition,
    dossiers,
    hasLocalDraft,
    isLoading,
    addBook,
    updateBook,
    deleteBook,
    deleteAllSampleBooks,
    addTaxonomyItem,
    renameTaxonomyItem,
    deleteTaxonomyItem,
    updateAPropos,
    updateMaisonsEdition,
    updateDossiers,
    replaceAllData,
    mergeImportedBooks,
    resetLocalDraft,
    getExportableData,
  } = useLibrary();
  const {navigate, openBook, openCatalogueWith} = useRouter();

  const [isUnlocked, setIsUnlocked] = useState<boolean>(() =>
    readAdminSessionUnlocked(),
  );
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('livres');
  const [search, setSearch] = useState('');
  const [publisherSearch, setPublisherSearch] = useState('');
  const [editingBook, setEditingBook] = useState<Livre | null | undefined>(undefined);
  const [editingPublisher, setEditingPublisher] = useState<
    MaisonEdition | null | undefined
  >(undefined);
  const [editingDossier, setEditingDossier] = useState<
    DossierEditorial | null | undefined
  >(undefined);
  const [confirmDeleteBook, setConfirmDeleteBook] = useState<Livre | null>(null);
  const [confirmDeletePublisher, setConfirmDeletePublisher] =
    useState<MaisonEdition | null>(null);
  const [confirmDeleteDossier, setConfirmDeleteDossier] =
    useState<DossierEditorial | null>(null);
  const [confirmDeleteSamples, setConfirmDeleteSamples] = useState(false);
  const [confirmResetDraft, setConfirmResetDraft] = useState(false);

  const [notice, setNotice] = useState<{type: 'success' | 'error'; message: string} | null>(
    null,
  );

  const [selectedTax, setSelectedTax] = useState<TaxonomyKey>('genres');
  const [newTaxValue, setNewTaxValue] = useState('');
  const [renamingItem, setRenamingItem] = useState<{oldVal: string; draft: string} | null>(
    null,
  );

  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [csvPreview, setCsvPreview] = useState<{
    livres: Livre[];
    errors: string[];
  } | null>(null);

  const [aProposForm, setAProposForm] = useState<ContenuAPropos>(data.aPropos);

  const sampleBookCount = useMemo(
    () => data.livres.filter((b) => b.exemple).length,
    [data.livres],
  );

  const visibleBooks = useMemo(() => {
    return data.livres.filter((b) => matchesSearch(b, search));
  }, [data.livres, search]);

  const visiblePublishers = useMemo(() => {
    const q = normalizeText(publisherSearch);
    if (!q) return maisonsEdition;
    return maisonsEdition.filter((pub) => {
      const hay = normalizeText(
        [
          pub.nom,
          pub.description,
          ...pub.labels.flatMap((l) => [l.nom, l.description]),
          ...(pub.editeursAssocies ?? []),
        ].join(' '),
      );
      return hay.includes(q);
    });
  }, [maisonsEdition, publisherSearch]);

  const showNotice = (message: string, type: 'success' | 'error' = 'success') => {
    setNotice({type, message});
  };

  const countUsage = (category: TaxonomyKey, value: string): number => {
    const norm = normalizeText(value);
    if (category === 'genres') {
      return data.livres.filter((b) =>
        getBookGenres(b).some((g) => normalizeText(g) === norm),
      ).length;
    }
    if (category === 'publics') {
      return data.livres.filter((b) =>
        getBookPublics(b).some((p) => normalizeText(p) === norm),
      ).length;
    }
    if (category === 'geographie') {
      return data.livres.filter((b) =>
        (b.geographie ?? []).some((item) => normalizeText(item) === norm),
      ).length;
    }
    if (category === 'creatures') {
      return data.livres.filter((b) =>
        (b.creatures ?? []).some((item) => normalizeText(item) === norm),
      ).length;
    }
    return data.livres.filter((b) =>
      b[category].some((item) => normalizeText(item) === norm),
    ).length;
  };

  const handleExportJson = () => {
    if (isLoading) {
      showNotice(
        'Le catalogue est encore en cours de chargement. Réessayez dans un instant.',
        'error',
      );
      return;
    }
    const exportData = getExportableData();
    const jsonString = JSON.stringify(exportData, null, 2);
    triggerFileDownload(
      jsonString,
      'bibliotheque.json',
      'application/json;charset=utf-8',
    );
    showNotice(
      `Fichier bibliotheque.json téléchargé (${exportData.livres.length} ouvrages et ${(exportData.dossiers ?? []).length} dossiers éditoriaux, brouillons locaux inclus). Remplacez public/data/bibliotheque.json dans votre dépôt GitHub pour publier ces modifications.`,
    );
  };

  const handleExportCsv = () => {
    const csv = exportBooksToCsv(data.livres);
    triggerFileDownload(
      csv,
      'bibliotheque-de-garance.csv',
      'text/csv;charset=utf-8',
    );
    showNotice('Fichier CSV exporté avec succès (compatible Excel et LibreOffice).');
  };

  const handleDownloadCsvTemplate = () => {
    const csv = createCsvTemplate();
    triggerFileDownload(
      csv,
      'modele-bibliotheque.csv',
      'text/csv;charset=utf-8',
    );
    showNotice('Modèle CSV téléchargé.');
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = validateImportedJson(JSON.parse(text));
      if (!parsed) {
        showNotice(
          'Ce fichier JSON ne correspond pas au format attendu de la bibliothèque.',
          'error',
        );
        return;
      }

      if (importMode === 'replace') {
        replaceAllData(parsed);
        setAProposForm(parsed.aPropos);
        showNotice(
          `Catalogue remplacé avec succès (${parsed.livres.length} livres importés).`,
        );
      } else {
        const count = mergeImportedBooks(parsed.livres, 'merge');
        showNotice(`${count} livre(s) fusionnés depuis le fichier JSON.`);
      }
    } catch {
      showNotice('Impossible de lire ce fichier JSON (syntaxe invalide).', 'error');
    }
  };

  const handleSelectCsvFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const existingIds = new Set(data.livres.map((b) => b.id));
      const result = importBooksFromCsv(text, existingIds);
      setCsvPreview(result);
    } catch {
      showNotice('Erreur lors de la lecture du fichier CSV.', 'error');
    }
  };

  const handleConfirmCsvImport = () => {
    if (!csvPreview || csvPreview.livres.length === 0) return;
    const count = mergeImportedBooks(csvPreview.livres, importMode);
    setCsvPreview(null);
    showNotice(`${count} livre(s) importés depuis le fichier CSV.`);
  };

  const handlePortraitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 540;
        const maxH = 720;
        const ratio = Math.min(maxW / img.width, maxH / img.height, 1);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setAProposForm((prev) => ({
            ...prev,
            portraitUrl: canvas.toDataURL('image/jpeg', 0.85),
          }));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      try {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
      } catch {
        // Ignore storage restrictions and keep unlocked in component state
      }
      setIsUnlocked(true);
      setPasswordInput('');
      setAuthError('');
      return;
    }
    setAuthError('Mot de passe incorrect. Veuillez réessayer.');
    setPasswordInput('');
  };

  const handleLockAdmin = () => {
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage restrictions
    }
    setIsUnlocked(false);
    setPasswordInput('');
    setAuthError('');
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-[82vh] parchment-paper-surface flex flex-col">
        <section className="midnight-header-surface border-b border-[#C8A252]/35 py-12 sm:py-14 text-center text-[#F8F5EE]">
          <div className="mx-auto max-w-xl px-4">
            <p className="font-serif text-xs italic tracking-[0.18em] text-[#DFC07A]">
              Accès protégé
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F8F5EE]">
              Administration{' '}
              <span className="italic font-normal text-[#DFC07A]">
                de la bibliothèque
              </span>
            </h1>
            <KeyAndVinesDivider tone="gold" className="mt-6 opacity-85" />
          </div>
        </section>

        <section className="flex-1 flex items-center justify-center px-4 py-12 sm:py-16">
          <div className="w-full max-w-md rounded-[22px] border border-[#C8A252]/65 bg-[#FCFBF7] p-7 sm:p-9 shadow-[0_18px_40px_-24px_rgba(13,22,38,0.28),inset_0_0_0_5px_rgba(248,245,238,0.88),inset_0_0_0_6px_rgba(200,162,82,0.2)]">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C8A252]/70 bg-[#0D1626] text-[#DFC07A]">
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-semibold text-[#141A24]">
                Espace réservé
              </h2>
              <p className="mt-2 font-serif text-sm leading-relaxed text-[#4A5362]">
                Saisissez le mot de passe pour accéder à la gestion du catalogue,
                des maisons d’édition et des dossiers.
              </p>
            </div>

            <form onSubmit={handleUnlockSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-password-input"
                  className="block font-display text-sm font-semibold text-[#141A24]"
                >
                  Mot de passe
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="admin-password-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    autoFocus
                    required
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    placeholder="Entrez votre mot de passe…"
                    className="h-11 w-full rounded-[10px] border border-[#DFD6C3] bg-white pl-3.5 pr-11 font-serif text-sm text-[#141A24] placeholder:text-[#4A5362]/55 focus:border-[#C8A252] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword
                        ? 'Masquer le mot de passe'
                        : 'Afficher le mot de passe'
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center text-[#7A6B4F] hover:text-[#141A24] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="rounded-[10px] border border-[#4E1D2B]/40 bg-[#4E1D2B]/8 px-3.5 py-2.5 font-serif text-xs text-[#4E1D2B]"
                >
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] border border-[#0D1626] bg-[#0D1626] px-5 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#1B3B2B] hover:border-[#1B3B2B] transition-colors cursor-pointer"
              >
                <Lock className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
                <span>Déverrouiller l’administration</span>
              </button>
            </form>

            <div className="mt-6 border-t border-[#DFD6C3] pt-4 text-center">
              <button
                type="button"
                onClick={() => navigate('accueil')}
                className="inline-flex items-center gap-1.5 font-serif text-xs text-[#7A6B4F] hover:text-[#4E1D2B] transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retourner à la bibliothèque</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F5EE] text-[#141A24]">
      {/* Midnight Blue Admin Header */}
      <section className="midnight-header-surface border-b border-[#C8A252]/35 pt-10 sm:pt-14 text-[#F8F5EE]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="font-serif text-xs italic tracking-[0.16em] text-[#DFC07A]">
                Espace de gestion statique
              </p>
              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F8F5EE]">
                Administration <span className="italic font-normal text-[#DFC07A]">de la bibliothèque</span>
              </h1>
              <p className="mt-2 max-w-2xl font-serif text-sm text-[#EAE3D2]/85">
                Ajoutez vos livres, gérez les catégories et exportez le fichier{' '}
                <code className="text-[#DFC07A]">bibliotheque.json</code> pour mettre à
                jour votre site hébergé sur GitHub Pages.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#DFC07A] bg-[#C8A252] px-5 py-2.5 font-serif text-sm font-semibold text-[#0D1626] hover:bg-[#DFC07A] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Exporter bibliotheque.json</span>
              </button>

              <button
                type="button"
                onClick={() => setEditingBook(null)}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#C8A252]/55 bg-[#1B3B2B] px-5 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#244D39] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Ajouter un livre</span>
              </button>

              <button
                type="button"
                onClick={handleLockAdmin}
                title="Verrouiller l’espace d’administration"
                className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#C8A252]/40 bg-[#09101D]/70 px-3.5 py-2 font-serif text-xs text-[#EAE3D2]/85 hover:border-[#DFC07A] hover:text-[#DFC07A] transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Verrouiller / Déconnexion</span>
              </button>
            </div>
          </div>

          {/* Honest Static-Site / Local Draft Explanation Banner */}
          <div className="mt-7 border border-[#C8A252]/40 bg-[#09101D]/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="font-serif text-xs sm:text-sm text-[#EAE3D2]/90 leading-relaxed">
              <strong className="font-semibold text-[#DFC07A]">
                Fonctionnement GitHub Pages (site statique) :
              </strong>{' '}
              {hasLocalDraft
                ? 'Des modifications locales sont enregistrées en brouillon dans ce navigateur. Pour les rendre visibles à tous les visiteurs sur GitHub Pages, cliquez sur « Exporter bibliotheque.json » puis remplacez le fichier data/bibliotheque.json dans votre dépôt.'
                : 'Vous consultez actuellement les données du fichier bibliotheque.json. Toute modification effectuée ici sera enregistrée localement en brouillon dans votre navigateur jusqu’à exportation.'}
            </div>

            {hasLocalDraft && (
              <button
                type="button"
                onClick={() => setConfirmResetDraft(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#C8A252]/45 px-3.5 py-1.5 font-serif text-xs text-[#DFC07A] hover:bg-[#152238] cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Annuler les brouillons</span>
              </button>
            )}
          </div>

          {/* Admin Section Tabs */}
          <div
            className="mt-7 flex flex-wrap gap-2"
            role="tablist"
            aria-label="Sections d’administration"
          >
            {[
              {id: 'livres' as AdminTab, label: `Livres (${data.livres.length})`},
              {
                id: 'editeurs' as AdminTab,
                label: `Maisons d’édition (${maisonsEdition.length})`,
              },
              {
                id: 'dossiers' as AdminTab,
                label: `Coulisses du livre (${dossiers.length})`,
              },
              {id: 'categories' as AdminTab, label: 'Catégories & Tags'},
              {id: 'import-export' as AdminTab, label: 'Import & Export (JSON / CSV)'},
              {id: 'a-propos' as AdminTab, label: 'Page À propos'},
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id === 'a-propos') setAProposForm(data.aPropos);
                  }}
                  className={`min-h-[44px] px-5 py-2.5 font-serif text-sm transition-colors cursor-pointer whitespace-nowrap border-t border-x ${
                    active
                      ? 'border-[#C8A252]/55 bg-[#F8F5EE] text-[#141A24] font-medium -mb-px'
                      : 'border-transparent bg-transparent text-[#EAE3D2]/75 hover:text-[#F8F5EE]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Admin Workspace on Light Parchment */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {notice && (
          <div
            role="status"
            className={`mb-6 flex items-center justify-between gap-4 border px-4 py-3 font-serif text-sm ${
              notice.type === 'error'
                ? 'border-[#4E1D2B] bg-[#4E1D2B]/10 text-[#4E1D2B]'
                : 'border-[#1B3B2B] bg-[#1B3B2B]/10 text-[#1B3B2B]'
            }`}
          >
            <span>{notice.message}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs underline underline-offset-4 cursor-pointer shrink-0"
            >
              Fermer
            </button>
          </div>
        )}

        {/* TAB 1: LIVRES */}
        {activeTab === 'livres' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9E7D38]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filtrer les livres par titre, auteur ou éditeur…"
                  className="h-11 w-full border border-[#DFD6C3] bg-white pl-10 pr-3 font-serif text-sm text-[#141A24] placeholder:text-[#4A5362]/60 focus:border-[#C8A252] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    clearAllCoverCache();
                    showNotice(
                      'Cache des couvertures vidé. La recherche automatique multi-sources a été relancée proprement.',
                    );
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 border border-[#152238] bg-[#152238] px-4 py-2 font-serif text-xs sm:text-sm text-[#F8F5EE] hover:bg-[#1B3B2B] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
                  <span>Actualiser toutes les couvertures</span>
                </button>

                {sampleBookCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteSamples(true)}
                    className="inline-flex min-h-[42px] items-center gap-2 border border-[#4E1D2B] bg-[#4E1D2B]/10 px-4 py-2 font-serif text-xs sm:text-sm text-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Supprimer les {sampleBookCount} livres d’exemple</span>
                  </button>
                )}
              </div>
            </div>

            {visibleBooks.length === 0 ? (
              <div className="folio-frame-light bg-[#FAF7F0] p-12 text-center">
                <p className="font-display text-xl font-semibold text-[#141A24]">
                  Aucun livre à afficher
                </p>
                <p className="mt-2 font-serif text-sm text-[#4A5362]">
                  Ajoutez votre premier roman ou importez un fichier CSV / JSON.
                </p>
                <button
                  type="button"
                  onClick={() => setEditingBook(null)}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 bg-[#0D1626] px-5 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Ajouter un livre</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#DFD6C3] border border-[#DFD6C3] bg-[#FCFBF7]">
                {visibleBooks.map((livre) => (
                  <div
                    key={livre.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 sm:p-5 hover:bg-[#F1ECE1]/65 transition-colors"
                  >
                    <div className="w-14 shrink-0">
                      <BookCover livre={livre} size="sm" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 font-serif text-xs text-[#4E1D2B]">
                        <span className="font-medium">{livre.genrePrincipal}</span>
                        <span aria-hidden="true" className="text-[#C8A252]">·</span>
                        <span className="text-[#4A5362]">{livre.editeur}</span>
                        <span aria-hidden="true" className="text-[#C8A252]">·</span>
                        <span className="text-[#4A5362] tabular-nums">
                          {livre.dateAjout}
                        </span>
                        {(livre.spicy ?? 0) > 0 && (
                          <>
                            <span aria-hidden="true" className="text-[#C8A252]">·</span>
                            <SpicyIndicator level={livre.spicy} size="xs" />
                          </>
                        )}
                        {livre.coupDeCoeur && (
                          <>
                            <span aria-hidden="true" className="text-[#C8A252]">·</span>
                            <span className="inline-flex items-center gap-1 text-[#4E1D2B] font-semibold">
                              <WaxSealHeartIcon className="h-3.5 w-3.5" />
                              <span>Coup de cœur</span>
                            </span>
                          </>
                        )}
                        {livre.fantasyFrancophone && (
                          <>
                            <span aria-hidden="true" className="text-[#C8A252]">·</span>
                            <span className="inline-flex items-center gap-1 text-[#1B3B2B] font-semibold">
                              <Feather className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Plume francophone</span>
                            </span>
                          </>
                        )}
                        {livre.selection && (
                          <>
                            <span aria-hidden="true" className="text-[#C8A252]">·</span>
                            <span className="text-[#1B3B2B] font-medium">Sélection accueil</span>
                          </>
                        )}
                        {livre.exemple && (
                          <span className="ml-1 border border-[#4E1D2B]/40 bg-[#4E1D2B]/10 px-2 py-0.5 text-[11px] font-medium text-[#4E1D2B]">
                            Exemple
                          </span>
                        )}
                      </div>

                      <h2 className="mt-1 font-display text-lg font-semibold text-[#141A24] truncate">
                        {livre.titre}
                      </h2>
                      <p className="font-serif text-sm italic text-[#4A5362]">
                        {livre.auteur}
                      </p>

                      {(livre.tropes.length > 0 ||
                        livre.ambiances.length > 0 ||
                        (livre.geographie ?? []).length > 0 ||
                        (livre.creatures ?? []).length > 0) && (
                        <p className="mt-1.5 font-serif text-xs text-[#4A5362]/85 truncate">
                          {[
                            ...livre.tropes,
                            ...livre.ambiances,
                            ...(livre.geographie ?? []),
                            ...(livre.creatures ?? []),
                          ].join(' · ')}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openBook(livre.id)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#DFD6C3] bg-white px-3 py-1.5 font-serif text-xs text-[#141A24] hover:border-[#C8A252] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Voir</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingBook(livre)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#1B3B2B] bg-[#1B3B2B] px-3 py-1.5 font-serif text-xs text-[#F8F5EE] hover:bg-[#244D39] cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Modifier</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDeleteBook(livre)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#4E1D2B]/45 bg-white px-3 py-1.5 font-serif text-xs text-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Supprimer</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MAISONS D'ÉDITION */}
        {activeTab === 'editeurs' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9E7D38]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={publisherSearch}
                  onChange={(e) => setPublisherSearch(e.target.value)}
                  placeholder="Filtrer par maison d’édition ou label…"
                  className="h-11 w-full border border-[#DFD6C3] bg-white pl-10 pr-3 font-serif text-sm text-[#141A24] placeholder:text-[#4A5362]/60 focus:border-[#C8A252] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingPublisher(null)}
                  className="inline-flex min-h-[42px] items-center gap-2 border border-[#1B3B2B] bg-[#1B3B2B] px-4 py-2 font-serif text-xs sm:text-sm font-medium text-[#F8F5EE] hover:bg-[#244D39] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
                  <span>Ajouter une maison d’édition</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    updateMaisonsEdition(DEFAULT_PUBLISHERS);
                    showNotice(
                      `Liste des ${DEFAULT_PUBLISHERS.length} maisons d’édition par défaut rétablie.`,
                    );
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 border border-[#DFD6C3] bg-white px-4 py-2 font-serif text-xs sm:text-sm text-[#141A24] hover:border-[#C8A252] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#9E7D38]" aria-hidden="true" />
                  <span>Rétablir la liste par défaut</span>
                </button>
              </div>
            </div>

            <div className="divide-y divide-[#DFD6C3] border border-[#DFD6C3] bg-[#FCFBF7]">
              {visiblePublishers.map((publisher) => {
                const bookCount = countBooksForPublisher(data.livres, publisher);
                const catMeta = PUBLISHER_CATEGORIES.find(
                  (c) => c.id === publisher.categorie,
                );
                return (
                  <div
                    key={publisher.id}
                    className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 sm:p-5 hover:bg-[#F1ECE1]/65 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 font-serif text-xs text-[#4E1D2B]">
                        <span className="inline-flex items-center gap-1 font-medium">
                          <Building2 className="h-3.5 w-3.5 text-[#C8A252]" aria-hidden="true" />
                          <span>{catMeta?.shortLabel ?? 'Imaginaire'}</span>
                        </span>
                        <span aria-hidden="true" className="text-[#C8A252]">·</span>
                        <span className="text-[#4A5362] tabular-nums">
                          {bookCount} {bookCount > 1 ? 'romans' : 'roman'} au catalogue
                        </span>
                        {publisher.labels.length > 0 && (
                          <>
                            <span aria-hidden="true" className="text-[#C8A252]">·</span>
                            <span className="inline-flex items-center gap-1 text-[#152238] font-medium">
                              <Layers className="h-3 w-3 text-[#9E7D38]" aria-hidden="true" />
                              <span>
                                {publisher.labels.map((l) => l.nom).join(', ')}
                              </span>
                            </span>
                          </>
                        )}
                      </div>

                      <h2 className="mt-1 font-display text-lg font-semibold text-[#141A24]">
                        {publisher.nom}
                      </h2>
                      <p className="mt-1 font-serif text-xs sm:text-sm text-[#4A5362] line-clamp-2">
                        {publisher.description || 'Aucune description éditoriale renseignée.'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          openCatalogueWith({
                            editeurs: getPublisherMatchTerms(publisher),
                            editeurNom: publisher.nom,
                          })
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#DFD6C3] bg-white px-3 py-1.5 font-serif text-xs text-[#141A24] hover:border-[#C8A252] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Catalogue</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingPublisher(publisher)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#1B3B2B] bg-[#1B3B2B] px-3 py-1.5 font-serif text-xs text-[#F8F5EE] hover:bg-[#244D39] cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Modifier</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDeletePublisher(publisher)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#4E1D2B]/45 bg-white px-3 py-1.5 font-serif text-xs text-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Supprimer</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              {visiblePublishers.length === 0 && (
                <div className="p-10 text-center font-serif text-sm text-[#4A5362]">
                  Aucune maison d’édition ne correspond à votre recherche.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: DOSSIERS & COULISSES */}
        {activeTab === 'dossiers' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#141A24]">
                  Dossiers éditoriaux « Coulisses du livre »
                </h2>
                <p className="mt-1 font-serif text-sm text-[#4A5362]">
                  Modifiez librement les titres, chiffres clés, paragraphes et listes
                  structurées. Vos modifications sont enregistrées dans votre brouillon
                  local puis exportées dans le fichier unique{' '}
                  <code className="text-[#152238] font-medium">bibliotheque.json</code>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingDossier(null)}
                  className="inline-flex min-h-[42px] items-center gap-2 border border-[#1B3B2B] bg-[#1B3B2B] px-4 py-2 font-serif text-xs sm:text-sm font-medium text-[#F8F5EE] hover:bg-[#244D39] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
                  <span>Ajouter un dossier</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    updateDossiers(DEFAULT_DOSSIERS);
                    showNotice(
                      `Les ${DEFAULT_DOSSIERS.length} dossiers éditoriaux par défaut ont été rétablis.`,
                    );
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 border border-[#DFD6C3] bg-white px-4 py-2 font-serif text-xs sm:text-sm text-[#141A24] hover:border-[#C8A252] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#9E7D38]" aria-hidden="true" />
                  <span>Rétablir les 3 dossiers par défaut</span>
                </button>
              </div>
            </div>

            <div className="divide-y divide-[#DFD6C3] border border-[#DFD6C3] bg-[#FCFBF7]">
              {dossiers.map((dossier) => (
                <div
                  key={dossier.id}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 hover:bg-[#F1ECE1]/65 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 font-serif text-xs text-[#4E1D2B]">
                      <span className="inline-flex items-center gap-1 font-medium text-[#152238]">
                        <BookOpen className="h-3.5 w-3.5 text-[#C8A252]" aria-hidden="true" />
                        <span>{dossier.badge}</span>
                      </span>
                      <span aria-hidden="true" className="text-[#C8A252]">·</span>
                      <span className="text-[#4A5362]">{dossier.dateMiseAJour}</span>
                      <span aria-hidden="true" className="text-[#C8A252]">·</span>
                      <span className="text-[#4A5362] tabular-nums">
                        {dossier.chiffresCles.length}{' '}
                        {dossier.chiffresCles.length > 1 ? 'chiffres clés' : 'chiffre clé'}
                        {' · '}
                        {dossier.sections.length}{' '}
                        {dossier.sections.length > 1 ? 'sections' : 'section'}
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-display text-lg font-semibold text-[#141A24]">
                      {dossier.titre}
                    </h3>
                    {dossier.sousTitre && (
                      <p className="mt-1 font-serif text-xs sm:text-sm text-[#4A5362] line-clamp-2">
                        {dossier.sousTitre}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigate('coulisses')}
                      className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#DFD6C3] bg-white px-3 py-1.5 font-serif text-xs text-[#141A24] hover:border-[#C8A252] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Voir la page</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditingDossier(dossier)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#1B3B2B] bg-[#1B3B2B] px-3 py-1.5 font-serif text-xs text-[#F8F5EE] hover:bg-[#244D39] cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Modifier</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmDeleteDossier(dossier)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#4E1D2B]/45 bg-white px-3 py-1.5 font-serif text-xs text-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Supprimer</span>
                    </button>
                  </div>
                </div>
              ))}

              {dossiers.length === 0 && (
                <div className="p-10 text-center font-serif text-sm text-[#4A5362]">
                  Aucun dossier éditorial pour le moment. Cliquez sur « Ajouter un dossier »
                  ou rétablissez les 3 dossiers par défaut.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: CATÉGORIES & TAGS */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-2">
              <p className="font-serif text-xs text-[#4A5362] mb-3">
                Les catégories et filtres du site se mettent à jour automatiquement.
                Renommer une entrée la met à jour sur toutes les fiches concernées.
              </p>
              {TAXONOMY_META.map((cat) => {
                const active = selectedTax === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => {
                      setSelectedTax(cat.key);
                      setRenamingItem(null);
                    }}
                    className={`flex w-full min-h-[44px] items-center justify-between border px-4 py-2.5 font-serif text-sm transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0D1626] bg-[#0D1626] text-[#F8F5EE]'
                        : 'border-[#DFD6C3] bg-[#FCFBF7] text-[#141A24] hover:border-[#C8A252]'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className={`text-xs tabular-nums ${active ? 'text-[#DFC07A]' : 'text-[#7A6B4F]'}`}>
                      {taxonomy[cat.key].length}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 folio-frame-light bg-[#FCFBF7] p-6">
              {(() => {
                const isLockedCategory =
                  selectedTax === 'genres' ||
                  selectedTax === 'publics' ||
                  selectedTax === 'tropes' ||
                  selectedTax === 'ambiances' ||
                  selectedTax === 'geographie' ||
                  selectedTax === 'creatures';
                return (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="font-display text-2xl font-semibold text-[#141A24]">
                        {TAXONOMY_META.find((c) => c.key === selectedTax)?.label}
                      </h2>
                      {isLockedCategory && (
                        <span className="inline-flex items-center gap-1.5 border border-[#4E1D2B]/35 bg-[#4E1D2B]/10 px-3 py-1 font-serif text-xs font-medium text-[#4E1D2B]">
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Liste officielle verrouillée</span>
                        </span>
                      )}
                    </div>

                    {isLockedCategory ? (
                      <p className="mt-3 font-serif text-xs text-[#4A5362]">
                        Cette liste fermée officielle est verrouillée afin de garantir
                        l’harmonie des filtres et des fiches livres.
                      </p>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!newTaxValue.trim()) return;
                          addTaxonomyItem(selectedTax, newTaxValue);
                          setNewTaxValue('');
                          showNotice('Catégorie ajoutée.');
                        }}
                        className="mt-4 flex flex-col sm:flex-row gap-2.5"
                      >
                        <input
                          type="text"
                          value={newTaxValue}
                          onChange={(e) => setNewTaxValue(e.target.value)}
                          placeholder={`Ajouter ${TAXONOMY_META.find((c) => c.key === selectedTax)?.singular}…`}
                          className="h-11 flex-1 border border-[#DFD6C3] bg-white px-3.5 font-serif text-sm text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="inline-flex h-11 items-center justify-center gap-1.5 border border-[#1B3B2B] bg-[#1B3B2B] px-5 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#244D39] cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Ajouter</span>
                        </button>
                      </form>
                    )}

                    <div className="mt-6 divide-y divide-[#DFD6C3] border-t border-[#DFD6C3]">
                      {taxonomy[selectedTax].map((item) => {
                        const usedCount = countUsage(selectedTax, item);
                        const isRenaming = !isLockedCategory && renamingItem?.oldVal === item;

                        return (
                          <div
                            key={item}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3"
                          >
                            {isRenaming ? (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  renameTaxonomyItem(
                                    selectedTax,
                                    item,
                                    renamingItem.draft,
                                  );
                                  setRenamingItem(null);
                                  showNotice('Catégorie renommée sur l’ensemble du catalogue.');
                                }}
                                className="flex flex-1 items-center gap-2"
                              >
                                <input
                                  type="text"
                                  value={renamingItem.draft}
                                  onChange={(e) =>
                                    setRenamingItem({
                                      oldVal: item,
                                      draft: e.target.value,
                                    })
                                  }
                                  className="h-9 flex-1 border border-[#C8A252] bg-white px-3 font-serif text-sm text-[#141A24]"
                                  autoFocus
                                />
                                <button
                                  type="submit"
                                  className="inline-flex h-9 items-center gap-1 bg-[#1B3B2B] px-3 font-serif text-xs text-[#F8F5EE] cursor-pointer"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  <span>Valider</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setRenamingItem(null)}
                                  className="h-9 border border-[#DFD6C3] bg-white px-3 font-serif text-xs text-[#141A24] cursor-pointer"
                                >
                                  Annuler
                                </button>
                              </form>
                            ) : (
                              <>
                                <div>
                                  <span className="font-serif text-sm text-[#141A24]">
                                    {item}
                                  </span>
                                  <span className="ml-2.5 font-serif text-xs text-[#7A6B4F] tabular-nums">
                                    ({usedCount} {usedCount > 1 ? 'livres' : 'livre'})
                                  </span>
                                </div>
                                {!isLockedCategory && (
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setRenamingItem({oldVal: item, draft: item})
                                      }
                                      className="border border-[#DFD6C3] bg-white px-3 py-1 font-serif text-xs text-[#141A24] hover:border-[#C8A252] cursor-pointer"
                                    >
                                      Renommer
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        deleteTaxonomyItem(selectedTax, item);
                                        showNotice(`« ${item} » a été retiré.`);
                                      }}
                                      className="border border-[#4E1D2B]/40 bg-white px-3 py-1 font-serif text-xs text-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer"
                                    >
                                      Supprimer
                                    </button>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* TAB 3: IMPORT & EXPORT (JSON & CSV) */}
        {activeTab === 'import-export' && (
          <div className="space-y-8">
            <div className="border border-[#DFD6C3] bg-[#F1ECE1] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[#141A24]">
                  Mode d’importation
                </h2>
                <p className="mt-1 font-serif text-xs text-[#4A5362]">
                  Choisissez si les fichiers importés (JSON ou CSV) doivent s’ajouter
                  aux livres existants ou remplacer tout le catalogue.
                </p>
              </div>
              <div className="flex border border-[#DFD6C3] bg-white p-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setImportMode('merge')}
                  className={`px-3.5 py-2 font-serif text-xs cursor-pointer transition-colors whitespace-nowrap ${
                    importMode === 'merge'
                      ? 'bg-[#1B3B2B] text-[#F8F5EE]'
                      : 'text-[#4A5362] hover:text-[#141A24]'
                  }`}
                >
                  Ajouter / Fusionner
                </button>
                <button
                  type="button"
                  onClick={() => setImportMode('replace')}
                  className={`px-3.5 py-2 font-serif text-xs cursor-pointer transition-colors whitespace-nowrap ${
                    importMode === 'replace'
                      ? 'bg-[#4E1D2B] text-[#F8F5EE] font-medium'
                      : 'text-[#4A5362] hover:text-[#141A24]'
                  }`}
                >
                  Tout remplacer
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* JSON Card */}
              <div className="folio-frame-light bg-[#FCFBF7] p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center gap-3">
                    <FileText className="h-6 w-6 text-[#4E1D2B]" aria-hidden="true" />
                    <h2 className="font-display text-2xl font-semibold text-[#141A24]">
                      Fichier JSON (Base complète)
                    </h2>
                  </div>
                  <p className="mt-3 font-serif text-sm leading-relaxed text-[#4A5362]">
                    Le fichier <code className="text-[#152238] font-medium">bibliotheque.json</code>{' '}
                    contient l’intégralité de vos livres, vos avis de lecture, vos coups de
                    cœur, vos maisons d’édition, vos dossiers « Coulisses du livre » et votre
                    page À propos. C’est ce fichier unique qu’il faut déposer dans votre dépôt
                    GitHub Pages pour publier vos mises à jour.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[#0D1626] bg-[#0D1626] px-5 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#152238] cursor-pointer"
                  >
                    <Download className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
                    <span>Exporter JSON</span>
                  </button>

                  <label className="inline-flex min-h-[44px] items-center gap-2 border border-[#DFD6C3] bg-white px-5 py-2.5 font-serif text-sm text-[#141A24] hover:border-[#C8A252] cursor-pointer">
                    <Upload className="h-4 w-4 text-[#4E1D2B]" aria-hidden="true" />
                    <span>Importer un JSON</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={handleImportJsonFile}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              {/* CSV Card */}
              <div className="folio-frame-light bg-[#FCFBF7] p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center gap-3">
                    <FileSpreadsheet
                      className="h-6 w-6 text-[#1B3B2B]"
                      aria-hidden="true"
                    />
                    <h2 className="font-display text-2xl font-semibold text-[#141A24]">
                      Fichier CSV (Excel / Sheets)
                    </h2>
                  </div>
                  <p className="mt-3 font-serif text-sm leading-relaxed text-[#4A5362]">
                    Idéal pour préparer une liste de dizaines de livres dans Excel,
                    Numbers ou Google Sheets. Séparez plusieurs tropes, ambiances ou tags
                    par le symbole <code className="text-[#152238] font-medium">|</code>.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[#1B3B2B] bg-[#1B3B2B] px-5 py-2.5 font-serif text-sm text-[#F8F5EE] hover:bg-[#244D39] cursor-pointer"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Exporter CSV</span>
                  </button>

                  <label className="inline-flex min-h-[44px] items-center gap-2 border border-[#DFD6C3] bg-white px-5 py-2.5 font-serif text-sm text-[#141A24] hover:border-[#C8A252] cursor-pointer">
                    <Upload className="h-4 w-4 text-[#1B3B2B]" aria-hidden="true" />
                    <span>Importer un CSV</span>
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={handleSelectCsvFile}
                      className="sr-only"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={handleDownloadCsvTemplate}
                    className="inline-flex min-h-[44px] items-center gap-1.5 border-b border-[#C8A252] px-2 font-serif text-xs text-[#152238] hover:text-[#4E1D2B] cursor-pointer"
                  >
                    Télécharger un modèle CSV
                  </button>
                </div>
              </div>
            </div>

            {/* CSV Import Preview */}
            {csvPreview && (
              <div className="border border-[#C8A252] bg-[#FCFBF7] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h3 className="font-display text-xl font-semibold text-[#141A24]">
                    Aperçu de l’import CSV ({csvPreview.livres.length} livre(s) détecté(s))
                  </h3>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCsvPreview(null)}
                      className="border border-[#DFD6C3] bg-white px-4 py-2 font-serif text-xs text-[#141A24] cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      disabled={csvPreview.livres.length === 0}
                      onClick={handleConfirmCsvImport}
                      className="bg-[#0D1626] px-5 py-2 font-serif text-xs font-medium text-[#F8F5EE] disabled:opacity-40 cursor-pointer"
                    >
                      Confirmer l’import ({importMode === 'merge' ? 'Fusionner' : 'Remplacer'})
                    </button>
                  </div>
                </div>

                {csvPreview.errors.length > 0 && (
                  <ul className="space-y-1 border border-[#4E1D2B]/40 bg-[#4E1D2B]/10 p-3 font-serif text-xs text-[#4E1D2B]">
                    {csvPreview.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                )}

                {csvPreview.livres.length > 0 && (
                  <div className="max-h-60 overflow-y-auto divide-y divide-[#DFD6C3] border-t border-[#DFD6C3]">
                    {csvPreview.livres.map((book) => (
                      <div key={book.id} className="py-2.5 flex justify-between gap-4 text-xs">
                        <div>
                          <span className="font-medium text-[#141A24]">{book.titre}</span>{' '}
                          <span className="italic text-[#4A5362]">— {book.auteur}</span>
                        </div>
                        <span className="text-[#4E1D2B]">{book.genrePrincipal}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: PERSONNALISER LA PAGE À PROPOS */}
        {activeTab === 'a-propos' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateAPropos(aProposForm);
              showNotice(
                'Page À propos enregistrée dans votre brouillon local. Pensez à exporter bibliotheque.json pour publier.',
              );
            }}
            className="folio-frame-light bg-[#FCFBF7] p-6 sm:p-8 space-y-6 max-w-4xl"
          >
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#141A24]">
                Personnaliser la page À propos
              </h2>
              <p className="mt-1 font-serif text-sm text-[#4A5362]">
                Rédigez librement votre présentation et ajoutez votre portrait quand
                vous le souhaiterez.
              </p>
            </div>

            <KeyAndVinesDivider tone="ink" className="opacity-70" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-display text-sm font-semibold text-[#141A24]">
                  Sous-titre de la page
                </label>
                <input
                  type="text"
                  value={aProposForm.sousTitre}
                  onChange={(e) =>
                    setAProposForm((p) => ({...p, sousTitre: e.target.value}))
                  }
                  className="mt-1.5 h-11 w-full border border-[#DFD6C3] bg-white px-3.5 font-serif text-sm text-[#141A24]"
                />
              </div>

              <div>
                <label className="block font-display text-sm font-semibold text-[#141A24]">
                  Compte Instagram
                </label>
                <input
                  type="text"
                  value={aProposForm.instagramHandle}
                  onChange={(e) =>
                    setAProposForm((p) => ({...p, instagramHandle: e.target.value}))
                  }
                  className="mt-1.5 h-11 w-full border border-[#DFD6C3] bg-white px-3.5 font-serif text-sm text-[#141A24]"
                />
              </div>
            </div>

            {/* Portrait slot */}
            <div className="border border-[#DFD6C3] bg-[#F1ECE1] p-4 space-y-3">
              <label className="block font-display text-sm font-semibold text-[#141A24]">
                Portrait de la créatrice (facultatif)
              </label>
              <input
                type="text"
                value={aProposForm.portraitUrl}
                onChange={(e) =>
                  setAProposForm((p) => ({...p, portraitUrl: e.target.value}))
                }
                placeholder="Chemin ./portrait.jpg ou lien vers votre photo"
                className="h-10 w-full border border-[#DFD6C3] bg-white px-3 font-serif text-xs text-[#141A24]"
              />
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex min-h-[40px] items-center gap-2 border border-[#152238] bg-[#152238] px-4 py-2 font-serif text-xs text-[#F8F5EE] hover:bg-[#1B3B2B] cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-[#DFC07A]" />
                  <span>Importer un portrait</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePortraitUpload}
                    className="sr-only"
                  />
                </label>
                {aProposForm.portraitUrl && (
                  <button
                    type="button"
                    onClick={() => setAProposForm((p) => ({...p, portraitUrl: ''}))}
                    className="font-serif text-xs text-[#4E1D2B] underline underline-offset-4 cursor-pointer"
                  >
                    Retirer le portrait
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block font-display text-sm font-semibold text-[#141A24]">
                L’histoire du projet
              </label>
              <textarea
                rows={4}
                value={aProposForm.histoireProjet}
                onChange={(e) =>
                  setAProposForm((p) => ({...p, histoireProjet: e.target.value}))
                }
                className="mt-1.5 w-full border border-[#DFD6C3] bg-white p-3.5 font-serif text-sm leading-relaxed text-[#141A24]"
              />
            </div>

            <div>
              <label className="block font-display text-sm font-semibold text-[#141A24]">
                À propos de la créatrice
              </label>
              <textarea
                rows={4}
                value={aProposForm.quiSuisJe}
                onChange={(e) =>
                  setAProposForm((p) => ({...p, quiSuisJe: e.target.value}))
                }
                className="mt-1.5 w-full border border-[#DFD6C3] bg-white p-3.5 font-serif text-sm leading-relaxed text-[#141A24]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-display text-sm font-semibold text-[#141A24]">
                  Univers de prédilection
                </label>
                <textarea
                  rows={3}
                  value={aProposForm.universDePredilection}
                  onChange={(e) =>
                    setAProposForm((p) => ({
                      ...p,
                      universDePredilection: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full border border-[#DFD6C3] bg-white p-3 font-serif text-sm text-[#141A24]"
                />
              </div>

              <div>
                <label className="block font-display text-sm font-semibold text-[#141A24]">
                  Le mot de la créatrice
                </label>
                <textarea
                  rows={3}
                  value={aProposForm.noteDeGarance}
                  onChange={(e) =>
                    setAProposForm((p) => ({...p, noteDeGarance: e.target.value}))
                  }
                  className="mt-1.5 w-full border border-[#DFD6C3] bg-white p-3 font-serif text-sm text-[#141A24]"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="min-h-[44px] border border-[#0D1626] bg-[#0D1626] px-6 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#1B3B2B] hover:border-[#1B3B2B] cursor-pointer"
              >
                Enregistrer la page À propos
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Book Add / Edit Modal */}
      {editingBook !== undefined && (
        <BookFormModal
          initialBook={editingBook}
          taxonomy={taxonomy}
          onClose={() => setEditingBook(undefined)}
          onSave={(bookData) => {
            if (editingBook) {
              updateBook(editingBook.id, {...bookData, id: editingBook.id});
              showNotice(`« ${bookData.titre} » a été mis à jour.`);
            } else {
              const created = addBook(bookData);
              showNotice(`« ${created.titre} » a été ajouté à la bibliothèque.`);
            }
            setEditingBook(undefined);
          }}
        />
      )}

      {/* Publisher Add / Edit Modal */}
      {editingPublisher !== undefined && (
        <PublisherFormModal
          initialPublisher={editingPublisher}
          existingIds={new Set(maisonsEdition.map((m) => m.id))}
          onClose={() => setEditingPublisher(undefined)}
          onSave={(saved) => {
            if (editingPublisher) {
              updateMaisonsEdition(
                maisonsEdition.map((item) =>
                  item.id === editingPublisher.id ? saved : item,
                ),
              );
              showNotice(`Maison d’édition « ${saved.nom} » mise à jour.`);
            } else {
              updateMaisonsEdition([...maisonsEdition, saved]);
              showNotice(`Maison d’édition « ${saved.nom} » ajoutée à l’annuaire.`);
            }
            setEditingPublisher(undefined);
          }}
        />
      )}

      {/* Dossier Add / Edit Modal */}
      {editingDossier !== undefined && (
        <DossierFormModal
          initialDossier={editingDossier}
          existingIds={new Set(dossiers.map((d) => d.id))}
          onClose={() => setEditingDossier(undefined)}
          onSave={(saved) => {
            if (editingDossier) {
              updateDossiers(
                dossiers.map((item) => (item.id === editingDossier.id ? saved : item)),
              );
              showNotice(
                `Dossier « ${saved.titre} » mis à jour dans le brouillon local. Cliquez sur Exporter bibliotheque.json pour publier.`,
              );
            } else {
              updateDossiers([...dossiers, saved]);
              showNotice(`Nouveau dossier « ${saved.titre} » ajouté aux Coulisses du livre.`);
            }
            setEditingDossier(undefined);
          }}
        />
      )}

      {/* Confirmation Modal: Delete Dossier */}
      {confirmDeleteDossier && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1626]/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md border border-[#C8A252]/65 bg-[#F8F5EE] text-[#141A24] p-6 space-y-4">
            <h3 className="font-display text-xl font-semibold">
              Supprimer ce dossier éditorial ?
            </h3>
            <p className="font-serif text-sm text-[#4A5362]">
              Voulez-vous retirer{' '}
              <strong className="text-[#141A24]">
                « {confirmDeleteDossier.titre} »
              </strong>{' '}
              de la rubrique Coulisses du livre ?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteDossier(null)}
                className="min-h-[40px] border border-[#DFD6C3] bg-white px-4 py-2 font-serif text-xs text-[#141A24] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = dossiers.filter(
                    (d) => d.id !== confirmDeleteDossier.id,
                  );
                  updateDossiers(next);
                  showNotice(`Dossier « ${confirmDeleteDossier.titre} » supprimé.`);
                  setConfirmDeleteDossier(null);
                }}
                className="min-h-[40px] bg-[#4E1D2B] px-4 py-2 font-serif text-xs font-medium text-[#F8F5EE] cursor-pointer"
              >
                Supprimer le dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Delete Publisher */}
      {confirmDeletePublisher && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1626]/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md border border-[#C8A252]/65 bg-[#F8F5EE] text-[#141A24] p-6 space-y-4">
            <h3 className="font-display text-xl font-semibold">
              Retirer cette maison d’édition ?
            </h3>
            <p className="font-serif text-sm text-[#4A5362]">
              Voulez-vous retirer{' '}
              <strong className="text-[#141A24]">
                « {confirmDeletePublisher.nom} »
              </strong>{' '}
              de la page Maisons d’édition ? Les livres du catalogue ne seront pas
              supprimés.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeletePublisher(null)}
                className="min-h-[40px] border border-[#DFD6C3] bg-white px-4 py-2 font-serif text-xs text-[#141A24] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = maisonsEdition.filter(
                    (m) => m.id !== confirmDeletePublisher.id,
                  );
                  updateMaisonsEdition(next);
                  showNotice(
                    `Maison d’édition « ${confirmDeletePublisher.nom} » retirée.`,
                  );
                  setConfirmDeletePublisher(null);
                }}
                className="min-h-[40px] bg-[#4E1D2B] px-4 py-2 font-serif text-xs font-medium text-[#F8F5EE] cursor-pointer"
              >
                Retirer de l’annuaire
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Delete Single Book */}
      {confirmDeleteBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1626]/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md border border-[#C8A252]/65 bg-[#F8F5EE] text-[#141A24] p-6 space-y-4">
            <h3 className="font-display text-xl font-semibold">
              Supprimer ce livre ?
            </h3>
            <p className="font-serif text-sm text-[#4A5362]">
              Voulez-vous vraiment retirer{' '}
              <strong className="text-[#141A24]">« {confirmDeleteBook.titre} »</strong>{' '}
              de votre catalogue local ?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteBook(null)}
                className="min-h-[40px] border border-[#DFD6C3] bg-white px-4 py-2 font-serif text-xs text-[#141A24] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteBook(confirmDeleteBook.id);
                  showNotice(`« ${confirmDeleteBook.titre} » a été supprimé.`);
                  setConfirmDeleteBook(null);
                }}
                className="min-h-[40px] bg-[#4E1D2B] px-4 py-2 font-serif text-xs font-medium text-[#F8F5EE] cursor-pointer"
              >
                Supprimer définitivement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Delete All Sample Books */}
      {confirmDeleteSamples && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1626]/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md border border-[#C8A252]/65 bg-[#F8F5EE] text-[#141A24] p-6 space-y-4">
            <h3 className="font-display text-xl font-semibold">
              Supprimer tous les livres d’exemple ?
            </h3>
            <p className="font-serif text-sm text-[#4A5362]">
              Cette action retirera les {sampleBookCount} livres fictifs d’exemple afin
              de laisser place uniquement à vos véritables lectures.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteSamples(false)}
                className="min-h-[40px] border border-[#DFD6C3] bg-white px-4 py-2 font-serif text-xs text-[#141A24] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  const removed = deleteAllSampleBooks();
                  showNotice(`${removed} livre(s) d’exemple supprimés.`);
                  setConfirmDeleteSamples(false);
                }}
                className="min-h-[40px] bg-[#4E1D2B] px-4 py-2 font-serif text-xs font-medium text-[#F8F5EE] cursor-pointer"
              >
                Supprimer les exemples
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Reset Local Draft */}
      {confirmResetDraft && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1626]/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md border border-[#C8A252]/65 bg-[#F8F5EE] text-[#141A24] p-6 space-y-4">
            <h3 className="font-display text-xl font-semibold">
              Annuler les brouillons locaux ?
            </h3>
            <p className="font-serif text-sm text-[#4A5362]">
              Toutes les modifications non exportées enregistrées dans ce navigateur
              seront effacées et remplacées par le fichier publié{' '}
              <code>bibliotheque.json</code>.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetDraft(false)}
                className="min-h-[40px] border border-[#DFD6C3] bg-white px-4 py-2 font-serif text-xs text-[#141A24] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  resetLocalDraft();
                  setConfirmResetDraft(false);
                  showNotice('Les brouillons locaux ont été réinitialisés.');
                }}
                className="min-h-[40px] bg-[#0D1626] px-4 py-2 font-serif text-xs font-medium text-[#F8F5EE] cursor-pointer"
              >
                Réinitialiser
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
