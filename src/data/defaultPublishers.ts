import {
  Livre,
  MaisonEdition,
  MaisonEditionCategorie,
} from '../types/library';

export const PUBLISHER_CATEGORIES: {
  id: 'tous' | MaisonEditionCategorie;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'tous',
    label: 'Toutes les maisons',
    shortLabel: 'Toutes',
    description: 'L’ensemble des maisons d’édition et labels de l’imaginaire répertoriés.',
  },
  {
    id: 'specialise',
    label: 'Imaginaire & Spécialisées',
    shortLabel: 'Imaginaire',
    description:
      'Éditeurs dédiés à la fantasy épique, historique, sombre, mythologique ou littéraire.',
  },
  {
    id: 'romantasy',
    label: 'Romantasy & New Adult',
    shortLabel: 'Romantasy',
    description:
      'Maisons phares de la romantasy, de la romance fantastique et des éditions collector.',
  },
  {
    id: 'jeunesse',
    label: 'Jeunesse & Young Adult',
    shortLabel: 'Young Adult',
    description:
      'Catalogues incontournables des sagas initiatiques, mondes magiques et fantasy YA.',
  },
  {
    id: 'generaliste',
    label: 'Grandes maisons & Poche',
    shortLabel: 'Grandes maisons',
    description:
      'Maisons historiques et labels grand format ou poche ouvrant la fantasy au plus grand nombre.',
  },
];

