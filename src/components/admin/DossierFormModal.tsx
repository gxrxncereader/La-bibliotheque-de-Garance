import React, {useState} from 'react';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  BookOpen,
  ChevronDown,
  ChevronRight,
  List,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  DossierChiffreCle,
  DossierEditorial,
  DossierSectionPresentation,
} from '../../types/library';
import {slugify} from '../../utils/libraryEngine';

interface DossierFormModalProps {
  initialDossier?: DossierEditorial | null;
  existingIds: Set<string>;
  onSave: (dossier: DossierEditorial) => void;
  onClose: () => void;
}

interface EditableListeItem {
  titre: string;
  valeur: string;
  detail: string;
  elementsRaw: string;
}

interface EditableSection {
  id: string;
  titreSection: string;
  presentation: DossierSectionPresentation;
  contenu: string;
  liste: EditableListeItem[];
}

const PRESENTATION_OPTIONS: {value: DossierSectionPresentation; label: string}[] = [
  {value: 'texte', label: 'Texte éditorial'},
  {value: 'groupes', label: 'Cartes acteurs / groupes (CA, imprints)'},
  {value: 'liste', label: 'Liste structurée (maisons, étapes, règles)'},
  {
    value: 'annuaire',
    label: 'Annuaire filtrable (librairies par ville / code postal)',
  },
  {value: 'encadre', label: 'Encadré éditorial (nuance, sources, rappel)'},
];

function createEmptySection(index: number): EditableSection {
  return {
    id: `section-${Date.now()}-${index}`,
    titreSection: '',
    presentation: 'texte',
    contenu: '',
    liste: [],
  };
}

