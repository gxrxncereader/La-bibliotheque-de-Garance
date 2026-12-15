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
  'annuaire',
]);

export function sanitizeDossier(
  raw: Partial<DossierEditorial>,
  idx = 0,
): DossierEditorial {
  const titre =
    typeof raw.titre === 'string' && raw.titre.trim()
      ? raw.titre.trim()
      : 'Dossier éditorial';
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
            typeof s.titreSection === 'string' && s.titreSection.trim()
              ? s.titreSection.trim()
              : `Section ${sIdx + 1}`;
          const presentation: DossierSectionPresentation =
            s.presentation && VALID_PRESENTATIONS.has(s.presentation)
              ? s.presentation
              : 'texte';
          const liste: DossierListeItem[] = Array.isArray(s.liste)
            ? s.liste
                .filter((item): item is DossierListeItem =>
                  Boolean(item && typeof item === 'object'),
                )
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
                .filter(
                  (item) =>
                    item.titre ||
                    item.detail ||
                    (item.elements && item.elements.length > 0),
                )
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
    badge:
      typeof raw.badge === 'string' && raw.badge.trim()
        ? raw.badge.trim()
        : 'Dossier éditorial',
    dateMiseAJour:
      typeof raw.dateMiseAJour === 'string' && raw.dateMiseAJour.trim()
        ? raw.dateMiseAJour.trim()
        : new Date().toISOString().slice(0, 10),
    chiffresCles,
    sections,
  };
}

