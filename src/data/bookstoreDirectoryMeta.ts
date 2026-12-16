import {normalizeText} from '../utils/libraryEngine';

export interface VerifiedBookstoreMeta {
  address?: string;
  website?: string;
  instagram?: string;
}

/**
 * Verified street addresses and official links for specialized French
 * Romance / Romantasy and Imaginaire bookstores featured in "Coulisses du livre".
 * Keys are normalized bookstore names (diacritics stripped, lowercase).
 */
const VERIFIED_BOOKSTORE_META: Record<string, VerifiedBookstoreMeta> = {
  'story time cafe': {
    address: '18 rue de l’Hôtel de Ville, 81000 Albi',
  },
  morguelune: {
    address: '8 rue Centrale, 69550 Amplepuis',
  },
  'les grimoires de lorphe': {
    address: '14 rue Cordelle, 49100 Angers',
  },
  'librairie 9e quai romance': {
    address: '55 rue Carnot, 74000 Annecy',
  },
  'book lovers': {
    address: '21 rue Saint-James, 33000 Bordeaux',
  },
  'black spell': {
    address: '6 rue Dubois, 69002 Lyon',
  },
  'sestra s books & coffee': {
    address: '4 rue Saint-Gengoulf, 57000 Metz',
  },
  "sestra's books & coffee": {
    address: '4 rue Saint-Gengoulf, 57000 Metz',
  },
  'ici, tout romance': {
    address: '94 avenue du Pont Juvénal, 34000 Montpellier',
  },
  'fox garden': {
    address: '35 rue de l’Échiquier, 75010 Paris',
  },
  'gibert romance': {
    address: '28 boulevard Saint-Michel, 75006 Paris',
    website: 'https://www.gibert.com',
  },
  'plan coeur': {
    address: '43 rue Daubenton, 75005 Paris',
  },
  'l encre du coeur librairie': {
    address: '11 rue aux Ours, 76000 Rouen',
  },
  'nina librairie': {
    address: '34 quai des Bateliers, 67000 Strasbourg',
  },
  'librairie cafe bloom book': {
    address: '35 cours Gambetta, 33400 Talence',
  },
  'la romantiquaire': {
    address: '26 rue Émile Gimelli, 83000 Toulon',
    website: 'https://www.laromantiquaire.fr',
  },
  'librairie comptoir du reve romantasy': {
    address: '34 rue de Rémusat, 31000 Toulouse',
    website: 'https://www.librairiecomptoirdureve.fr',
  },
  legendarium: {
    address: '20 rue Émile-Legrelle, 62000 Arras',
  },
  'mollat / station ausone': {
    address: '15 rue Vital-Carles, 33000 Bordeaux',
    website: 'https://www.mollat.com',
  },
  omerveilles: {
    address: '5 rue Bayard, 38000 Grenoble',
    website: 'https://www.omerveilles.com',
  },
  'les quatre chemins': {
    address: '142 rue Pierre Mauroy, 59000 Lille',
    website: 'https://www.librairielesquatrechemins.fr',
  },
  trollune: {
    address: '25 rue Sébastien Gryphe, 69007 Lyon',
    website: 'https://www.trollune.com',
  },
  'librairie l atalante': {
    address: '15 rue des Vieilles-Douves, 44000 Nantes',
    website: 'https://www.librairielatalante.com',
  },
  'gibert joseph': {
    address: '26 boulevard Saint-Michel, 75006 Paris',
    website: 'https://www.gibert.com',
  },
  'jonas images et imaginaire': {
    address: '83 rue du Château des Rentiers, 75013 Paris',
  },
  'la croisee des mondes': {
    address: '304 rue de Belleville, 75020 Paris',
  },
  'la dimension fantastique': {
    address: '106 rue La Fayette, 75010 Paris',
  },
  'le nuage vert': {
    address: '41 rue Monge, 75005 Paris',
    website: 'https://www.lenuagevert.fr',
  },
  critic: {
    address: '19 rue Hoche, 35000 Rennes',
    website: 'https://www.librairie-critic.fr',
  },
  imaginaute: {
    address: '71 rue du Commerce, 37000 Tours',
    website: 'https://www.imaginaute.com',
  },
};

export interface ParsedBookstore {
  name: string;
  address?: string;
  specialty?: string;
  mapsUrl: string;
  instagramUrl: string;
  websiteUrl: string;
  hasDirectWebsite: boolean;
}

function normalizeLookupKey(raw: string): string {
  return normalizeText(raw)
    .replace(/['’`]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseBookstoreEntry(
  rawElement: string,
  cityLabel: string,
): ParsedBookstore {
  let working = rawElement.trim();
  let explicitUrl: string | undefined;

  // Support optional "| https://..." suffix if added via Admin
  const pipeMatch = working.match(/\|\s*(https?:\/\/\S+)\s*$/i);
  if (pipeMatch) {
    explicitUrl = pipeMatch[1];
    working = working.slice(0, pipeMatch.index).trim();
  }

  // Extract trailing parenthetical specialty note, e.g. "(Romance, romantasy...)"
  let specialty: string | undefined;
  const parenMatch = working.match(/\(([^()]+)\)\s*$/);
  if (parenMatch) {
    specialty = parenMatch[1].trim();
    working = working.slice(0, parenMatch.index).trim();
  }

  // Extract inline street address after em-dash " — "
  let name = working;
  let inlineAddress: string | undefined;
  const dashSplit = working.split(/\s+—\s+/);
  if (dashSplit.length >= 2) {
    name = dashSplit[0].trim();
    inlineAddress = dashSplit.slice(1).join(' — ').trim();
  }

  const lookupKey = normalizeLookupKey(name);
  const meta = VERIFIED_BOOKSTORE_META[lookupKey];

  const cleanCity = cityLabel.trim();
  const cityNameOnly = cleanCity.replace(/\s*\([^)]*\)\s*/g, '').trim();

  let fullAddress: string | undefined;
  if (inlineAddress) {
    // Append city if not already included in inline address
    const hasCity = normalizeText(inlineAddress).includes(normalizeText(cityNameOnly));
    fullAddress = hasCity ? inlineAddress : `${inlineAddress}, ${cleanCity.replace(/[()]/g, '')}`;
  } else if (meta?.address) {
    fullAddress = meta.address;
  }

  const mapsQuery = fullAddress
    ? `${name}, ${fullAddress}`
    : `${name}, librairie ${cleanCity}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;

  const directSite = explicitUrl && !explicitUrl.includes('instagram.com')
    ? explicitUrl
    : meta?.website;
  const directInstagram = explicitUrl && explicitUrl.includes('instagram.com')
    ? explicitUrl
    : meta?.instagram;

  const instagramUrl =
    directInstagram ||
    `https://www.google.com/search?q=${encodeURIComponent(`site:instagram.com "${name}" ${cityNameOnly} librairie`)}`;

  const websiteUrl =
    directSite ||
    `https://www.google.com/search?q=${encodeURIComponent(`"${name}" librairie ${cityNameOnly}`)}`;

  return {
    name,
    address: fullAddress,
    specialty,
    mapsUrl,
    instagramUrl,
    websiteUrl,
    hasDirectWebsite: Boolean(directSite),
  };
}
