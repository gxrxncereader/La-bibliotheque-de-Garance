import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const SITE_URL = 'https://gxrxncereader.github.io/PickMyNextRead/';
const LIBRARY_JSON_PATH = path.join(ROOT_DIR, 'public', 'data', 'bibliotheque.json');
const SITEMAP_OUTPUT_PATH = path.join(ROOT_DIR, 'public', 'sitemap.xml');

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildUrlEntry({loc, lastmod, changefreq, priority}) {
  const lines = ['  <url>', `    <loc>${escapeXml(loc)}</loc>`];
  if (lastmod) {
    lines.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`);
  }
  if (changefreq) {
    lines.push(`    <changefreq>${escapeXml(changefreq)}</changefreq>`);
  }
  if (priority) {
    lines.push(`    <priority>${escapeXml(priority)}</priority>`);
  }
  lines.push('  </url>');
  return lines.join('\n');
}

function generateSitemap() {
  if (!fs.existsSync(LIBRARY_JSON_PATH)) {
    throw new Error(`Catalogue introuvable : ${LIBRARY_JSON_PATH}`);
  }

  // Lecture seule stricte de public/data/bibliotheque.json
  const rawJson = fs.readFileSync(LIBRARY_JSON_PATH, 'utf8');
  const parsed = JSON.parse(rawJson);
  const livres = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.livres)
      ? parsed.livres
      : Array.isArray(parsed?.books)
        ? parsed.books
        : [];

  const todayIso = new Date().toISOString().slice(0, 10);

  // Pages principales accessibles en HTTP 200 sur GitHub Pages (sans fragment #)
  const staticPages = [
    {path: '', changefreq: 'weekly', priority: '1.0', lastmod: todayIso},
    {path: 'catalogue.html', changefreq: 'weekly', priority: '0.9', lastmod: todayIso},
    {path: 'nouveautes.html', changefreq: 'weekly', priority: '0.8', lastmod: todayIso},
    {path: 'grimoire.html', changefreq: 'monthly', priority: '0.8', lastmod: todayIso},
    {path: 'editeurs.html', changefreq: 'monthly', priority: '0.8', lastmod: todayIso},
    {path: 'coulisses.html', changefreq: 'monthly', priority: '0.8', lastmod: todayIso},
    {path: 'a-propos.html', changefreq: 'monthly', priority: '0.6', lastmod: todayIso},
  ];

  const entries = staticPages.map((page) =>
    buildUrlEntry({
      loc: `${SITE_URL}${page.path}`,
      lastmod: page.lastmod,
      changefreq: page.changefreq,
      priority: page.priority,
    }),
  );

  const seenBookIds = new Set();
  let bookCount = 0;

  for (const livre of livres) {
    const id = typeof livre?.id === 'string' ? livre.id.trim() : '';
    if (!id || seenBookIds.has(id)) continue;
    seenBookIds.add(id);

    const lastmod =
      typeof livre?.dateAjout === 'string' && ISO_DATE_RE.test(livre.dateAjout.trim())
        ? livre.dateAjout.trim()
        : undefined;

    entries.push(
      buildUrlEntry({
        loc: `${SITE_URL}livre.html?id=${encodeURIComponent(id)}`,
        lastmod,
        changefreq: 'monthly',
        priority: '0.7',
      }),
    );
    bookCount += 1;
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');

  fs.mkdirSync(path.dirname(SITEMAP_OUTPUT_PATH), {recursive: true});
  fs.writeFileSync(SITEMAP_OUTPUT_PATH, xml, 'utf8');

  console.log(
    `[sitemap] public/sitemap.xml généré avec succès (${staticPages.length} pages principales + ${bookCount} fiches livres = ${entries.length} URLs).`,
  );
}

generateSitemap();
