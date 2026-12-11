# Guide simple d'utilisation — La Bibliothèque de Garance

Ce guide est conçu pour être suivi facilement, même sans aucune connaissance en programmation.

---

## 1. Supprimer les livres d'exemple

Le site est livré avec **10 livres fictifs d'exemple** pour vous permettre de découvrir la recherche, les filtres et les recommandations.

Quand vous êtes prête à ajouter vos vrais livres :
1. Cliquez sur **Administration** en haut à droite du site.
2. Dans l'onglet **Livres**, cliquez sur **Supprimer les 10 livres d'exemple**.
3. Confirmez la suppression.

---

## 2. Ajouter ou modifier un livre

1. Ouvrez la page **Administration**.
2. Cliquez sur **Ajouter un livre** (ou **Modifier** sur une fiche existante).
3. Renseignez le titre, l'auteur, la maison d'édition, le genre principal et le résumé.
4. Sélectionnez les **tropes**, **univers**, **ambiances** et **tags** existants ou ajoutez-en de nouveaux directement en tapant leur nom puis en appuyant sur `Entrée`.
5. Cochez **Mettre en avant sur l'accueil** si vous souhaitez que le livre apparaisse dans la *Sélection de la bibliothèque*.
6. Enregistrez.

> Les filtres et catégories du catalogue se mettent à jour automatiquement dès qu'un livre est ajouté.

---

## 3. Ajouter les couvertures de vos livres

Vous avez deux possibilités simples :

- **Méthode 1 (la plus rapide)** : dans le formulaire d'un livre, cliquez sur **Importer une image depuis l'ordinateur**. L'image est automatiquement redimensionnée et enregistrée dans votre fichier `bibliotheque.json`.
- **Méthode 2 (recommandée si vous avez plus de 100 livres)** :
  1. Placez vos images de couvertures (`.jpg` ou `.webp`) dans le dossier `public/covers/` de votre dépôt GitHub (par exemple `public/covers/fourth-wing.jpg`).
  2. Dans le champ **Couverture du livre**, indiquez simplement : `./covers/fourth-wing.jpg`.

---

## 4. Importer ou exporter en CSV (Excel / Google Sheets)

Si vous tenez déjà une liste de livres dans un tableur :
1. Dans **Administration** → **Import & Export (JSON / CSV)**, cliquez sur **Télécharger un modèle CSV**.
2. Ouvrez ce fichier dans Excel, LibreOffice ou Google Sheets et remplissez vos lignes.
   - Pour indiquer plusieurs tropes, univers, ambiances ou tags dans une même cellule, séparez-les par le caractère `|` (exemple : `Enemies to Lovers | Slow Burn`).
3. Enregistrez en CSV, puis importez-le dans l'onglet **Import & Export**.

---

## 5. Personnaliser la page « À propos » et ajouter votre portrait

1. Allez dans **Administration** → **Page À propos**.
2. Remplacez les zones `[Zone à personnaliser]` par vos propres textes.
3. Importez votre portrait (ou laissez le médaillon gravé en attendant).
4. Cliquez sur **Enregistrer la page À propos**.

---

## 6. Comment publier vos modifications sur GitHub Pages

Comme le site est **100 % statique et gratuit** (sans serveur payant), vos modifications faites dans l'Administration sont d'abord sauvegardées en brouillon dans votre navigateur pour que vous puissiez les vérifier en direct sur toutes les pages.

Pour rendre vos changements visibles par tous les visiteurs :
1. Dans **Administration**, cliquez sur le bouton doré **Exporter bibliotheque.json**.
2. Ouvrez votre dépôt sur GitHub et allez dans le dossier `public/data/`.
3. Cliquez sur `bibliotheque.json` (ou sur **Add file → Upload files**), puis remplacez le fichier par celui que vous venez de télécharger.
4. Cliquez sur **Commit changes**.
5. GitHub Actions reconstruit et publie automatiquement votre site en 1 à 2 minutes.
