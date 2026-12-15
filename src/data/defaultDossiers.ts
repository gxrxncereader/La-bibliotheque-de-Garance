import {
  DossierChiffreCle,
  DossierEditorial,
  DossierListeItem,
  DossierSection,
  DossierSectionPresentation,
} from '../types/library';

function slugifyDossierId(value: string, fallback: string): string {
  const cleaned = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
}

const VALID_PRESENTATIONS = new Set<DossierSectionPresentation>([
  'texte',
  'groupes',
  'liste',
  'encadre',
]);

export function sanitizeDossier(
  raw: Partial<DossierEditorial>,
  idx = 0,
): DossierEditorial {
  const titre =
    typeof raw.titre === 'string' && raw.titre.trim()
      ? raw.titre.trim()
      : `Dossier ${idx + 1}`;
  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : slugifyDossierId(titre, `dossier-${idx + 1}`);

  const chiffresCles: DossierChiffreCle[] = Array.isArray(raw.chiffresCles)
    ? raw.chiffresCles
        .filter((c): c is DossierChiffreCle => Boolean(c && typeof c === 'object'))
        .map((c) => ({
          valeur: typeof c.valeur === 'string' ? c.valeur.trim() : String(c.valeur ?? ''),
          libelle: typeof c.libelle === 'string' ? c.libelle.trim() : '',
          ...(typeof c.precision === 'string' && c.precision.trim()
            ? {precision: c.precision.trim()}
            : {}),
        }))
        .filter((c) => c.valeur || c.libelle)
    : [];

  const sections: DossierSection[] = Array.isArray(raw.sections)
    ? raw.sections
        .filter((s): s is DossierSection => Boolean(s && typeof s === 'object'))
        .map((s, sIdx) => {
          const titreSection =
            typeof s.titreSection === 'string' ? s.titreSection.trim() : `Section ${sIdx + 1}`;
          const presentation: DossierSectionPresentation =
            s.presentation && VALID_PRESENTATIONS.has(s.presentation)
              ? s.presentation
              : 'texte';
          const liste: DossierListeItem[] = Array.isArray(s.liste)
            ? s.liste
                .filter((item): item is DossierListeItem => Boolean(item && typeof item === 'object'))
                .map((item) => {
                  const elements = Array.isArray(item.elements)
                    ? item.elements.map((el) => String(el).trim()).filter(Boolean)
                    : [];
                  return {
                    titre: typeof item.titre === 'string' ? item.titre.trim() : '',
                    ...(typeof item.valeur === 'string' && item.valeur.trim()
                      ? {valeur: item.valeur.trim()}
                      : {}),
                    ...(typeof item.detail === 'string' && item.detail.trim()
                      ? {detail: item.detail.trim()}
                      : {}),
                    ...(elements.length > 0 ? {elements} : {}),
                  };
                })
                .filter((item) => item.titre || item.detail || (item.elements && item.elements.length > 0))
            : [];

          return {
            id:
              typeof s.id === 'string' && s.id.trim()
                ? s.id.trim()
                : slugifyDossierId(titreSection, `section-${sIdx + 1}`),
            titreSection,
            presentation,
            contenu: typeof s.contenu === 'string' ? s.contenu.trim() : '',
            ...(liste.length > 0 ? {liste} : {}),
          };
        })
    : [];

  return {
    id,
    titre,
    sousTitre: typeof raw.sousTitre === 'string' ? raw.sousTitre.trim() : '',
    badge: typeof raw.badge === 'string' && raw.badge.trim() ? raw.badge.trim() : 'Dossier éditorial',
    dateMiseAJour:
      typeof raw.dateMiseAJour === 'string' && raw.dateMiseAJour.trim()
        ? raw.dateMiseAJour.trim()
        : new Date().toISOString().slice(0, 10),
    chiffresCles,
    sections,
  };
}