export const DEFAULT_PUBLISHERS: MaisonEdition[] = [
  {
    id: 'bragelonne',
    nom: 'Bragelonne',
    categorie: 'specialise',
    description:
      'Pilier historique de la fantasy francophone depuis l’an 2000, Bragelonne publie aussi bien les grands cycles d’heroic et d’epic fantasy que la fantasy sombre, la romantasy et les plumes francophones de premier plan.',
    labels: [
      {
        nom: 'Milady',
        description:
          'Label dédié à la fantasy accessible, à l’urban fantasy, à la bit-lit et à la romance paranormale, célèbre pour ses sagas cultes.',
      },
      {
        nom: 'Big Bang',
        description:
          'Collection contemporaine mêlant young adult, new adult et fantasy moderne aux intrigues rythmées et immersives.',
      },
      {
        nom: 'Castelmore',
        description:
          'Label jeunesse et young adult consacré aux romans d’aventure, aux mondes magiques et aux récits initiatiques.',
      },
    ],
    editeursAssocies: ['Bragelonne', 'Milady', 'Big Bang', 'Castelmore', 'Bragelonne Poche'],
  },
  {
    id: 'de-saxus',
    nom: 'De Saxus',
    categorie: 'romantasy',
    description:
      'Maison incontournable de la fantasy contemporaine et de la romantasy, reconnue pour ses éditions reliées à jaspage soigné, ses grands succès internationaux et ses univers sombres, mythologiques ou romanesques.',
    labels: [
      {
        nom: 'Sabran',
        description:
          'Label orienté vers la romantasy, la fantasy atmosphérique, les histoires d’amour intenses et les récits gothiques.',
      },
      {
        nom: 'Pal',
        description:
          'Collection mettant à l’honneur la fantasy moderne, la science-fiction et des romans d’imaginaire à forte identité.',
      },
      {
        nom: 'Roncière',
        description:
          'Label consacré aux univers sombres, au folklore, à la dark fantasy et aux récits envoûtants aux accents mythologiques.',
      },
    ],
    editeursAssocies: [
      'De Saxus',
      'Éditions De Saxus',
      'Sabran',
      'Éditions Sabran',
      'Pal',
      'Éditions Pal',
      'Roncière',
      'Éditions Roncière',
    ],
  },
  {
    id: 'editions-bookmark',
    nom: 'Éditions Bookmark',
    categorie: 'romantasy',
    description:
      'Maison dynamique très présente dans l’imaginaire romanesque, l’urban fantasy et la romantasy, qui décline son catalogue en plusieurs labels identitaires allant du young adult aux romances surnaturelles adultes.',
    labels: [
      {
        nom: 'Teen Spirit',
        description:
          'Collection young adult dédiée à la fantasy adolescente, aux académies magiques et aux aventures romanesques.',
      },
      {
        nom: 'Infinity',
        description:
          'Label spécialisé en urban fantasy, romantasy adulte et récits surnaturels aux intrigues haletantes.',
      },
      {
        nom: 'MxM Bookmark',
        description:
          'Collection dédiée aux romances M/M, riche en sagas de fantasy, de bit-lit et d’univers fantastiques queer.',
      },
      {
        nom: 'Lost Kingdom',
        description:
          'Label tourné vers la fantasy épique, la romantasy sombre et les royaumes imaginaires en éditions soignées.',
      },
    ],
    editeursAssocies: [
      'Éditions Bookmark',
      'Bookmark',
      'Teen Spirit',
      'Infinity',
      'Collection Infinity',
      'MxM Bookmark',
      'Lost Kingdom',
    ],
  },
  {
    id: 'editions-olympe',
    nom: 'Éditions Olympe',
    categorie: 'romantasy',
    description:
      'Maison indépendante française consacrée à la fantasy, à la romantasy et aux univers mythologiques, qui met en lumière de nouvelles plumes francophones dans des ouvrages travaillés avec passion.',
    labels: [],
    editeursAssocies: ['Éditions Olympe', 'Olympe'],
  },
  {
    id: 'lumen',
    nom: 'Lumen',
    categorie: 'jeunesse',
    description:
      'Maison spécialisée en littérature young adult et imaginaire, célèbre pour ses grandes sagas de fantasy, ses dystopies haletantes et ses univers magiques portés par des éditions élégantes.',
    labels: [],
    editeursAssocies: ['Lumen', 'Lumen Éditions', 'Éditions Lumen'],
  },
  {
    id: 'actusf',
    nom: 'ActuSF',
    categorie: 'specialise',
    description:
      'Maison indépendante de référence en littératures de l’imaginaire, mêlant fantasy, steampunk, mythologie, récits engagés et essais critiques, avec une grande attention portée aux auteurs francophones.',
    labels: [],
    editeursAssocies: ['ActuSF', 'Éditions ActuSF', 'Actusf'],
  },
  {
    id: 'la-martiniere',
    nom: 'La Martinière Jeunesse / Fiction',
    categorie: 'jeunesse',
    description:
      'Catalogue majeur du roman ado et young adult, qui publie des romans de fantasy féerique, de dark academia, de romantasy et des récits fantastiques d’auteurs internationaux comme francophones.',
    labels: [
      {
        nom: 'La Martinière Jeunesse',
        description:
          'Romans d’imaginaire, fantasy initiatique et sagas young adult devenus des incontournables des librairies.',
      },
      {
        nom: 'La Martinière Fiction',
        description:
          'Branche fiction orientée grands adolescents et jeunes adultes, mêlant romantasy, suspense fantastique et récits sombres.',
      },
    ],
    editeursAssocies: [
      'La Martinière Jeunesse / Fiction',
      'La Martinière Jeunesse',
      'La Martinière Fiction',
      'La Martinière',
    ],
  },
  {
    id: 'rageot',
    nom: 'Rageot',
    categorie: 'jeunesse',
    description:
      'Maison emblématique de la littérature jeunesse et ado qui propose un catalogue riche en fantasy francophone, quêtes initiatiques, univers ensorcelés et romantasy young adult.',
    labels: [],
    editeursAssocies: ['Rageot', 'Rageot Éditeur'],
  },
  {
    id: 'gulf-stream-editeur',
    nom: 'Gulf Stream Éditeur',
    categorie: 'jeunesse',
    description:
      'Maison indépendante nantaise reconnue pour la qualité de sa fantasy jeunesse et young adult, valorisant fortement les plumes francophones et les univers originaux, poétiques ou engagés.',
    labels: [],
    editeursAssocies: ['Gulf Stream Éditeur', 'Gulf Stream'],
  },
  {
    id: 'hugo-roman-stardust',
    nom: 'Hugo Roman / Stardust',
    categorie: 'romantasy',
    description:
      'Acteur majeur de la romance et de l’imaginaire contemporain, Hugo publie via son label Stardust certains des plus grands phénomènes de romantasy et de fantasy romanesque en versions brochées et collector.',
    labels: [
      {
        nom: 'Stardust',
        description:
          'Label 100 % imaginaire dédié à la romantasy, à la fantasy épique romanesque et aux sagas phares du BookTok.',
      },
      {
        nom: 'Hugo Roman',
        description:
          'Catalogue général accueillant romans contemporains, new romance et récits teintés de fantastique ou de magie.',
      },
    ],
    editeursAssocies: [
      'Hugo Roman / Stardust',
      'Hugo Roman',
      'Stardust',
      'Hugo Stardust',
      'Hugo Publishing',
      'Hugo New Romance',
      'Hugo Poche',
    ],
  },
  {
    id: 'mnemos',
    nom: 'Mnémos',
    categorie: 'specialise',
    description:
      'Maison indépendante fondatrice des littératures de l’imaginaire en France, célèbre pour sa fantasy exigeante, ses univers foisonnants, ses intégrales patrimoniaux et son soutien historique aux auteurs francophones.',
    labels: [],
    editeursAssocies: ['Mnémos', 'Mnemos', 'Éditions Mnémos'],
  },
  {
    id: 'l-atalante',
    nom: "L'Atalante",
    categorie: 'specialise',
    description:
      'Éditeur indépendant emblématique basé à Nantes, réputé pour sa ligne éditoriale littéraire et audacieuse en fantasy, science-fiction et fantastique, avec des œuvres cultes et des voix francophones singulières.',
    labels: [],
    editeursAssocies: ["L'Atalante", 'L’Atalante', 'Atalante'],
  },
  {
    id: 'editions-du-chat-noir',
    nom: 'Éditions du Chat Noir',
    categorie: 'specialise',
    description:
      'Maison indépendante spécialisée dans le fantastique, la dark fantasy, le gothique et la fantasy onirique, offrant une place de choix aux plumes francophones et aux atmosphères envoûtantes.',
    labels: [],
    editeursAssocies: ['Éditions du Chat Noir', 'Chat Noir', 'Du Chat Noir'],
  },
  {
    id: 'plume-blanche',
    nom: 'Plume Blanche',
    categorie: 'specialise',
    description:
      'Maison indépendante consacrée aux littératures de l’imaginaire francophones — fantasy, romantasy, fantastique et steampunk — réputée pour son accompagnement éditorial et ses couvertures raffinées.',
    labels: [],
    editeursAssocies: ['Plume Blanche', 'Plume Blanche Éditions', 'Éditions Plume Blanche'],
  },
  {
    id: 'rivka',
    nom: 'Rivka',
    categorie: 'romantasy',
    description:
      'Maison dédiée aux romances de l’imaginaire, à la romantasy et aux univers fantastiques intenses, mettant l’accent sur des intrigues passionnées et des éditions soignées.',
    labels: [],
    editeursAssocies: ['Rivka', 'Éditions Rivka', 'Rivka Éditions'],
  },
  {
    id: 'alter-real',
    nom: 'Alter Real',
    categorie: 'romantasy',
    description:
      'Maison indépendante spécialisée en urban fantasy, bit-lit, romantasy et romance paranormale, très appréciée pour ses héroïnes combatives et son catalogue francophone actif.',
    labels: [],
    editeursAssocies: ['Alter Real', 'Alter Real Éditions', 'Éditions Alter Real'],
  },
  {
    id: 'addictasy',
    nom: 'Addictasy',
    categorie: 'romantasy',
    description:
      'Label imaginaire consacré à la romantasy, à la fantasy romanesque et aux univers magiques passionnés, mêlant coups de cœur francophones et traductions addictives.',
    labels: [],
    editeursAssocies: ['Addictasy', 'Éditions Addictasy'],
  },
  {
    id: 'yra-bmr',
    nom: 'Yra (BMR)',
    categorie: 'romantasy',
    description:
      'Label imaginaire issu de l’univers BMR (Hachette), dédié à la romantasy, à la fantasy sombre ou féerique et aux romances fantastiques à fort souffle émotionnel.',
    labels: [
      {
        nom: 'BMR',
        description:
          'Collection sœur centrée sur la romance contemporaine, dark et paranormale, berceau éditorial du label Yra.',
      },
    ],
    editeursAssocies: ['Yra (BMR)', 'Yra', 'Éditions Yra', 'BMR', 'Collection BMR', 'Hachette BMR'],
  },
  {
    id: 'j-ai-lu',
    nom: "J'ai Lu",
    categorie: 'generaliste',
    description:
      'Acteur historique du livre de poche en fantasy, romantasy et science-fiction, qui rend accessibles les grandes sagas de l’imaginaire et développe aussi une forte offre grand format avec son label Calix.',
    labels: [
      {
        nom: 'Calix',
        description:
          'Label grand format d’imaginaire de J’ai Lu dédié à la romantasy, à la cozy fantasy, aux récits mythologiques et aux grands succès internationaux et francophones.',
      },
    ],
    editeursAssocies: ["J'ai Lu", 'J’ai Lu', 'Calix', 'Éditions Calix', "J'ai Lu / Calix"],
  },
  {
    id: 'pygmalion',
    nom: 'Pygmalion',
    categorie: 'generaliste',
    description:
      'Maison historique à l’origine de la publication française de cycles légendaires de high et d’epic fantasy, toujours présente sur les grandes sagas romanesques et médiévales.',
    labels: [],
    editeursAssocies: ['Pygmalion', 'Éditions Pygmalion'],
  },
  {
    id: 'scrineo',
    nom: 'Scrineo',
    categorie: 'jeunesse',
    description:
      'Maison indépendante reconnue pour ses romans d’imaginaire, sa fantasy historique ou initiatique et sa mise en valeur constante d’auteurs francophones en jeunesse, young adult et adulte.',
    labels: [],
    editeursAssocies: ['Scrineo', 'Scrinéo', 'Éditions Scrineo'],
  },
  {
    id: 'leha-editions',
    nom: 'Leha Éditions',
    categorie: 'specialise',
    description:
      'Maison indépendante dédiée à la fantasy épique, sombre et de qualité littéraire, publiant aussi bien des sagas francophones ambitieuses que de grands noms de la fantasy anglo-saxonne.',
    labels: [],
    editeursAssocies: ['Leha Éditions', 'Éditions Leha', 'Leha'],
  },
  {
    id: 'argyll',
    nom: 'Argyll',
    categorie: 'specialise',
    description:
      'Maison indépendante rennaise à l’esthétique soignée, engagée dans une fantasy littéraire, poétique, étrange ou politique, où se croisent voix francophones et traductions exigeantes.',
    labels: [],
    editeursAssocies: ['Argyll', 'Éditions Argyll'],
  },
  {
    id: 'critic',
    nom: 'Critic',
    categorie: 'specialise',
    description:
      'Éditeur indépendant breton issu d’une librairie spécialisée, réputé pour ses romans de fantasy nerveuse, de space opera et d’imaginaire francophone à l’efficacité redoutable.',
    labels: [],
    editeursAssocies: ['Critic', 'Éditions Critic'],
  },
  {
    id: 'elixyria',
    nom: 'Elixyria',
    categorie: 'romantasy',
    description:
      'Maison indépendante dédiée à la fantasy, au fantastique et à la romance de l’imaginaire, mettant en avant de nombreuses plumes francophones et des univers magiques accessibles.',
    labels: [],
    editeursAssocies: ['Elixyria', 'Éditions Elixyria'],
  },
  {
    id: 'collection-r',
    nom: 'Collection R',
    categorie: 'jeunesse',
    description:
      'Collection phare de Robert Laffont consacrée au young adult et à l’imaginaire, célèbre pour ses best-sellers de fantasy, de dystopie et de romantasy aux univers marquants.',
    labels: [],
    editeursAssocies: ['Collection R', 'Robert Laffont - Collection R'],
  },
  {
    id: 'hachette-romans',
    nom: 'Hachette Romans',
    categorie: 'jeunesse',
    description:
      'Label young adult et crossover d’Hachette, qui publie de grands titres de fantasy, de romantasy et de récits fantastiques contemporains destinés aux lecteurs adolescents et jeunes adultes.',
    labels: [],
    editeursAssocies: ['Hachette Romans', 'Hachette Jeunesse'],
  },
  {
    id: 'flammarion',
    nom: 'Flammarion',
    categorie: 'generaliste',
    description:
      'Grande maison généraliste dont les catalogues fiction et jeunesse accueillent des romans de fantasy, des réécritures de contes, des univers gothiques et des sagas d’imaginaire remarquées.',
    labels: [
      {
        nom: 'Flammarion Jeunesse',
        description:
          'Branche jeunesse et young adult publiant des séries de fantasy initiatique, de magie et d’aventures fantastiques.',
      },
    ],
    editeursAssocies: ['Flammarion', 'Flammarion Jeunesse', 'Éditions Flammarion'],
  },
  {
    id: 'pocket-jeunesse',
    nom: 'Pocket Jeunesse',
    categorie: 'jeunesse',
    description:
      'Maison incontournable du catalogue jeunesse et young adult (PKJ), à l’origine de nombreuses grandes sagas de fantasy, de dystopie et de romantasy devenues cultes auprès de plusieurs générations de lecteurs.',
    labels: [
      {
        nom: 'PKJ',
        description:
          'Sigle emblématique de Pocket Jeunesse, omniprésent sur les grands cycles de fantasy adolescente et young adult.',
      },
    ],
    editeursAssocies: ['Pocket Jeunesse', 'PKJ'],
  },
];

