import React, {useState} from 'react';
import {Layers, Plus, Trash2, X} from 'lucide-react';
import {PUBLISHER_CATEGORIES} from '../../data/defaultPublishers';
import {
  MaisonEdition,
  MaisonEditionCategorie,
  MaisonEditionLabel,
} from '../../types/library';
import {slugify} from '../../utils/libraryEngine';

interface PublisherFormModalProps {
  initialPublisher?: MaisonEdition | null;
  existingIds: Set<string>;
  onSave: (publisher: MaisonEdition) => void;
  onClose: () => void;
}

const EDITABLE_CATEGORIES = PUBLISHER_CATEGORIES.filter(
  (c): c is {id: MaisonEditionCategorie; label: string; shortLabel: string; description: string} =>
    c.id !== 'tous',
);

export function PublisherFormModal({
  initialPublisher,
  existingIds,
  onSave,
  onClose,
}: PublisherFormModalProps) {
  const isEditing = Boolean(initialPublisher);

  const [nom, setNom] = useState(initialPublisher?.nom ?? '');
  const [categorie, setCategorie] = useState<MaisonEditionCategorie>(
    initialPublisher?.categorie ?? 'specialise',
  );
  const [description, setDescription] = useState(initialPublisher?.description ?? '');
  const [labels, setLabels] = useState<MaisonEditionLabel[]>(
    initialPublisher?.labels ? initialPublisher.labels.map((l) => ({...l})) : [],
  );
  const [aliasesRaw, setAliasesRaw] = useState(
    (initialPublisher?.editeursAssocies ?? []).join(', '),
  );
  const [newLabelNom, setNewLabelNom] = useState('');
  const [newLabelDescription, setNewLabelDescription] = useState('');
  const [formError, setFormError] = useState('');

  const handleAddLabel = () => {
    const cleanedNom = newLabelNom.trim();
    if (!cleanedNom) return;
    setLabels((prev) => [
      ...prev,
      {nom: cleanedNom, description: newLabelDescription.trim()},
    ]);
    setNewLabelNom('');
    setNewLabelDescription('');
  };

  const handleUpdateLabel = (
    index: number,
    field: 'nom' | 'description',
    value: string,
  ) => {
    setLabels((prev) =>
      prev.map((item, idx) => (idx === index ? {...item, [field]: value} : item)),
    );
  };

  const handleRemoveLabel = (index: number) => {
    setLabels((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedNom = nom.trim();
    if (!cleanedNom) {
      setFormError('Le nom de la maison d’édition est obligatoire.');
      return;
    }

    const cleanedLabels = labels
      .map((l) => ({nom: l.nom.trim(), description: l.description.trim()}))
      .filter((l) => l.nom.length > 0);

    // Include any unsaved draft label the user typed in the add row
    if (newLabelNom.trim()) {
      cleanedLabels.push({
        nom: newLabelNom.trim(),
        description: newLabelDescription.trim(),
      });
    }

    const aliases = aliasesRaw
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    let id = initialPublisher?.id ?? slugify(cleanedNom);
    if (!initialPublisher && existingIds.has(id)) {
      let suffix = 2;
      while (existingIds.has(`${id}-${suffix}`)) {
        suffix += 1;
      }
      id = `${id}-${suffix}`;
    }

    onSave({
      id,
      nom: cleanedNom,
      categorie,
      description: description.trim(),
      labels: cleanedLabels,
      editeursAssocies: aliases.length > 0 ? aliases : undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1626]/75 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={
        isEditing ? 'Modifier une maison d’édition' : 'Ajouter une maison d’édition'
      }
    >
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col border border-[#C8A252]/65 bg-[#F8F5EE] text-[#141A24] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#C8A252]/35 bg-[#0D1626] px-6 py-4 text-[#F8F5EE]">
          <h2 className="font-display text-xl font-semibold">
            {isEditing
              ? 'Modifier la maison d’édition'
              : 'Ajouter une maison d’édition'}
          </h2>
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
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {formError && (
            <div
              role="alert"
              className="border border-[#4E1D2B] bg-[#4E1D2B]/10 px-4 py-3 font-serif text-sm text-[#4E1D2B]"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-display text-sm font-semibold text-[#141A24]">
                Nom de la maison d’édition *
              </label>
              <input
                type="text"
                required
                value={nom}
                onChange={(e) => {
                  setNom(e.target.value);
                  setFormError('');
                }}
                placeholder="Ex. : Bragelonne, De Saxus, Lumen…"
                className="mt-1.5 h-11 w-full border border-[#DFD6C3] bg-white px-3.5 font-serif text-sm text-[#141A24] focus:border-[#C8A252] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-display text-sm font-semibold text-[#141A24]">
                Famille éditoriale
              </label>
              <select
                value={categorie}
                onChange={(e) =>
                  setCategorie(e.target.value as MaisonEditionCategorie)
                }
                className="mt-1.5 h-11 w-full border border-[#DFD6C3] bg-white px-3.5 font-serif text-sm text-[#141A24] focus:border-[#C8A252] focus:outline-none cursor-pointer"
              >
                {EDITABLE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-display text-sm font-semibold text-[#141A24]">
              Présentation & ligne éditoriale
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrivez l’identité de la maison, sa ligne fantasy/romantasy et ce qui fait sa singularité…"
              className="mt-1.5 w-full border border-[#DFD6C3] bg-white p-3.5 font-serif text-sm leading-relaxed text-[#141A24] focus:border-[#C8A252] focus:outline-none"
            />
          </div>

          {/* Labels & Collections Management */}
          <div className="border border-[#DFD6C3] bg-[#F1ECE1] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#4E1D2B]" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold text-[#141A24]">
                  Labels & collections associés ({labels.length})
                </h3>
              </div>
              <span className="font-serif text-xs text-[#4A5362]">
                Inclus automatiquement dans le filtre catalogue
              </span>
            </div>

            {labels.length > 0 && (
              <div className="space-y-3">
                {labels.map((label, idx) => (
                  <div
                    key={idx}
                    className="border border-[#DFD6C3] bg-[#FCFBF7] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={label.nom}
                        onChange={(e) =>
                          handleUpdateLabel(idx, 'nom', e.target.value)
                        }
                        placeholder="Nom du label (ex. Sabran, Calix, Milady…)"
                        className="h-9 flex-1 border border-[#DFD6C3] bg-white px-3 font-serif text-sm font-medium text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveLabel(idx)}
                        aria-label={`Supprimer le label ${label.nom}`}
                        className="inline-flex h-9 items-center gap-1 border border-[#4E1D2B]/40 bg-white px-2.5 font-serif text-xs text-[#4E1D2B] hover:bg-[#4E1D2B] hover:text-[#F8F5EE] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Retirer</span>
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={label.description}
                      onChange={(e) =>
                        handleUpdateLabel(idx, 'description', e.target.value)
                      }
                      placeholder="Courte explication de ce que publie ce label…"
                      className="w-full border border-[#DFD6C3] bg-white p-2.5 font-serif text-xs leading-relaxed text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Add new label row */}
            <div className="border-t border-[#DFD6C3] pt-4 space-y-2.5">
              <p className="font-serif text-xs font-medium text-[#152238]">
                Ajouter un nouveau label ou une collection :
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <input
                  type="text"
                  value={newLabelNom}
                  onChange={(e) => setNewLabelNom(e.target.value)}
                  placeholder="Nom du label"
                  className="sm:col-span-4 h-10 border border-[#DFD6C3] bg-white px-3 font-serif text-sm text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                />
                <input
                  type="text"
                  value={newLabelDescription}
                  onChange={(e) => setNewLabelDescription(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddLabel();
                    }
                  }}
                  placeholder="Explication courte de la ligne éditoriale du label…"
                  className="sm:col-span-6 h-10 border border-[#DFD6C3] bg-white px-3 font-serif text-sm text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddLabel}
                  disabled={!newLabelNom.trim()}
                  className="sm:col-span-2 inline-flex h-10 items-center justify-center gap-1 border border-[#1B3B2B] bg-[#1B3B2B] px-3 font-serif text-xs text-[#F8F5EE] hover:bg-[#244D39] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ajouter</span>
                </button>
              </div>
            </div>
          </div>

          {/* Optional matching aliases */}
          <div>
            <label className="block font-display text-sm font-semibold text-[#141A24]">
              Variantes de nom pour le compteur & le filtre catalogue (facultatif)
            </label>
            <input
              type="text"
              value={aliasesRaw}
              onChange={(e) => setAliasesRaw(e.target.value)}
              placeholder="Ex. : De Saxus, Éditions De Saxus, Sabran, Pal, Roncière (séparés par des virgules)"
              className="mt-1.5 h-10 w-full border border-[#DFD6C3] bg-white px-3 font-serif text-xs text-[#141A24] focus:border-[#C8A252] focus:outline-none"
            />
            <p className="mt-1 font-serif text-[11px] text-[#4A5362]">
              Le nom principal et tous les labels ci-dessus sont déjà pris en compte
              automatiquement. Ajoutez ici d’éventuelles variantes orthographiques
              présentes sur les fiches livres (ex. « PKJ » pour Pocket Jeunesse).
            </p>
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
              {isEditing
                ? 'Enregistrer la maison d’édition'
                : 'Ajouter cette maison d’édition'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