export const DEFAULT_DOSSIERS: DossierEditorial[] = [
  // =========================================================================
  // 1. LA LOI LANG : LE PETIT GUIDE DU PRIX DU LIVRE
  // =========================================================================
  {
    id: 'loi-lang-prix-unique',
    titre: 'La loi Lang : Le petit guide du prix du livre',
    sousTitre:
      'Les coulisses du livre, de sa publication à son arrivée entre vos mains',
    badge: 'Loi Lang · Prix unique du livre',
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
        precision: 'Ex. : 20 € → 19 € max en librairie ou retrait magasin',
      },
      {
        valeur: '3 € min.',
        libelle: 'Livraison sous 35 €',
        precision: 'Décret du 7 octobre 2023 (sans remise de 5 % à domicile)',
      },
      {
        valeur: 'Gratuit',
        libelle: 'Commande à l’unité en librairie',
        precision: 'Service légal obligatoire chez tous les libraires',
      },
    ],
    sections: [
      {
        id: 'introduction-loi-lang',
        titreSection: 'Introduction : pourquoi le prix unique existe-t-il ?',
        presentation: 'texte',
        contenu:
          'Avant 1981, les prix des livres pouvaient varier d’un vendeur à l’autre : on connaissait d’abord un système de prix conseillé, puis l’arrêté « Monory » en 1979 instaurant la liberté tarifaire. Face au risque de voir les grandes enseignes casser les prix sur les meilleures ventes et menacer la survie des librairies indépendantes, la loi Lang est promulguée le 10 août 1981 (entrée en vigueur le 1er janvier 1982).\n\nSon principe est simple : c’est l’éditeur (ou l’importateur) qui fixe le prix de vente public d’un livre neuf, et tous les détaillants doivent le respecter partout en France — que vous achetiez en librairie indépendante, à la Fnac ou sur Amazon.',
      },
      {
        id: 'regle-prix-unique-remise-5',
        titreSection: 'La règle du prix unique et la remise de 5 %',
        presentation: 'liste',
        contenu:
          'La loi encadre précisément les remises autorisées et les frais de port afin d’éviter une concurrence déloyale entre le commerce en ligne et les librairies physiques.',
        liste: [
          {
            titre: 'En magasin : remise maximale de 5 %',
            valeur: 'Exemple : 20 € → 19 € minimum',
            detail:
              'Un détaillant peut accorder au maximum 5 % de remise en magasin sur le prix fixé par l’éditeur. Pour un roman fixé à 20 €, la remise maximale est de 1 €, soit 19 € après remise.',
          },
          {
            titre: 'Livraison à domicile (réforme de 2021 et décret du 7 octobre 2023)',
            valeur: '3 € min. sous 35 € · Sans remise de 5 %',
            detail:
              'Pour un livre neuf expédié à domicile (sans retrait en magasin), la remise de 5 % est interdite (le livre reste à 20 €) et la livraison gratuite est interdite : frais de port minimum de 3 € pour toute commande inférieure à 35 € (soit 23 € minimum pour un livre à 20 €), et frais strictement supérieurs à 0 € dès 35 €.',
          },
          {
            titre: 'Retrait en magasin (Click & Collect)',
            valeur: 'Gratuit · Remise de 5 % possible',
            detail:
              'En revanche, une commande retirée directement en magasin ou en librairie peut bénéficier de la gratuité des frais et de la remise maximale de 5 %.',
          },
        ],
      },
      {
        id: 'exceptions-et-autres-formats',
        titreSection: 'Exceptions et autres formats',
        presentation: 'liste',
        contenu:
          'Quelques exceptions sont expressément prévues par la loi, et le régime diffère selon qu’il s’agit d’un livre d’occasion, d’un livre audio ou d’un livre numérique.',
        liste: [
          {
            titre: 'Collectivités & bibliothèques',
            valeur: 'Remise jusqu’à 9 %',
            detail:
              'Une remise plafonnée à 9 % est autorisée pour les achats de certaines collectivités publiques et bibliothèques.',
          },
          {
            titre: 'Livres scolaires',
            valeur: 'Prix libre',
            detail:
              'Les ouvrages scolaires achetés par les établissements, collectivités ou associations habilitées bénéficient d’une liberté tarifaire.',
          },
          {
            titre: 'Soldes en librairie',
            valeur: '+2 ans d’édition & +6 mois sans réassort',
            detail:
              'Les soldes au-delà de 5 % ne sont autorisés que si le livre est édité depuis plus de 2 ans ET sans aucun réassort chez le détaillant depuis plus de 6 mois.',
          },
          {
            titre: 'Livre d’occasion et livre audio',
            valeur: 'Prix libre',
            detail:
              'Le prix des livres d’occasion (seconde main) et des livres audio est librement fixé par le vendeur.',
          },
          {
            titre: 'Livre numérique homothétique (loi du 26 mai 2011)',
            valeur: 'Prix fixé par l’éditeur · Sans remise de 5 %',
            detail:
              'Pour le livre numérique homothétique (version numérique d’un livre papier ou éditée comme telle), le prix est fixé par l’éditeur, sans aucune remise de 5 % autorisée.',
          },
        ],
      },
      {
        id: 'qui-se-cache-derriere-un-livre',
        titreSection: 'Qui se cache derrière un livre ? (Le parcours en 6 étapes)',
        presentation: 'groupes',
        contenu:
          'Entre l’idée initiale d’un roman et le moment où vous tournez sa première page, six grands acteurs interviennent tout au long de la chaîne du livre. Précision : les petites structures indépendantes peuvent gérer elles-mêmes une partie de leur diffusion ou de leur distribution.',
        liste: [
          {
            titre: '1. L’auteur / l’autrice',
            valeur: 'Création',
            detail: 'Imagine et écrit le contenu du livre.',
          },
          {
            titre: '2. L’éditeur',
            valeur: 'Édition & prix public',
            detail:
              'Sélectionne le manuscrit, accompagne sa création, coordonne sa fabrication et fixe son prix public.',
          },
          {
            titre: '3. Le diffuseur',
            valeur: 'Présentation',
            detail:
              'Présente les livres aux libraires et leur fait découvrir les nouveautés et les catalogues.',
          },
          {
            titre: '4. Le distributeur',
            valeur: 'Logistique',
            detail:
              'Stocke les livres, prépare les commandes et organise leur acheminement.',
          },
          {
            titre: '5. Le libraire',
            valeur: 'Conseil & vente',
            detail:
              'Sélectionne les ouvrages, conseille les lecteurs, organise ses rayons et vend les livres.',
          },
          {
            titre: '6. Le lecteur',
            valeur: 'Destination finale',
            detail:
              'Et finalement, le livre arrive entre vos mains — prêt à commencer une nouvelle aventure.',
          },
        ],
      },
      {
        id: 'repartition-prix-livre',
        titreSection: 'Où va votre argent ? (La répartition du prix d’un livre)',
        presentation: 'liste',
        contenu:
          'Le prix affiché au dos d’un livre ne revient pas intégralement à la librairie : il rémunère l’ensemble des métiers nécessaires pour imaginer, imprimer, faire connaître, transporter et conseiller l’ouvrage.',
        liste: [
          {
            titre: 'Les 6 postes rémunérés par le prix d’un livre',
            valeur: 'Une chaîne collective',
            elements: [
              'Création (auteurs, traducteurs, illustrateurs…)',
              'Fabrication (papier, impression, façonnage…)',
              'Édition (travail éditorial, direction artistique, communication…)',
              'Diffusion (présentation et commercialisation)',
              'Distribution (stockage, préparation et transport)',
              'Librairie (salaires, loyer, charges, gestion des stocks et conseil)',
            ],
          },
          {
            titre: 'Idée reçue à déconstruire',
            valeur: 'Remise ≠ bénéfice net',
            detail:
              'La remise professionnelle accordée à une librairie n’est pas son bénéfice net : elle sert avant tout à financer toutes ses charges fixes (salaires des libraires, loyer, énergie, assurances, gestion des stocks et animation du lieu).',
          },
        ],
      },
      {
        id: 'disponibilite-et-commande-librairie',
        titreSection: 'Disponibilité et commande en librairie (les 5 étapes)',
        presentation: 'liste',
        contenu:
          'Un livre absent des rayons n’est pas forcément introuvable. La loi impose d’ailleurs à tout libraire de proposer gratuitement un service de commande à l’unité.',
        liste: [
          {
            titre: 'Les 4 statuts possibles d’un livre',
            valeur: 'Comprendre les stocks',
            elements: [
              'En rayon',
              'En stock (pas encore mis en rayon)',
              'Disponible chez le fournisseur',
              'Épuisé / Indisponible',
            ],
          },
          {
            titre: 'Les 5 étapes d’une commande à l’unité',
            valeur: 'Service gratuit obligatoire',
            detail:
              '1. Vous demandez (titre ou ISBN) → 2. Le libraire vérifie la disponibilité → 3. Il commande auprès de son fournisseur → 4. Le livre voyage via le distributeur → 5. Vous le récupérez en librairie.',
          },
          {
            titre: '3 petites choses à savoir',
            valeur: 'Bons réflexes lecteur',
            elements: [
              '1. Un livre peut être indisponible chez un vendeur et disponible ailleurs (les stocks ne sont pas communs).',
              '2. Le livre d’occasion n’est pas soumis au prix unique.',
              '3. Une librairie ne peut pas tout avoir en rayon par manque d’espace, mais peut commander n’importe quel titre disponible de maison indépendante.',
            ],
          },
        ],
      },
      {
        id: 'pour-aller-plus-loin-loi-lang',
        titreSection: 'Pour aller plus loin',
        presentation: 'encadre',
        contenu:
          'Pour approfondir les textes officiels et les chiffres clés de l’économie du livre en France, voici les principales références institutionnelles et professionnelles :',
        liste: [
          {
            titre: 'Loi du 10 août 1981',
            valeur: 'Texte fondateur',
            detail:
              'Loi relative au prix du livre instituant le prix unique sur tout le territoire.',
          },
          {
            titre: 'Ministère de la Culture',
            valeur: 'Rubrique « Économie du livre »',
            detail:
              'Fiches pratiques, chiffres annuels du secteur et explications sur la chaîne du livre.',
          },
          {
            titre: 'Syndicat de la librairie française (SLF)',
            valeur: 'Guide officiel',
            detail:
              'Le guide du SLF sur l’économie des librairies indépendantes et le prix unique.',
          },
          {
            titre: 'Légifrance',
            valeur: 'Arrêté du 4 avril 2023',
            detail:
              'Texte officiel fixant le tarif minimal de livraison de 3 € pour les commandes de livres neufs inférieures à 35 €.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 2. OÙ ACHÈTES-TU TES LIVRES : FOCUS LIBRAIRIE
  // =========================================================================
  {
    id: 'focus-librairie',
    titre: 'Où achètes-tu tes livres : Focus librairie',
    sousTitre:
      'Ce qui se cache derrière tes achats de livres et l’annuaire des boutiques spécialisées',
    badge: 'Focus librairie · Guide lecteur',
    dateMiseAJour: '2026-12-15',
    chiffresCles: [
      {
        valeur: '420 M',
        libelle: 'D’exemplaires achetés / an',
        precision: 'Avec TVA réduite à 5,5 % et prix unique partout en France',
      },
      {
        valeur: '3 000+',
        libelle: 'Librairies indépendantes',
        precision: 'Dont 400 à Paris — 1er circuit avec 40 % de parts de marché',
      },
      {
        valeur: '~1 %',
        libelle: 'Marge nette moyenne',
        precision: 'L’un des commerces les moins rentables (solde négatif)',
      },
      {
        valeur: '15 %',
        libelle: 'Part de marché d’Amazon',
        precision: 'Parmi 75 000 nouveautés annuelles, sans conseil humain',
      },
    ],
    sections: [
      {
        id: 'le-constat-bulletin-de-vote',
        titreSection: 'Le constat : ton lieu d’achat est un bulletin de vote',
        presentation: 'texte',
        contenu:
          'En France, on achète 420 millions d’exemplaires chaque année. Grâce au prix unique du livre (et à une TVA réduite à 5,5 %), un livre neuf coûte exactement la même chose partout.\n\nTon lieu d’achat ne change donc pas ce que tu paies, mais il décide directement de l’écosystème que tu finances : ton passage en caisse est un véritable bulletin de vote pour l’avenir de l’édition et de la diversité littéraire.',
      },
      {
        id: 'grands-circuits-distribution',
        titreSection: 'Les grands circuits de distribution',
        presentation: 'groupes',
        contenu:
          'Derrière les points de vente les plus connus des gares, centres commerciaux et sites marchands se déploient de puissants groupes industriels et financiers.',
        liste: [
          {
            titre: 'Les Relay',
            valeur: 'Lagardère / Vincent Bolloré',
            detail:
              'Propriétés du groupe Lagardère (contrôlé par Vincent Bolloré), avec contrat d’exclusivité SNCF (~500 gares) et RATP (140 stations). Le livre y est minoritaire au profit des best-sellers des grands groupes et formats poche.',
          },
          {
            titre: 'La Fnac',
            valeur: '28,5 % Kretinsky · OPA Fnac Darty',
            detail:
              'Daniel Kretinsky, propriétaire à 100 % d’Editis (2e groupe d’édition français), détient 28,5 % de Fnac Darty avec une OPA pour le contrôler totalement — réunissant potentiellement le 1er vendeur de livres (~1 000 magasins) et le 2e éditeur du pays.',
          },
          {
            titre: 'Amazon',
            valeur: '15 % des parts de marché',
            detail:
              'Sans conseil humain, parmi 75 000 nouveautés annuelles, un éditeur indépendant sans budget publicitaire est mathématiquement invisible.',
          },
          {
            titre: 'Cultura & Decitre / Furet du Nord',
            valeur: 'Mulliez & groupe Nosoli',
            detail:
              'Cultura (2e vendeur de France) appartient à l’Association Familiale Mulliez. Decitre et Furet du Nord (groupe Nosoli, 27 librairies, 600 salariés) ont été placés en redressement judiciaire, réduisant la place du livre au profit des jeux et de la papeterie.',
          },
          {
            titre: 'Les librairies des grands groupes (concentration verticale)',
            valeur: 'Madrigall · Média-Participations · Actes Sud · Albin Michel',
            detail:
              'Plusieurs grands groupes d’édition exploitent directement leurs propres enseignes de librairies vitrines à travers la France.',
            elements: [
              'Madrigall : Le Divan, Le Divan Perché, Librairie Gallimard, Librairie de Paris, Librairie Compagnie, Librairie Delamain (Paris) ; Le Hall du Livre (Nancy) ; Librairie Kléber (Strasbourg)',
              'Média-Participations : La Procure (Paris)',
              'Actes Sud : Librairie Actes Sud (Paris et Arles)',
              'Albin Michel : Librairie Albin Michel (Paris), Librairie Nouvelle (Orléans), Librairie Grand Forum (Besançon), Librairie du Mau (Châlons-en-Champagne), Librairie Anecdotes (Limoges), Au Vent des Mots (Lorient), Librairie Confluence (Sarreguemines), Nouvelles Impressions (Dinard)',
            ],
          },
        ],
      },
      {
        id: 'librairies-independantes-plateformes',
        titreSection: 'Les librairies indépendantes & plateformes solidaires',
        presentation: 'liste',
        contenu:
          'On compte plus de 3 000 librairies indépendantes en France (dont 400 à Paris) : elles constituent le 1er circuit de vente avec 40 % de parts de marché. La France détient le record mondial de librairies indépendantes par habitant, mais c’est l’un des commerces les moins rentables (~1 % de marge moyenne) et le solde ouvertures/fermetures est devenu négatif.',
        liste: [
          {
            titre: 'Plateformes solidaires pour commander en ligne chez un indépendant',
            valeur: 'Réservation & commande en ligne',
            detail:
              'Vérifiez la disponibilité en temps réel, réservez gratuitement en librairie ou faites-vous livrer directement par un libraire indépendant.',
            elements: [
              'Librairiesindependantes.com',
              'Place des Libraires',
              'Leslibraires.fr',
              'Paris Librairies',
              'Librairies 93',
              'Librest',
            ],
          },
        ],
      },
      {
        id: 'annuaire-librairies-specialisees',
        titreSection:
          'Annuaire des librairies spécialisées Romance / Romantasy & Imaginaire',
        presentation: 'annuaire',
        contenu:
          'Recherchez une ville, un code postal ou le nom d’une boutique pour trouver une librairie spécialisée Romance / Romantasy ou Imaginaire près de chez vous.',
        liste: [
          // --- ROMANCE / ROMANTASY ---
          {
            titre: 'Albi (81000)',
            valeur: 'Romance / Romantasy',
            elements: ['Story Time Café'],
          },
          {
            titre: 'Amplepuis (69550)',
            valeur: 'Romance / Romantasy',
            elements: ['Morguelune'],
          },
          {
            titre: 'Angers (49100)',
            valeur: 'Romance / Romantasy',
            elements: ['Les Grimoires de Lorphé (Librairie & Café)'],
          },
          {
            titre: 'Annecy (74000)',
            valeur: 'Romance / Romantasy',
            elements: ['Librairie 9e Quai Romance'],
          },
          {
            titre: 'Annoeullin (59112)',
            valeur: 'Romance / Romantasy',
            elements: ['Lady Bakery (Salon de thé événementiel)'],
          },
          {
            titre: 'Bordeaux (33000)',
            valeur: 'Romance / Romantasy',
            elements: ['Book Lovers'],
          },
          {
            titre: 'Caen (14000)',
            valeur: 'Romance / Romantasy',
            elements: ['Chapitre 2'],
          },
          {
            titre: 'Carvin (62220)',
            valeur: 'Romance / Romantasy',
            elements: ['Les Mille Vies (Librairie Café Refuge)'],
          },
          {
            titre: 'Chalon-sur-Saône (71100)',
            valeur: 'Romance / Romantasy',
            elements: ['Les Sorcières Pastel (Librairie Café)'],
          },
          {
            titre: 'Chasseneuil-du-Poitou (86360)',
            valeur: 'Romance / Romantasy',
            elements: ['Le Grenier des Chimères'],
          },
          {
            titre: 'Clermont-Ferrand (63000)',
            valeur: 'Romance / Romantasy',
            elements: ['Librairie Les Dryades Rêveuses (Romance & Imaginaire)'],
          },
          {
            titre: 'Dijon (21000)',
            valeur: 'Romance / Romantasy',
            elements: ['Chez Mamie'],
          },
          {
            titre: 'Dunkerque (59240)',
            valeur: 'Romance / Romantasy',
            elements: ['Le Vol Des Mots (Librairie / salon de thé spécialisée romance)'],
          },
          {
            titre: 'Entraigues (84320)',
            valeur: 'Romance / Romantasy',
            elements: ['Café librairie Autour de la romance (Safe place)'],
          },
          {
            titre: 'Grenoble (38000)',
            valeur: 'Romance / Romantasy',
            elements: ['Omie Romances Grenoble'],
          },
          {
            titre: 'La Rochelle (17000)',
            valeur: 'Romance / Romantasy',
            elements: [
              'Books Apothecary',
              'L’Atelier des Romances (Librairie Artisanat)',
              'Le Dragon Rêveur',
            ],
          },
          {
            titre: 'Laon (02000)',
            valeur: 'Romance / Romantasy',
            elements: ['Aya Books'],
          },
          {
            titre: 'Lille (59000)',
            valeur: 'Romance / Romantasy',
            elements: ['Aux Grimoires Romantiques'],
          },
          {
            titre: 'Lyon (69002)',
            valeur: 'Romance / Romantasy',
            elements: [
              'Black Spell (Librairie Romance)',
              'Chez Cheshire',
              'Momie Romances',
              'Omie Romances Lyon',
            ],
          },
          {
            titre: 'Marguerittes (30320)',
            valeur: 'Romance / Romantasy',
            elements: ['Au Cœur des Mots (Librairie Romance)'],
          },
          {
            titre: 'Metz (57000)',
            valeur: 'Romance / Romantasy',
            elements: ['Sestra’s Books & Coffee'],
          },
          {
            titre: 'Montpellier (34000)',
            valeur: 'Romance / Romantasy',
            elements: ['Ici, Tout Romance', 'La Bouquetière'],
          },
          {
            titre: 'Morlaix (29600)',
            valeur: 'Romance / Romantasy',
            elements: ['Montroulez eBook'],
          },
          {
            titre: 'Nice (06000)',
            valeur: 'Romance / Romantasy',
            elements: ['L’Envolée Librairie'],
          },
          {
            titre: 'Paris',
            valeur: 'Romance / Romantasy',
            elements: [
              'Fox Garden (Librairie romance et romantasy)',
              'Gibert Romance',
              'Plan Cœur (Librairie & café)',
            ],
          },
          {
            titre: 'Pau (64000)',
            valeur: 'Romance / Romantasy',
            elements: ['Lectures Entre Nous'],
          },
          {
            titre: 'Perpignan (66000)',
            valeur: 'Romance / Romantasy',
            elements: ['Bookine', 'Gajelice Romance'],
          },
          {
            titre: 'Rouen (76000)',
            valeur: 'Romance / Romantasy',
            elements: ['L’Encre du Cœur Librairie'],
          },
          {
            titre: 'Saint-Laurent-de-la-Salanque (66250)',
            valeur: 'Romance / Romantasy',
            elements: ['Le Coin de Mnémosyne (Librairie – Café)'],
          },
          {
            titre: 'Saumur (49400)',
            valeur: 'Romance / Romantasy',
            elements: ['Violet’s Bookshop (Romance / Fantasy)'],
          },
          {
            titre: 'Strasbourg (67000)',
            valeur: 'Romance / Romantasy',
            elements: [
              'Librairie Indépendante Escapade',
              'Nina Librairie (Romance)',
            ],
          },
          {
            titre: 'Talence (33400)',
            valeur: 'Romance / Romantasy',
            elements: ['Librairie Café Bloom Book (Romance & Romantasy)'],
          },
          {
            titre: 'Thonon-les-Bains (74200)',
            valeur: 'Romance / Romantasy',
            elements: ['Mots & Moka (Café Librairie)'],
          },
          {
            titre: 'Toulon (83000)',
            valeur: 'Romance / Romantasy',
            elements: ['La Romantiquaire (Romance)'],
          },
          {
            titre: 'Toulouse (31000)',
            valeur: 'Romance / Romantasy',
            elements: ['Librairie Comptoir du Rêve Romantasy'],
          },
          {
            titre: 'Tours (37000)',
            valeur: 'Romance / Romantasy',
            elements: [
              'Serpent de Lune — 6-8 rue des Trois Écritoires (Romance, romantasy, fantasy et dark romance)',
            ],
          },
          {
            titre: 'Valence (26000)',
            valeur: 'Romance / Romantasy',
            elements: [
              'Romance Librairie - Café — 4 rue Saunière (Librairie-café dédiée à la romance)',
            ],
          },

          // --- IMAGINAIRE ---
          {
            titre: 'Arras (62000)',
            valeur: 'Imaginaire',
            elements: ['Legendarium'],
          },
          {
            titre: 'Bordeaux (33000)',
            valeur: 'Imaginaire',
            elements: ['Mollat / Station Ausone'],
          },
          {
            titre: 'Cherbourg-en-Cotentin (50100)',
            valeur: 'Imaginaire',
            elements: [
              'Librairie Verusmor — 6 rue des Fossés (SF, fantasy, fantastique, polar — neuf & occasion)',
            ],
          },
          {
            titre: 'Dijon (21000)',
            valeur: 'Imaginaire',
            elements: [
              'Ciel Rouge — 62 rue Jean-Jacques Rousseau (Fantastique, SF, fantasy — neuf & occasion, cinéma, musique)',
            ],
          },
          {
            titre: 'Épinal (88000)',
            valeur: 'Imaginaire',
            elements: [
              'L’Octopus — 15 av. du Maréchal de Lattre de Tassigny (BD, comics, mangas + rayon SF/fantasy)',
            ],
          },
          {
            titre: 'Foix (09000)',
            valeur: 'Imaginaire',
            elements: [
              'L’Imaginarium — 16 rue Labistour (SF, fantasy, fantastique + BD/manga/comics)',
            ],
          },
          {
            titre: 'Grenoble (38000)',
            valeur: 'Imaginaire',
            elements: ['Omerveilles (La librairie de l’Imaginaire)'],
          },
          {
            titre: 'Lannion (22300)',
            valeur: 'Imaginaire',
            elements: [
              'Le Griffon d’Or — 3 rue Duguesclin (100 % imaginaire : fantasy, SF, fantastique, contes)',
            ],
          },
          {
            titre: 'Lille (59000)',
            valeur: 'Imaginaire',
            elements: ['Le Bestiaire', 'Les Quatre Chemins'],
          },
          {
            titre: 'Limoges (87000)',
            valeur: 'Imaginaire',
            elements: [
              'Le Bestiaire de Paul — 2 rue Adrien Dubouché (Fantasy, SF, fantastique — français & anglais)',
            ],
          },
          {
            titre: 'Lyon (69000)',
            valeur: 'Imaginaire',
            elements: ['Trollune (La Boutique de l’Imaginaire)'],
          },
          {
            titre: 'Marseille (13000)',
            valeur: 'Imaginaire',
            elements: [
              'Les Voix des Chapitres — 31 cours Julien (Fantasy, SF, fantastique, polar, mangas, comics)',
            ],
          },
          {
            titre: 'Nantes (44000)',
            valeur: 'Imaginaire',
            elements: ['Librairie L’Atalante'],
          },
          {
            titre: 'Paris',
            valeur: 'Imaginaire',
            elements: [
              'Gibert Joseph',
              'Jonas Images et Imaginaire',
              'La Croisée des Mondes',
              'La Dimension Fantastique',
              'Le Nuage Vert (Librairie de l’Imaginaire)',
            ],
          },
          {
            titre: 'Rennes (35000)',
            valeur: 'Imaginaire',
            elements: ['Critic'],
          },
          {
            titre: 'Rouen (76000)',
            valeur: 'Imaginaire',
            elements: [
              'Les Grimoires de Morgane — 74 rue de la République (Fantastique, fantasy, SF, ésotérisme + salon de thé)',
            ],
          },
          {
            titre: 'Thionville (57100)',
            valeur: 'Imaginaire',
            elements: [
              'L’Antre Temps — 5 rue de Strasbourg (Jeux de société/rôle + rayon SFFF)',
            ],
          },
          {
            titre: 'Toulouse (31000)',
            valeur: 'Imaginaire',
            elements: [
              'Librairie Série B — 16 rue Sainte-Ursule (SF, fantasy, fantastique, polar — VF & VO)',
            ],
          },
          {
            titre: 'Tours (37000)',
            valeur: 'Imaginaire',
            elements: ['Imaginaute'],
          },
          {
            titre: 'Voiron (38500)',
            valeur: 'Imaginaire',
            elements: [
              'Librairie Au Librius — 24 rue Dode (BD, manga, comics + rayon SF/fantasy — neuf & occasion)',
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 3. LA CARTE DE L'ÉDITION : QUI POSSÈDE QUOI EN FRANCE ?
  // =========================================================================
  {
    id: 'carte-edition-france',
    titre: 'La carte de l’édition : Qui possède quoi en France ?',
    sousTitre:
      'La réalité financière de nos étagères (Données 2025 / Classement Livres Hebdo 2026)',
    badge: 'Données 2025 · Livres Hebdo 2026',
    dateMiseAJour: '2026-12-15',
    chiffresCles: [
      {
        valeur: '~10 000',
        libelle: 'Éditeurs en France',
        precision: 'Structurés en 3 niveaux : Groupe / Maison / Collection',
      },
      {
        valeur: '75 %',
        libelle: 'Contrôlés par 5 groupes',
        precision: 'Le top 10 en détient 87 %, ne laissant que 13 % aux indépendants',
      },
      {
        valeur: '13 %',
        libelle: 'Part des indépendants',
        precision: 'Des milliers de maisons créatives et spécialisées',
      },
      {
        valeur: '80 %',
        libelle: 'Des flux chez 5 distributeurs',
        precision: 'Stockage, préparation et acheminement vers les librairies',
      },
    ],
    sections: [
      {
        id: 'architecture-3-niveaux',
        titreSection: 'Introduction : 3 niveaux et un marché très concentré',
        presentation: 'texte',
        contenu:
          'On dénombre environ 10 000 éditeurs en France, organisés selon 3 niveaux : le Groupe, la Maison d’édition et la Collection (ou label).\n\nLes 5 plus grands groupes contrôlent 75 % du marché, le top 10 en détient 87 %, ne laissant que 13 % aux indépendants. Côté logistique, 5 distributeurs contrôlent à eux seuls 80 % des flux de livres.',
      },
      {
        id: 'les-geants-2025',
        titreSection: 'Les géants de l’édition française (CA 2025)',
        presentation: 'groupes',
        contenu:
          'Les trois géants historiques concentrent un grand nombre de maisons et de collections phares en fantasy, romantasy, jeunesse et format poche.',
        liste: [
          {
            titre: 'Hachette Livre',
            valeur: 'CA : 1,35 Md€ France / 3,001 Md€ Monde',
            detail:
              'Premier groupe d’édition en France et acteur mondial majeur, présent sur l’ensemble des genres de l’imaginaire, de la romance et de la jeunesse.',
            elements: [
              'Le Livre de Poche',
              'Rageot',
              'Hachette Romans',
              'Larousse (Comet and Sparks)',
              'Bragelonne (Big Bang, Milady, Castelmore, Hauteville)',
              'Didier Jeunesse',
              'BMR (Yra)',
              'HLAB',
            ],
          },
          {
            titre: 'Editis',
            valeur: 'CA : 850 M€',
            detail:
              'Deuxième groupe d’édition français, incontournable en young adult, romance, poche et littérature de l’imaginaire.',
            elements: [
              'Pocket (Pocket Romance)',
              'Pocket Jeunesse',
              'Slalom',
              '10/18',
              '404 Éditions',
              'Chatterley',
              'L’Archipel (New Rules)',
              'Robert Laffont (Collection R)',
              'Nathan',
            ],
          },
          {
            titre: 'Média-Participations',
            valeur: 'CA : 617 M€',
            detail:
              'Acteur de premier plan en bande dessinée, fiction jeunesse, imaginaire et littérature générale.',
            elements: [
              'Seuil (Verso)',
              'Fleurus',
              'Éditions de La Martinière (La Martinière Fiction Jeunesse)',
            ],
          },
        ],
      },
      {
        id: 'autres-grands-groupes-2025',
        titreSection: 'Les autres grands groupes (CA 2025)',
        presentation: 'groupes',
        contenu:
          'Plusieurs groupes familiaux ou patrimoniaux occupent une place décisive sur les rayons fantasy, romance, romantasy et jeunesse.',
        liste: [
          {
            titre: 'Madrigall',
            valeur: 'CA : 684 M€',
            detail:
              'Groupe familial réunissant Gallimard, Flammarion et plusieurs labels majeurs d’imaginaire et de romantasy.',
            elements: [
              'Gallimard (Folio SF, Olympe)',
              'Flammarion',
              'Pygmalion',
              'J’ai Lu',
              'Calix (fusion J’ai Lu / Pygmalion)',
              'Casterman',
            ],
          },
          {
            titre: 'Albin Michel',
            valeur: 'CA : 272 M€',
            detail:
              'Maison historique indépendante qui développe un pôle dynamique en imaginaire, romantasy et littérature féminine.',
            elements: [
              'Albin Michel',
              'Nox',
              'Éditions Jouvence',
              'Château d’Âmes',
              'Éditions Leduc (Charleston, Nami)',
            ],
          },
          {
            titre: 'Groupe Glénat',
            valeur: 'CA : 125,28 M€',
            detail:
              'Poids lourd de la BD et du manga, également propriétaire du groupe Hugo Publishing.',
            elements: [
              'Glénat',
              'Hugo Publishing (Hugo New Romance, Stardust, Neotoon, Hugo Romantasy)',
            ],
          },
          {
            titre: 'Groupe Auzou',
            valeur: 'CA : 69,8 M€',
            detail:
              'Acteur majeur de la jeunesse et du young adult, maison mère de Gulf Stream Éditeur (1,9 M€ en 2025).',
            elements: ['Auzou', 'Gulf Stream Éditeur (1,9 M€ en 2025)'],
          },
          {
            titre: 'Groupe City',
            valeur: 'CA : 36 M€',
            detail:
              'Groupe actif en romantasy, fiction contemporaine et littérature grand public.',
            elements: ['Éditions Korrigan', 'Eden Éditions', 'Vibes', 'Éditions City'],
          },
        ],
      },
      {
        id: 'independants-moyens-specialises',
        titreSection: 'Les indépendants moyens & spécialisés (CA 2025)',
        presentation: 'groupes',
        contenu:
          'Des maisons intermédiaires et structures spécialisées qui pèsent fortement sur nos étagères fantasy, YA et romantasy.',
        liste: [
          {
            titre: 'Groupe Guy Trédaniel',
            valeur: 'Holding Trédaniel Participation (CA 2024 : 19,3 millions d’€)',
            detail: 'Exploitant notamment Nisha et cætera.',
            elements: ['Nisha et cætera'],
          },
          {
            titre: 'Groupe Eyrolles',
            valeur: 'CA : 37,15 M€',
            elements: ['Solleyre'],
          },
          {
            titre: 'AC Media',
            valeur: 'CA : 25 M€',
            elements: ['Lumen', 'Mana Books', 'Ki-oon'],
          },
          {
            titre: 'HarperCollins France',
            valeur: 'CA : 22,4 M€',
            elements: ['&H', 'Harlequin', 'HarperCollins'],
          },
          {
            titre: 'Michel Lafon',
            valeur: 'CA : 21,6 M€',
            elements: ['Michel Lafon'],
          },
          {
            titre: 'Multimedia Press',
            valeur: 'CA non communiqué',
            elements: ['Éditions Addictives', 'Addictasy', 'Adonia', 'Addictives Poche'],
          },
          {
            titre: 'Eilean Books',
            valeur: 'En redressement judiciaire',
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
          'La scène indépendante est un moteur créatif essentiel de la romance et de la romantasy francophone, réputée pour sa proximité avec son lectorat et ses éditions soignées.',
        liste: [
          {
            titre: 'Zoom : Éditions Bookmark',
            valeur: 'Focus objets-livres',
            detail:
              'Dorure à chaud, jaspages, soft-touch, reliés collectors ; labels MxM, Moonlight et Lost Kingdom.',
            elements: ['Éditions Bookmark', 'MxM', 'Moonlight', 'Lost Kingdom'],
          },
          {
            titre: 'Maisons indépendantes Romance & Romantasy',
            valeur: '25 maisons répertoriées',
            detail:
              'Cliquez sur les maisons soulignées en doré pour ouvrir leurs romans présents dans le catalogue.',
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
        titreSection: 'Maisons indépendantes Imaginaire adulte',
        presentation: 'liste',
        contenu:
          'Des maisons indépendantes de référence qui font vivre la fantasy adulte, la science-fiction, le fantastique et la littérature de l’imaginaire.',
        liste: [
          {
            titre: 'Maisons indépendantes Imaginaire adulte',
            valeur: '20 maisons répertoriées',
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
        titreSection: 'Nuance & Sources',
        presentation: 'encadre',
        contenu:
          'Aucune culpabilisation : l’appartenance à un grand groupe n’empêche pas l’autonomie éditoriale réelle et la passion d’équipes comme Bragelonne. Cette cartographie sert avant tout à mieux comprendre le paysage du livre en France et à faire aussi rayonner les maisons indépendantes.\n\nSources : Livres Hebdo — Classement 2026 des 100 premiers éditeurs français.',
      },
    ],
  },
];
