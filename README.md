# La Bibliothèque de Garance

Catalogue littéraire personnel dédié à la fantasy, à la romantasy et à la dark fantasy.  
Site 100 % statique, gratuit à héberger sur **GitHub Pages**, sans abonnement ni serveur payant.

---

## Structure du projet

- `index.html` — Page d'accueil immersive
- `catalogue.html` — Catalogue complet avec recherche et filtres combinables (logique ET)
- `livre.html` — Fiche individuelle d'un ouvrage et recommandations similaires
- `nouveautes.html` — Derniers livres ajoutés classés chronologiquement
- `a-propos.html` — Histoire du projet, zones personnalisables et emplacement portrait
- `admin.html` — Interface d'administration (ajout/modification/suppression, catégories, import/export JSON & CSV)
- `public/data/bibliotheque.json` — **Base de données centralisée** contenant tous les livres, catégories et textes de la page À propos
- `public/covers/` — Dossier prévu pour stocker vos fichiers d'images de couvertures (ex. `./covers/mon-livre.jpg`)
- `.github/workflows/deploy.yml` — Workflow automatique de publication gratuite sur GitHub Pages
- `GUIDE-UTILISATION.md` — Guide pas-à-pas pour gérer le catalogue et mettre le site en ligne

---

## Lancer le site sur votre ordinateur (facultatif)

Si vous souhaitez tester ou modifier le site en local :

```bash
npm install
npm run dev
```

Pour générer la version prête à héberger dans le dossier `dist/` :

```bash
npm run build
```

---

## Publier gratuitement sur GitHub Pages

1. Créez un compte gratuit sur [github.com](https://github.com) puis créez un nouveau dépôt (par exemple `la-bibliotheque-de-garance`).
2. Importez l'ensemble des fichiers du projet (extraits de l'archive ZIP) dans votre dépôt.
3. Dans votre dépôt GitHub, ouvrez **Settings** → **Pages**.
4. Dans la section **Build and deployment**, choisissez **Source : GitHub Actions**.
5. Le workflow `.github/workflows/deploy.yml` déjà inclus construira et publiera automatiquement votre site à l'adresse :
   `https://<votre-pseudo>.github.io/la-bibliotheque-de-garance/`

Consultez **`GUIDE-UTILISATION.md`** pour savoir comment ajouter vos livres, importer un fichier Excel/CSV, ajouter vos couvertures et mettre à jour le site en ligne en 2 minutes.