export const DEFAULT_DOSSIERS: DossierEditorial[] = [
  {
    id: 'carte-edition-france',
    titre: 'La carte de l’édition : Qui possède quoi en France ?',
    sousTitre:
      'Des grands groupes internationaux aux maisons indépendantes de l’imaginaire et de la romantasy : décryptage clair de l’architecture du marché français du livre.',
    badge: 'Données 2025 · Livres Hebdo 2026',
    dateMiseAJour: '2026-12-15',
    chiffresCles: [
      {
        valeur: '~10 000',
        libelle: 'Éditeurs en France',
        precision: 'Structurés en 3 niveaux : Groupe, Maison et Collection',
      },
      {
        valeur: '75 %',
        libelle: 'Part des 5 grands groupes',
        precision: 'Le top 10 concentre 87 % du chiffre d’affaires du marché',
      },
      {
        valeur: '13 %',
        libelle: 'Part des indépendants',
        precision: 'Des milliers de maisons de toutes tailles et spécialités',
      },
      {
        valeur: '80 %',
        libelle: 'Des flux chez 5 distributeurs',
        precision: 'Logistique, diffusion et approvisionnement des librairies',
      },
    ],
    sections: [
      {
        id: 'architecture-3-niveaux',
        titreSection: 'Comprendre les 3 niveaux : Groupe, Maison et Collection',
        presentation: 'texte',
        contenu:
          'On recense environ 10 000 éditeurs en France, mais la réalité du marché s’organise autour de trois étages bien distincts : le Groupe (structure financière et industrielle qui détient le capital), la Maison d’édition (qui porte un catalogue et une équipe éditoriale) et la Collection ou le Label (qui identifie un genre précis, comme la romantasy, le young adult ou le poche).\n\nCette organisation explique une forte concentration économique : les 5 plus grands groupes représentent 75 % du marché français du livre, le top 10 atteint 87 %, laissant environ 13 % aux maisons indépendantes. Côté logistique, 5 grands distributeurs assurent à eux seuls près de 80 % des flux de livres acheminés chaque année vers les points de vente.',
      },
      {
        id: 'les-geants-2025',
        titreSection: 'Les géants de l’édition (CA 2025)',
        presentation: 'groupes',
        contenu:
          'Les trois mastodontes de l’édition française regroupent une part majeure des maisons généralistes, jeunesse, poche et imaginaire que l’on croise chaque semaine sur les tables des libraires.',
        liste: [
          {
            titre: 'Hachette Livre',
            valeur: '1,35 Md€ France · 3,001 Md€ Monde',
            detail:
              'Premier groupe d’édition en France et poids lourd mondial, très présent en fantasy, romantasy, jeunesse et poche.',
            elements: [
              'Le Livre de Poche',
              'Rageot',
              'Hachette Romans',
              'Larousse',
              'Comet and Sparks',
              'Bragelonne',
              'Big Bang',
              'Milady',
              'Castelmore',
              'Hauteville',
              'Didier Jeunesse',
              'BMR',
              'Yra',
              'HLAB',
            ],
          },
          {
            titre: 'Editis',
            valeur: '850 M€',
            detail:
              'Deuxième groupe français, doté de catalogues phares en young adult, romance, poche et imaginaire.',
            elements: [
              'Pocket',
              'Pocket Romance',
              'Pocket Jeunesse',
              'Slalom',
              '10/18',
              '404 Éditions',
              'Chatterley',
              'L’Archipel',
              'New Rules',
              'Robert Laffont',
              'Collection R',
              'Nathan',
            ],
          },
          {
            titre: 'Média-Participations',
            valeur: '617 M€',
            detail:
              'Acteur majeur de la bande dessinée, de la littérature et de la fiction jeunesse/imaginaire.',
            elements: [
              'Seuil',
              'Verso',
              'Fleurus',
              'Éditions de La Martinière',
              'La Martinière Fiction Jeunesse',
            ],
          },
        ],
      },
      {
        id: 'autres-grands-groupes-2025',
        titreSection: 'Les autres grands groupes (CA 2025)',
        presentation: 'groupes',
        contenu:
          'Derrière le trio de tête, plusieurs groupes patrimoniaux ou familiaux structurent le paysage littéraire, avec de nombreuses marques dédiées à la fantasy et à la romance.',
        liste: [
          {
            titre: 'Madrigall',
            valeur: '684 M€',
            detail:
              'Troisième groupe français (maison mère de Gallimard et Flammarion), très actif en imaginaire classique et romantasy.',
            elements: [
              'Gallimard',
              'Folio SF',
              'Olympe',
              'Flammarion',
              'Pygmalion',
              'J’ai Lu',
              'Calix',
              'Casterman',
            ],
          },
          {
            titre: 'Albin Michel',
            valeur: '272 M€',
            detail:
              'Maison familiale historique développant plusieurs labels de littérature de genre, d’imaginaire et de romance.',
            elements: [
              'Nox',
              'Éditions Jouvence',
              'Château d’Âmes',
              'Éditions Leduc',
              'Charleston',
              'Nami',
            ],
          },
          {
            titre: 'Groupe Glénat',
            valeur: '125,28 M€',
            detail:
              'Pilier du manga et de la bande dessinée, également propriétaire du pôle romance et romantasy Hugo Publishing.',
            elements: [
              'Glénat',
              'Hugo Publishing',
              'Hugo New Romance',
              'Stardust',
              'Neotoon',
              'Hugo Romantasy',
            ],
          },
          {
            titre: 'Groupe Auzou',
            valeur: '69,8 M€',
            detail:
              'Spécialiste jeunesse et young adult, incluant Gulf Stream Éditeur (1,9 M€ de CA).',
            elements: ['Auzou', 'Gulf Stream Éditeur'],
          },
          {
            titre: 'Groupe City',
            valeur: '36 M€',
            detail:
              'Maison dynamique très présente en romantasy, fantasy accessible et littérature grand public.',
            elements: ['Éditions Korrigan', 'Eden Éditions', 'Vibes', 'Éditions City'],
          },
        ],
      },
      {
        id: 'independants-moyens-specialises',
        titreSection: 'Les indépendants moyens & spécialisés (CA 2025)',
        presentation: 'groupes',
        contenu:
          'Ces groupes intermédiaires et maisons spécialisées occupent une place centrale dans l’écosystème de la fantasy, du young adult et de la romantasy en France.',
        liste: [
          {
            titre: 'Groupe Guy Trédaniel',
            valeur: '37,15 M€',
            detail: 'Groupe indépendant abritant notamment le label Nisha et cætera.',
            elements: ['Nisha et cætera'],
          },
          {
            titre: 'Groupe Eyrolles',
            valeur: '37,15 M€',
            detail: 'Groupe indépendant diversifié dans la fiction et l’imaginaire avec Solleyre.',
            elements: ['Solleyre'],
          },
          {
            titre: 'AC Media',
            valeur: '25 M€',
            detail: 'Groupe incontournable de l’imaginaire young adult, du manga et de la pop culture.',
            elements: ['Lumen', 'Mana Books', 'Ki-oon'],
          },
          {
            titre: 'HarperCollins France',
            valeur: '22,4 M€',
            detail: 'Filiale française du groupe international HarperCollins, figure historique de la romance.',
            elements: ['&H', 'Harlequin', 'HarperCollins'],
          },
          {
            titre: 'Michel Lafon',
            valeur: '21,6 M€',
            detail: 'Maison indépendante grand public publiant régulièrement fantasy, YA et best-sellers.',
            elements: ['Michel Lafon'],
          },
          {
            titre: 'Multimedia Press',
            valeur: 'CA non communiqué',
            detail: 'Éditeur spécialiste de la romance et de la romantasy francophone et traduite.',
            elements: ['Éditions Addictives', 'Addictasy', 'Adonia', 'Addictives Poche'],
          },
          {
            titre: 'Eilean Books',
            valeur: 'En redressement judiciaire',
            detail:
              'Structure éditoriale regroupant plusieurs labels phares de la fantasy collector et de la romantasy, placée en redressement judiciaire.',
            elements: [
              'De Saxus',
              'Éditions Saxo',
              'Roncière',
              'Ellipsis',
              'Sabran',
              'PAL',
              'Saxus Romance',
              'Nexa',
            ],
          },
        ],
      },
      {
        id: 'independants-romance-romantasy',
        titreSection: 'Maisons indépendantes Romance & Romantasy',
        presentation: 'liste',
        contenu:
          'Véritable laboratoire créatif de la romance, de la romantasy et de l’urban fantasy, la scène indépendante française brille par son audace éditoriale, ses plumes francophones et le soin porté aux éditions collectors.',
        liste: [
          {
            titre: 'Zoom : Éditions Bookmark',
            valeur: 'Focus objets-livres & collectors',
            detail:
              'Maison indépendante reconnue pour le soin exceptionnel apporté à la fabrication de ses ouvrages : dorure à chaud, jaspages illustrés, pelliculage soft-touch et éditions reliées collectors. Elle déploie plusieurs labels identitaires (MxM, Moonlight, Lost Kingdom).',
            elements: ['Éditions Bookmark', 'MxM', 'Moonlight', 'Lost Kingdom'],
          },
          {
            titre: 'Panorama des maisons indépendantes Romance & Romantasy',
            valeur: '26 maisons répertoriées',
            detail:
              'Cliquez sur une maison soulignée en doré pour ouvrir directement ses romans présents dans le catalogue.',
            elements: [
              'Black Ink Éditions',
              'Butterfly Éditions',
              'Éditions Céleste',
              'Cherry Publishing',
              'Conséquences Éditions',
              'Éditions HEA',
              'Juno Publishing',
              'Alter Real Éditions',
              'Éditions au Loup',
              'Éditions Bookmark',
              'Éditions du Chat Noir',
              'Éditions Hurlevent',
              'Éditions Elixyria',
              'Plumes du Web',
              'Éditions Rebelle',
              'L’Encre du Cœur',
              'Éditions Salammbô',
              'Éditions Sharon Kena',
              'Éditions Octoquill',
              'Éditions Ymeris',
              'Éditions Ymnesia',
              'Talent Éditions',
              'Éditions Komogi',
              'Éditions Nessian',
              'Plume Blanche',
              'Éditions Ynnis',
            ],
          },
        ],
      },
      {
        id: 'independants-imaginaire-adulte',
        titreSection: 'Littérature générale & Imaginaire adulte (indépendants)',
        presentation: 'liste',
        contenu:
          'Aux côtés de la romantasy, des maisons indépendantes passionnées font vivre depuis des décennies la fantasy littéraire, l’epic fantasy, la dark fantasy, la science-fiction et les littératures de l’imaginaire exigeantes.',
        liste: [
          {
            titre: 'Maisons indépendantes d’Imaginaire & Littérature',
            valeur: '21 maisons phares',
            detail:
              'Des catalogues emblématiques qui défendent les voix singulières, les traductions soignées et la bibliodiversité.',
            elements: [
              'ActuSF',
              'Éditions de L’Atalante',
              'Argyll Éditions',
              'Éditions du Bélial’',
              'Éditions Critic',
              'Éditions Callidor',
              'Gaelis Éditions',
              'Éditions HSN',
              'Éditions Leha',
              'L’Arche des Songes',
              'Éditions aux Forges de Vulcain',
              'Éditions Dystopia',
              'Éditions du Gros Caillou',
              'Éditions Gallmeister',
              'Les Mondes Flottants',
              'Éditions Mnémos',
              'Monsieur Toussaint Louverture',
              'Éditions Scylla',
              'Les Trois Nornes',
              'La Volte',
              'Rivière Blanche',
            ],
          },
        ],
      },
      {
        id: 'sources-et-nuance',
        titreSection: 'Sources & Nuance',
        presentation: 'encadre',
        contenu:
          'Aucune culpabilisation à avoir dans vos lectures : appartenir à un grand groupe n’enlève rien à la passion ni à l’autonomie éditoriale réelle de maisons emblématiques comme Bragelonne, Rageot ou Pocket Jeunesse. Connaître cette cartographie permet simplement d’éclairer le paysage du livre, de repérer les filiations entre labels et de découvrir aussi la richesse des maisons indépendantes.\n\nSources : Livres Hebdo — Classement 2026 des 100 premiers éditeurs français (données d’exercice 2025).',
      },
    ],
  },
  {
    id: 'ou-va-ton-argent',
    titre: 'Où va vraiment ton argent ?',
    sousTitre:
      'Ce qui se cache derrière tes achats de livres : concentration des réseaux, grandes enseignes, géants du e-commerce et librairies indépendantes.',
    badge: 'Économie du livre · Guide lecteur',
    dateMiseAJour: '2026-12-15',
    chiffresCles: [
      {
        valeur: '420 M',
        libelle: 'D’exemplaires vendus / an',
        precision: 'Un marché culturel massif partout en France',
      },
      {
        valeur: '3 000+',
        libelle: 'Librairies indépendantes',
        precision: 'Assurent environ 40 % des ventes de livres',
      },
      {
        valeur: '~1 %',
        libelle: 'Marge nette moyenne',
        precision: 'Rentabilité fragile des librairies indépendantes',
      },
      {
        valeur: '15 %',
        libelle: 'Part de marché d’Amazon',
        precision: 'Poids majeur sur la vente de livres en ligne',
      },
    ],
    sections: [
      {
        id: 'prix-unique-bulletin-de-vote',
        titreSection: 'Le prix unique comme bulletin de vote',
        presentation: 'texte',
        contenu:
          'Chaque année, environ 420 millions d’exemplaires de livres sont achetés en France. Grâce à la loi sur le prix unique, un roman neuf coûte le même prix partout : en librairie indépendante, en grande surface culturelle, en gare ou sur Internet.\n\nCela signifie que ton lieu d’achat ne change pas le prix du livre… mais détermine directement à quel acteur revient la marge commerciale (environ 30 à 40 % du prix public hors taxes) et quel modèle économique tu choisis de soutenir. Chaque passage en caisse devient ainsi un véritable bulletin de vote culturel.',
      },
      {
        id: 'grands-reseaux-distribution',
        titreSection: 'Réseaux de transport, grandes enseignes et plateformes',
        presentation: 'groupes',
        contenu:
          'Derrière les façades familières des gares, centres commerciaux et sites marchands se cachent de grands groupes industriels, financiers ou médiatiques.',
        liste: [
          {
            titre: 'Relay',
            valeur: 'Lagardère / Bolloré',
            detail:
              'Acteur ultra-dominant des lieux de transit grâce à une exclusivité historique couvrant environ 500 gares SNCF et 140 stations RATP.',
          },
          {
            titre: 'Fnac',
            valeur: 'Groupe Fnac Darty',
            detail:
              'Premier vendeur de livres en France, marqué par l’arrivée de Daniel Kretinsky (également propriétaire du groupe d’édition Editis) et son OPA sur Fnac Darty — illustrant une intégration poussée entre édition et distribution.',
          },
          {
            titre: 'Amazon',
            valeur: '15 % du marché du livre',
            detail:
              'Poids lourd de la commande en ligne. Son fonctionnement algorithmique met prioritairement en avant les best-sellers et les espaces sponsorisés, renforçant l’invisibilité des maisons indépendantes et des catalogues de fonds.',
          },
          {
            titre: 'Cultura & Decitre / Furet du Nord',
            valeur: 'Grandes surfaces culturelles',
            detail:
              'Cultura appartient à l’association familiale Mulliez. De leur côté, Decitre et le Furet du Nord (groupe Nosoli, placé en redressement judiciaire) témoignent de la fragilité économique des grandes chaînes physiques.',
          },
          {
            titre: 'Librairies des grands groupes',
            valeur: 'Réseaux intégrés',
            detail:
              'Plusieurs grands groupes d’édition exploitent directement leurs propres enseignes de librairies vitrines.',
            elements: [
              'Madrigall (Librairies Gallimard / Flammarion)',
              'Média-Participations',
              'Actes Sud',
              'Albin Michel',
            ],
          },
        ],
      },
      {
        id: 'librairies-independantes-plateformes',
        titreSection: 'Les 3 000+ librairies indépendantes & plateformes solidaires',
        presentation: 'liste',
        contenu:
          'Avec plus de 3 000 établissements sur le territoire, les librairies indépendantes représentent environ 40 % du marché français du livre. Malgré ce rôle essentiel pour la bibliodiversité et le conseil, leur marge nette moyenne tourne autour de 1 % seulement — la plus faible de tous les commerces de détail.\n\nBonne nouvelle : même pour commander en ligne ou vérifier la disponibilité d’un roman autour de chez soi, il existe des portails collectifs qui relient directement tes commandes aux stocks réels des libraires indépendants.',
        liste: [
          {
            titre: 'Plateformes de commande en librairie indépendante',
            valeur: 'Retrait gratuit ou livraison',
            detail:
              'Ces portails permettent de vérifier la disponibilité en temps réel dans les librairies près de chez toi, de réserver gratuitement en Click & Collect ou de commander à distance.',
            elements: ['leslibraires.fr', 'Place des Libraires', 'Paris Librairies'],
          },
        ],
      },
      {
        id: 'annuaire-librairies-specialisees',
        titreSection: 'Annuaire de librairies spécialisées Romance / Romantasy & Imaginaire',
        presentation: 'liste',
        contenu:
          'Pour dénicher des pépites d’éditeurs indépendants, des éditions collectors ou des conseils pointus en fantasy et romantasy, les librairies spécialisées sont des trésors précieux.',
        liste: [
          {
            titre: 'Librairies spécialisées Romance & Romantasy',
            valeur: 'Cocon dédié aux littératures romanesques',
            detail:
              'Des librairies entièrement dédiées à la romance, à la romantasy et au new adult, mettant particulièrement en valeur les maisons indépendantes et les éditions collectors.',
            elements: [
              'Librairie La Nuit des Temps (Rennes)',
              'The Romance Bookstore (Paris)',
              'Librairie L’Écume des Pages / rayons Romantasy dédiés',
              'Librairies indépendantes labellisées LIR avec rayon Romantasy',
            ],
          },
          {
            titre: 'Librairies spécialisées Imaginaire (Fantasy, SF & Fantastique)',
            valeur: 'Repères incontournables en France',
            detail:
              'Des institutions tenues par des passionnés de littératures de l’imaginaire, où les cycles de high fantasy, dark fantasy, cozy fantasy et micro-éditeurs tiennent le haut de l’affiche.',
            elements: [
              'Librairie Scylla (Paris 12e)',
              'Librairie L’Atalante (Nantes)',
              'Librairie Trollune (Lyon)',
              'Librairie Omerveilles (Grenoble)',
              'Librairie Série B (Toulouse)',
              'Librairie Mollat — rayon Imaginaire (Bordeaux)',
              'Librairie Le Nuage Vert (Paris 5e)',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'loi-lang-prix-unique',
    titre: 'Pourquoi ton livre coûte-t-il le même prix partout ?',
    sousTitre:
      'De l’arrêté Monory de 1979 à la loi Lang de 1981 et aux frais de port en ligne de 2023 : les règles concrètes du prix unique du livre en France.',
    badge: 'Loi Lang · 1981 → Aujourd’hui',
    dateMiseAJour: '2026-12-15',
    chiffresCles: [
      {
        valeur: '10 août 1981',
        libelle: 'Promulgation de la loi Lang',
        precision: 'Entrée en vigueur le 1er janvier 1982',
      },
      {
        valeur: '-5 % max',
        libelle: 'Remise autorisée en magasin',
        precision: 'Ex. : un livre à 20 € ne peut descendre sous 19 €',
      },
      {
        valeur: '3 € min.',
        libelle: 'Frais de port sous 35 €',
        precision: 'En vigueur depuis octobre 2023 vs retrait gratuit en magasin',
      },
      {
        valeur: '0 %',
        libelle: 'Remise sur le livre numérique',
        precision: 'Loi de 2011 sur le prix unique du livre numérique homothétique',
      },
    ],
    sections: [
      {
        id: 'avant-1981-arrete-monory',
        titreSection: 'Avant 1981 : l’arrêté Monory (1979) et la guerre des prix',
        presentation: 'texte',
        contenu:
          'En 1979, l’arrêté Monory supprime le prix conseillé et instaure le régime du prix net libre. Les grandes surfaces et enseignes comme la Fnac se lancent alors dans une guerre des rabais (jusqu’à -20 % sur les best-sellers) pour attirer les clients.\n\nConséquence immédiate : les librairies de proximité ne peuvent plus rivaliser sur les titres les plus vendus qui finançaient leur fonds, menaçant la survie du réseau indépendant et la diversité éditoriale. C’est en réponse à cette crise qu’est votée la loi Lang du 10 août 1981, entrée en vigueur le 1er janvier 1982.',
      },
      {
        id: 'regles-loi-lang',
        titreSection: 'Les grands principes de la loi Lang au quotidien',
        presentation: 'liste',
        contenu:
          'Le mécanisme de la loi Lang est conçu pour protéger à la fois le lecteur (un prix transparent et identique sur tout le territoire) et la richesse de l’offre culturelle.',
        liste: [
          {
            titre: 'Un prix fixé par l’éditeur',
            valeur: 'Imprimé au dos du livre',
            detail:
              'L’éditeur (ou l’importateur) fixe librement un prix unique de vente au public. Aucun détaillant ne peut vendre le livre neuf plus cher ni casser son prix au-delà du cadre légal.',
          },
          {
            titre: 'Remise maximale de -5 % en magasin',
            valeur: 'Exemple : 20 € → 19 €',
            detail:
              'Un libraire ou une enseigne peut accorder une remise maximale de 5 % sur le prix éditeur (souvent créditée sur une carte de fidélité). Un roman affiché à 20 € peut donc être vendu au minimum 19 € neuf.',
          },
          {
            titre: 'Livraison en ligne encadrée depuis octobre 2023',
            valeur: '3 € minimum sous 35 €',
            detail:
              'Depuis octobre 2023 (loi Darcos), les frais de port sont obligatoirement d’au moins 3 € pour toute commande en ligne de livres neufs inférieure à 35 € (et peuvent passer à 0,01 € dès 35 € d’achat). En revanche, le retrait en magasin (Click & Collect) reste totalement gratuit, quel que soit le montant.',
          },
        ],
      },
      {
        id: 'exceptions-legales',
        titreSection: 'Les exceptions légales prévues par la loi',
        presentation: 'liste',
        contenu:
          'La loi encadre strictement quelques situations particulières où un rabais plus important est autorisé.',
        liste: [
          {
            titre: 'Collectivités & bibliothèques',
            valeur: 'Jusqu’à 9 % de remise',
            detail:
              'L’État, les collectivités territoriales et les bibliothèques publiques peuvent bénéficier d’une remise plafonnée à 9 % pour leurs achats de livres non scolaires.',
          },
          {
            titre: 'Livres scolaires',
            valeur: 'Remise libre',
            detail:
              'Les achats de manuels scolaires réalisés par les établissements, associations de parents d’élèves ou collectivités ne sont pas soumis au plafond de 5 %.',
          },
          {
            titre: 'Soldes autorisés sous double condition',
            valeur: '+2 ans & +6 mois sans réassort',
            detail:
              'Un libraire ne peut solder un livre neuf que si l’ouvrage est paru depuis plus de 2 ans ET que son dernier approvisionnement chez ce libraire date de plus de 6 mois.',
          },
        ],
      },
      {
        id: 'autres-formats-occasion-audio-numerique',
        titreSection: 'Occasion, livre audio et livre numérique : ce qui change',
        presentation: 'encadre',
        contenu:
          'Le régime du prix unique varie selon le support et l’état de l’ouvrage. Voici les règles applicables aux autres formats que le livre papier neuf :',
        liste: [
          {
            titre: 'Livres d’occasion',
            valeur: 'Prix totalement libre',
            detail:
              'La loi Lang concerne exclusivement le livre neuf. Bouquinistes, librairies d’occasion et plateformes de seconde main fixent librement leurs tarifs.',
          },
          {
            titre: 'Livres audio',
            valeur: 'Prix libre',
            detail:
              'Les livres audio (physiques ou numériques, achat à l’unité ou abonnement) ne relèvent pas du prix unique du livre papier.',
          },
          {
            titre: 'Livres numériques (e-books)',
            valeur: 'Loi de 2011 · Sans remise de 5 %',
            detail:
              'Les livres numériques homothétiques (version numérique d’un livre papier ou éditée comme telle) obéissent également au prix unique fixé par l’éditeur depuis la loi du 26 mai 2011 — mais sans la possibilité d’appliquer la remise de 5 %.',
          },
        ],
      },
    ],
  },
];