export function DossierFormModal({
  initialDossier,
  existingIds,
  onSave,
  onClose,
}: DossierFormModalProps) {
  const isEditing = Boolean(initialDossier);

  const [titre, setTitre] = useState(initialDossier?.titre ?? '');
  const [sousTitre, setSousTitre] = useState(initialDossier?.sousTitre ?? '');
  const [badge, setBadge] = useState(initialDossier?.badge ?? 'Dossier éditorial');
  const [dateMiseAJour, setDateMiseAJour] = useState(
    initialDossier?.dateMiseAJour ??
      new Date().toLocaleDateString('fr-FR', {month: 'long', year: 'numeric'}),
  );

  const [chiffresCles, setChiffresCles] = useState<DossierChiffreCle[]>(
    initialDossier?.chiffresCles
      ? initialDossier.chiffresCles.map((c) => ({
          valeur: c.valeur,
          libelle: c.libelle,
          precision: c.precision ?? '',
        }))
      : [],
  );

  const [sections, setSections] = useState<EditableSection[]>(() =>
    initialDossier?.sections && initialDossier.sections.length > 0
      ? initialDossier.sections.map((s) => ({
          id: s.id,
          titreSection: s.titreSection,
          presentation: s.presentation ?? 'texte',
          contenu: s.contenu,
          liste: (s.liste ?? []).map((item) => ({
            titre: item.titre,
            valeur: item.valeur ?? '',
            detail: item.detail ?? '',
            elementsRaw: (item.elements ?? []).join('\n'),
          })),
        }))
      : [createEmptySection(0)],
  );

  // Open first section by default when editing long dossiers so the modal stays scannable
  const [openSectionIds, setOpenSectionIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (sections[0]) {
      initial[sections[0].id] = true;
    }
    return initial;
  });

  const [formError, setFormError] = useState('');

  const toggleSectionOpen = (id: string) => {
    setOpenSectionIds((prev) => ({...prev, [id]: !prev[id]}));
  };

  // --- Chiffres clés handlers ---
  const handleAddChiffre = () => {
    setChiffresCles((prev) => [...prev, {valeur: '', libelle: '', precision: ''}]);
  };

  const handleUpdateChiffre = (
    index: number,
    field: keyof DossierChiffreCle,
    value: string,
  ) => {
    setChiffresCles((prev) =>
      prev.map((item, idx) => (idx === index ? {...item, [field]: value} : item)),
    );
  };

  const handleRemoveChiffre = (index: number) => {
    setChiffresCles((prev) => prev.filter((_, idx) => idx !== index));
  };

  // --- Sections handlers ---
  const handleAddSection = () => {
    const next = createEmptySection(sections.length);
    setSections((prev) => [...prev, next]);
    setOpenSectionIds((prev) => ({...prev, [next.id]: true}));
  };

  const handleUpdateSection = (
    index: number,
    patch: Partial<EditableSection>,
  ) => {
    setSections((prev) =>
      prev.map((sec, idx) => (idx === index ? {...sec, ...patch} : sec)),
    );
  };

  const handleMoveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    setSections((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const handleRemoveSection = (index: number) => {
    setSections((prev) => prev.filter((_, idx) => idx !== index));
  };

  // --- Structured list items handlers ---
  const handleAddListeItem = (sectionIndex: number) => {
    setSections((prev) =>
      prev.map((sec, idx) =>
        idx === sectionIndex
          ? {
              ...sec,
              liste: [
                ...sec.liste,
                {titre: '', valeur: '', detail: '', elementsRaw: ''},
              ],
            }
          : sec,
      ),
    );
  };

  const handleUpdateListeItem = (
    sectionIndex: number,
    itemIndex: number,
    field: keyof EditableListeItem,
    value: string,
  ) => {
    setSections((prev) =>
      prev.map((sec, idx) => {
        if (idx !== sectionIndex) return sec;
        return {
          ...sec,
          liste: sec.liste.map((item, i) =>
            i === itemIndex ? {...item, [field]: value} : item,
          ),
        };
      }),
    );
  };

  const handleRemoveListeItem = (sectionIndex: number, itemIndex: number) => {
    setSections((prev) =>
      prev.map((sec, idx) => {
        if (idx !== sectionIndex) return sec;
        return {
          ...sec,
          liste: sec.liste.filter((_, i) => i !== itemIndex),
        };
      }),
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTitre = titre.trim();
    if (!cleanedTitre) {
      setFormError('Le titre du dossier est obligatoire.');
      return;
    }

    const cleanedChiffres = chiffresCles
      .map((c) => {
        const valeur = c.valeur.trim();
        const libelle = c.libelle.trim();
        const precision = (c.precision ?? '').trim();
        if (!valeur && !libelle) return null;
        return precision ? {valeur, libelle, precision} : {valeur, libelle};
      })
      .filter((c): c is DossierChiffreCle => c !== null);

    const usedSectionIds = new Set<string>();
    const cleanedSections = sections
      .map((sec, index) => {
        const titreSection = sec.titreSection.trim();
        const contenu = sec.contenu.trim();
        const cleanedListe = sec.liste
          .map((item) => {
            const itemTitre = item.titre.trim();
            const valeur = item.valeur.trim();
            const detail = item.detail.trim();
            const elements = item.elementsRaw
              .split(/\r?\n/)
              .map((el) => el.trim())
              .filter(Boolean);
            if (!itemTitre && !detail && elements.length === 0) return null;
            return {
              titre: itemTitre || 'Élément',
              ...(valeur ? {valeur} : {}),
              ...(detail ? {detail} : {}),
              ...(elements.length > 0 ? {elements} : {}),
            };
          })
          .filter((item): item is NonNullable<typeof item> => item !== null);

        if (!titreSection && !contenu && cleanedListe.length === 0) {
          return null;
        }

        let secId =
          sec.id && !sec.id.startsWith('section-')
            ? sec.id
            : slugify(titreSection) || `section-${index + 1}`;
        while (usedSectionIds.has(secId)) {
          secId = `${secId}-${index + 1}`;
        }
        usedSectionIds.add(secId);

        return {
          id: secId,
          titreSection: titreSection || `Section ${index + 1}`,
          presentation: sec.presentation,
          contenu,
          ...(cleanedListe.length > 0 ? {liste: cleanedListe} : {}),
        };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null);

    if (cleanedSections.length === 0) {
      setFormError('Ajoutez au moins une section avec un titre ou du contenu.');
      return;
    }

    let id = initialDossier?.id ?? slugify(cleanedTitre);
    if (!id) id = `dossier-${Date.now()}`;
    if (!initialDossier && existingIds.has(id)) {
      let suffix = 2;
      while (existingIds.has(`${id}-${suffix}`)) {
        suffix += 1;
      }
      id = `${id}-${suffix}`;
    }

    onSave({
      id,
      titre: cleanedTitre,
      sousTitre: sousTitre.trim(),
      badge: badge.trim() || 'Dossier éditorial',
      dateMiseAJour: dateMiseAJour.trim() || '2026',
      chiffresCles: cleanedChiffres,
      sections: cleanedSections,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1626]/75 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Modifier le dossier éditorial' : 'Créer un dossier éditorial'}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col border border-[#C8A252]/65 bg-[#F8F5EE] text-[#141A24] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#C8A252]/35 bg-[#0D1626] px-6 py-4 text-[#F8F5EE]">
          <div>
            <p className="font-serif text-[11px] italic tracking-[0.14em] text-[#DFC07A]">
              Coulisses du livre · Éditeur de dossier
            </p>
            <h2 className="font-display text-xl font-semibold">
              {isEditing ? 'Modifier le dossier éditorial' : 'Ajouter un nouveau dossier'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="inline-flex h-10 w-10 items-center justify-center border border-[#C8A252]/40 text-[#EAE3D2] hover:text-[#F8F5EE] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {formError && (
            <div
              role="alert"
              className="border border-[#4E1D2B] bg-[#4E1D2B]/10 px-4 py-3 font-serif text-sm text-[#4E1D2B]"
            >
              {formError}
            </div>
          )}

          {/* 1. Métadonnées principales */}
          <div className="border border-[#DFD6C3] bg-[#FCFBF7] p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#4E1D2B]" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-[#141A24]">
                En-tête du dossier
              </h3>
            </div>

            <div>
              <label className="block font-display text-sm font-semibold text-[#141A24]">
                Titre du dossier *
              </label>
              <input
                type="text"
                required
                value={titre}
                onChange={(e) => {
                  setTitre(e.target.value);
                  setFormError('');
                }}
                placeholder="Ex. : La carte de l'édition : Qui possède quoi en France ?"
                className="mt-1.5 h-11 w-full border border-[#DFD6C3] bg-white px-3.5 font-serif text-sm text-[#141A24] focus:border-[#C8A252] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-display text-sm font-semibold text-[#141A24]">
                Sous-titre / Chapô
              </label>
              <textarea
                rows={2}
                value={sousTitre}
                onChange={(e) => setSousTitre(e.target.value)}
                placeholder="Phrase d’accroche affichée sous le titre du dossier…"
                className="mt-1.5 w-full border border-[#DFD6C3] bg-white p-3 font-serif text-sm leading-relaxed text-[#141A24] focus:border-[#C8A252] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-display text-sm font-semibold text-[#141A24]">
                  Badge thématique
                </label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="Ex. : Enquête · Édition française"
                  className="mt-1.5 h-10 w-full border border-[#DFD6C3] bg-white px-3 font-serif text-sm text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-display text-sm font-semibold text-[#141A24]">
                  Date de mise à jour / Référence
                </label>
                <input
                  type="text"
                  value={dateMiseAJour}
                  onChange={(e) => setDateMiseAJour(e.target.value)}
                  placeholder="Ex. : Données 2025 / Livres Hebdo 2026"
                  className="mt-1.5 h-10 w-full border border-[#DFD6C3] bg-white px-3 font-serif text-sm text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 2. Chiffres clés */}
          <div className="border border-[#DFD6C3] bg-[#F1ECE1] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#4E1D2B]" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold text-[#141A24]">
                  Chiffres clés en bandeau ({chiffresCles.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={handleAddChiffre}
                className="inline-flex h-9 items-center gap-1.5 border border-[#1B3B2B] bg-[#1B3B2B] px-3 font-serif text-xs text-[#F8F5EE] hover:bg-[#244D39] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ajouter un chiffre clé</span>
              </button>
            </div>

            {chiffresCles.length === 0 ? (
              <p className="font-serif text-xs italic text-[#4A5362]">
                Aucun chiffre clé pour l’instant. Vous pouvez en ajouter jusqu’à 4 pour le bandeau de synthèse.
              </p>
            ) : (
              <div className="space-y-2.5">
                {chiffresCles.map((chiffre, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 border border-[#DFD6C3] bg-[#FCFBF7] p-3"
                  >
                    <input
                      type="text"
                      value={chiffre.valeur}
                      onChange={(e) => handleUpdateChiffre(idx, 'valeur', e.target.value)}
                      placeholder="Valeur (ex. 75 %)"
                      className="sm:col-span-3 h-9 border border-[#DFD6C3] bg-white px-2.5 font-serif text-xs font-semibold text-[#4E1D2B] focus:border-[#C8A252] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={chiffre.libelle}
                      onChange={(e) => handleUpdateChiffre(idx, 'libelle', e.target.value)}
                      placeholder="Libellé (ex. 5 grands groupes)"
                      className="sm:col-span-4 h-9 border border-[#DFD6C3] bg-white px-2.5 font-serif text-xs text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={chiffre.precision ?? ''}
                      onChange={(e) =>
                        handleUpdateChiffre(idx, 'precision', e.target.value)
                      }
                      placeholder="Précision facultative…"
                      className="sm:col-span-4 h-9 border border-[#DFD6C3] bg-white px-2.5 font-serif text-xs text-[#4A5362] focus:border-[#C8A252] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveChiffre(idx)}
                      aria-label="Supprimer ce chiffre clé"
                      className="sm:col-span-1 inline-flex h-9 items-center justify-center border border-[#4E1D2B]/35 bg-white text-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. Sections du dossier */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <List className="h-4 w-4 text-[#4E1D2B]" aria-hidden="true" />
                <h3 className="font-display text-lg font-semibold text-[#141A24]">
                  Sections du dossier ({sections.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={handleAddSection}
                className="inline-flex h-9 items-center gap-1.5 border border-[#1B3B2B] bg-[#1B3B2B] px-3.5 font-serif text-xs text-[#F8F5EE] hover:bg-[#244D39] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ajouter une section</span>
              </button>
            </div>

            <div className="space-y-3">
              {sections.map((section, sIdx) => {
                const isOpen = Boolean(openSectionIds[section.id]);
                return (
                  <div
                    key={section.id}
                    className="border border-[#DFD6C3] bg-[#FCFBF7]"
                  >
                    {/* Section accordion header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F1ECE1] px-4 py-3 border-b border-[#DFD6C3]/80">
                      <button
                        type="button"
                        onClick={() => toggleSectionOpen(section.id)}
                        className="flex flex-1 min-w-0 items-center gap-2 text-left cursor-pointer"
                      >
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4 shrink-0 text-[#4E1D2B]" />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0 text-[#4E1D2B]" />
                        )}
                        <span className="font-serif text-xs font-semibold tabular-nums text-[#9E7D38]">
                          {String(sIdx + 1).padStart(2, '0')}.
                        </span>
                        <span className="font-display text-sm sm:text-base font-semibold text-[#141A24] truncate">
                          {section.titreSection || 'Section sans titre'}
                        </span>
                        {section.liste.length > 0 && (
                          <span className="shrink-0 font-serif text-[11px] text-[#4A5362]">
                            ({section.liste.length}{' '}
                            {section.liste.length > 1 ? 'éléments' : 'élément'})
                          </span>
                        )}
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={sIdx === 0}
                          onClick={() => handleMoveSection(sIdx, -1)}
                          aria-label="Monter la section"
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#DFD6C3] bg-white text-[#141A24] hover:border-[#C8A252] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={sIdx === sections.length - 1}
                          onClick={() => handleMoveSection(sIdx, 1)}
                          aria-label="Descendre la section"
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#DFD6C3] bg-white text-[#141A24] hover:border-[#C8A252] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSection(sIdx)}
                          aria-label="Supprimer cette section"
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#4E1D2B]/35 bg-white text-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Section body */}
                    {isOpen && (
                      <div className="p-4 sm:p-5 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                          <div className="sm:col-span-7">
                            <label className="block font-display text-xs font-semibold text-[#141A24]">
                              Titre de la section
                            </label>
                            <input
                              type="text"
                              value={section.titreSection}
                              onChange={(e) =>
                                handleUpdateSection(sIdx, {
                                  titreSection: e.target.value,
                                })
                              }
                              placeholder="Ex. : Les géants de l'édition (CA 2025)"
                              className="mt-1 h-10 w-full border border-[#DFD6C3] bg-white px-3 font-serif text-sm text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-5">
                            <label className="block font-display text-xs font-semibold text-[#141A24]">
                              Style de mise en page
                            </label>
                            <select
                              value={section.presentation}
                              onChange={(e) =>
                                handleUpdateSection(sIdx, {
                                  presentation: e.target
                                    .value as DossierSectionPresentation,
                                })
                              }
                              className="mt-1 h-10 w-full border border-[#DFD6C3] bg-white px-3 font-serif text-xs text-[#141A24] focus:border-[#C8A252] focus:outline-none cursor-pointer"
                            >
                              {PRESENTATION_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block font-display text-xs font-semibold text-[#141A24]">
                            Texte éditorial (séparez les paragraphes par une ligne vide)
                          </label>
                          <textarea
                            rows={4}
                            value={section.contenu}
                            onChange={(e) =>
                              handleUpdateSection(sIdx, {contenu: e.target.value})
                            }
                            placeholder="Rédigez le texte principal de cette section…"
                            className="mt-1 w-full border border-[#DFD6C3] bg-white p-3 font-serif text-sm leading-relaxed text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                          />
                        </div>

                        {/* Structured list inside this section */}
                        <div className="border-t border-[#DFD6C3] pt-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-display text-xs font-semibold text-[#152238]">
                              {section.presentation === 'annuaire'
                                ? `Entrées de l’annuaire des librairies (${section.liste.length})`
                                : `Liste structurée / Cartes associées (${section.liste.length})`}
                            </p>
                            <button
                              type="button"
                              onClick={() => handleAddListeItem(sIdx)}
                              className="inline-flex h-8 items-center gap-1 border border-[#152238] bg-[#152238] px-2.5 font-serif text-xs text-[#F8F5EE] hover:bg-[#1B3B2B] cursor-pointer"
                            >
                              <Plus className="h-3 w-3" aria-hidden="true" />
                              <span>
                                {section.presentation === 'annuaire'
                                  ? 'Ajouter une ville / librairie'
                                  : 'Ajouter un élément'}
                              </span>
                            </button>
                          </div>

                          {section.liste.length > 0 && (
                            <div className="space-y-2.5">
                              {section.liste.map((item, iIdx) => (
                                <div
                                  key={iIdx}
                                  className="border border-[#DFD6C3] bg-[#F8F5EE] p-3 space-y-2"
                                >
                                  <div className="flex flex-wrap items-center gap-2">
                                    <input
                                      type="text"
                                      value={item.titre}
                                      onChange={(e) =>
                                        handleUpdateListeItem(
                                          sIdx,
                                          iIdx,
                                          'titre',
                                          e.target.value,
                                        )
                                      }
                                      placeholder={
                                        section.presentation === 'annuaire'
                                          ? 'Ville (code postal) — ex. Bordeaux (33000)'
                                          : 'Titre (ex. Hachette Livre, Les Relay…)'
                                      }
                                      className="h-9 flex-1 min-w-[180px] border border-[#DFD6C3] bg-white px-2.5 font-serif text-xs font-semibold text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                                    />
                                    <input
                                      type="text"
                                      value={item.valeur}
                                      onChange={(e) =>
                                        handleUpdateListeItem(
                                          sIdx,
                                          iIdx,
                                          'valeur',
                                          e.target.value,
                                        )
                                      }
                                      placeholder={
                                        section.presentation === 'annuaire'
                                          ? 'Romance / Romantasy ou Imaginaire'
                                          : 'Chiffre / Étiquette (ex. CA : 1,35 Md€)'
                                      }
                                      className="h-9 w-full sm:w-56 border border-[#DFD6C3] bg-white px-2.5 font-serif text-xs text-[#4E1D2B] focus:border-[#C8A252] focus:outline-none"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveListeItem(sIdx, iIdx)}
                                      aria-label="Retirer cet élément"
                                      className="inline-flex h-9 w-9 items-center justify-center border border-[#4E1D2B]/35 bg-white text-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>

                                  {section.presentation !== 'annuaire' && (
                                    <textarea
                                      rows={2}
                                      value={item.detail}
                                      onChange={(e) =>
                                        handleUpdateListeItem(
                                          sIdx,
                                          iIdx,
                                          'detail',
                                          e.target.value,
                                        )
                                      }
                                      placeholder="Explication ou contexte (facultatif)…"
                                      className="w-full border border-[#DFD6C3] bg-white p-2 font-serif text-xs leading-relaxed text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                                    />
                                  )}

                                  <div>
                                    <textarea
                                      rows={section.presentation === 'annuaire' ? 2 : 3}
                                      value={item.elementsRaw}
                                      onChange={(e) =>
                                        handleUpdateListeItem(
                                          sIdx,
                                          iIdx,
                                          'elementsRaw',
                                          e.target.value,
                                        )
                                      }
                                      placeholder={
                                        section.presentation === 'annuaire'
                                          ? 'Une librairie par ligne (ex. Books Apothecary)'
                                          : 'Un élément / label par ligne (ex. Bragelonne, Rageot…)'
                                      }
                                      className="w-full border border-[#DFD6C3] bg-white p-2 font-serif text-xs leading-relaxed text-[#4A5362] focus:border-[#C8A252] focus:outline-none"
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#DFD6C3] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] border border-[#DFD6C3] bg-white px-5 py-2 font-serif text-sm text-[#141A24] hover:bg-[#F1ECE1] cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[44px] border border-[#0D1626] bg-[#0D1626] px-6 py-2 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#1B3B2B] hover:border-[#1B3B2B] cursor-pointer"
            >
              {isEditing ? 'Enregistrer le dossier' : 'Ajouter ce dossier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