function normalizePublisherString(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’'`]/g, "'")
    .toLowerCase()
    .replace(/[^a-z0-9']+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Returns every normalized search/match term belonging to a publisher
 * (its main name, all its labels, and any explicit associated aliases).
 */
export function getPublisherMatchTerms(publisher: MaisonEdition): string[] {
  const seen = new Set<string>();
  const terms: string[] = [];

  const candidates = [
    publisher.nom,
    ...publisher.labels.map((l) => l.nom),
    ...(publisher.editeursAssocies ?? []),
  ];

  for (const raw of candidates) {
    const cleaned = raw.trim();
    if (!cleaned) continue;
    const norm = normalizePublisherString(cleaned);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    terms.push(cleaned);
  }

  return terms;
}

/**
 * Matches a book's `editeur` string against a single publisher/label term
 * using word-boundary matching so short names like "Pal" or "Yra" never
 * trigger false positives on unrelated words.
 */
export function matchesPublisherTerm(bookEditeur: string, term: string): boolean {
  const normBook = normalizePublisherString(bookEditeur);
  const normTerm = normalizePublisherString(term);
  if (!normBook || !normTerm) return false;
  if (normBook === normTerm) return true;

  // Allow whole-phrase match bounded by start/end or whitespace
  const pattern = new RegExp(`(?:^|\\s)${escapeRegex(normTerm)}(?:\\s|$)`);
  if (pattern.test(normBook)) return true;

  // Also handle "l'atalante" vs "atalante" if apostrophe differs
  const bookNoApos = normBook.replace(/'/g, ' ').replace(/\s+/g, ' ').trim();
  const termNoApos = normTerm.replace(/'/g, ' ').replace(/\s+/g, ' ').trim();
  if (bookNoApos === termNoApos) return true;
  if (termNoApos.length >= 4) {
    const relaxedPattern = new RegExp(`(?:^|\\s)${escapeRegex(termNoApos)}(?:\\s|$)`);
    if (relaxedPattern.test(bookNoApos)) return true;
  }

  return false;
}

export function matchesAnyPublisherTerm(bookEditeur: string, terms: string[]): boolean {
  if (terms.length === 0) return true;
  return terms.some((term) => matchesPublisherTerm(bookEditeur, term));
}

export function matchesPublisher(bookEditeur: string, publisher: MaisonEdition): boolean {
  return matchesAnyPublisherTerm(bookEditeur, getPublisherMatchTerms(publisher));
}

export function countBooksForPublisher(
  livres: Livre[],
  publisher: MaisonEdition,
): number {
  const terms = getPublisherMatchTerms(publisher);
  let count = 0;
  for (const livre of livres) {
    if (matchesAnyPublisherTerm(livre.editeur, terms)) {
      count += 1;
    }
  }
  return count;
}

export function sanitizePublisher(raw: Partial<MaisonEdition>, idx = 0): MaisonEdition {
  const nom = typeof raw.nom === 'string' && raw.nom.trim() ? raw.nom.trim() : `Éditeur ${idx + 1}`;
  const validCategories: MaisonEditionCategorie[] = [
    'specialise',
    'romantasy',
    'jeunesse',
    'generaliste',
  ];
  const categorie: MaisonEditionCategorie =
    raw.categorie && validCategories.includes(raw.categorie)
      ? raw.categorie
      : 'specialise';

  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : normalizePublisherString(nom)
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || `editeur-${idx + 1}`;

  const labels = Array.isArray(raw.labels)
    ? raw.labels
        .filter((item): item is {nom: string; description: string} =>
          Boolean(item && typeof item === 'object' && typeof item.nom === 'string' && item.nom.trim()),
        )
        .map((item) => ({
          nom: item.nom.trim(),
          description: typeof item.description === 'string' ? item.description.trim() : '',
        }))
    : [];

  const editeursAssocies = Array.isArray(raw.editeursAssocies)
    ? Array.from(
        new Set(
          raw.editeursAssocies
            .map((item) => String(item).trim())
            .filter(Boolean),
        ),
      )
    : undefined;

  return {
    id,
    nom,
    categorie,
    description: typeof raw.description === 'string' ? raw.description.trim() : '',
    labels,
    ...(editeursAssocies && editeursAssocies.length > 0 ? {editeursAssocies} : {}),
  };
}
