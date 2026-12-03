# ImmoTrack · Noé & Enzo

Outil simple pour suivre les biens immobiliers qu'on repère, pour de la **location** comme pour de l'**achat-revente**.

## Fonctionnalités

- **Liste des biens** en cartes ou en tableau (tri par colonne), avec recherche et filtres par statut et par stratégie.
- **Statuts** : Repéré → Contacté → Visité → Offre faite → Acheté / Abandonné.
- **Notes de 1 à 10** sur 10 critères (emplacement, état, potentiel locatif, plus-value, coup de cœur…), **une note par associé**, avec des poids réglables. La note globale est la moyenne pondérée.
- **Rénovation** : description, postes de travaux avec leur coût et leur priorité, marge pour imprévus.
- **Achat & financement** : prix affiché ou négocié, notaire, frais d'agence, apport, taux, durée, mensualité.
- **Location** : rendement brut et net, cash-flow mensuel (vacance, charges, taxe foncière, PNO, gestion).
- **Achat-revente** : marge nette de frais de vente et de portage (intérêts et charges pendant l'opération), en € et en %.
- **Import Leboncoin** : photos, prix, surface, ville, pièces et DPE récupérés en un clic (voir plus bas).
- **Avis & journal** : points forts et faibles, notes datées de chacun (visites, échanges…).
- **Export** JSON (sauvegarde et partage) et CSV (Excel).

## Mettre en ligne sur GitHub Pages

1. Créez un dépôt sur GitHub (par exemple `immo-tracker`), en privé ou en public.
2. Ajoutez-y les fichiers de ce dossier : `index.html`, `data/biens.json` et `README.md`.
3. Allez dans **Settings → Pages → Source : Deploy from a branch → `main` / `(root)`**, puis cliquez sur Save.
4. Le site est disponible après environ une minute sur `https://<votre-pseudo>.github.io/immo-tracker/`.

> ⚠️ Avec un compte GitHub gratuit, GitHub Pages ne fonctionne qu'avec un dépôt **public**. Si vous ne voulez pas que votre liste soit visible, ne commitez pas `data/biens.json` et partagez le fichier entre vous autrement (voir plus bas).

## Importer une annonce Leboncoin

**Méthode fiable : le bouton « + ImmoTrack »**
1. Ouvrez **Paramètres** dans l'outil.
2. Glissez le bouton orange **+ ImmoTrack** dans la barre de favoris du navigateur.
3. Sur une annonce Leboncoin, cliquez sur ce favori : le bien s'ouvre dans l'outil, pré-rempli avec **toutes les photos**, le titre, le prix, la surface, la ville, le nombre de pièces, le DPE et la description.
4. Vérifiez puis cliquez sur **Enregistrer**. Une annonce déjà présente dans la liste est détectée automatiquement.

Le favori s'exécute dans votre propre navigateur, sur la page de l'annonce : Leboncoin ne le bloque donc pas. Sur les autres sites (SeLoger, PAP…), il récupère au moins la photo et le titre.

**Méthode automatique : coller le lien**
Quand vous collez un lien dans la fiche d'un bien qui n'a pas de photo, l'outil tente de récupérer l'image via le service gratuit Microlink (environ 50 requêtes par jour). Leboncoin bloque souvent ce genre de robot : si ça échoue, utilisez le favori.

## Comment on partage les données entre nous deux

Les données sont enregistrées **dans le navigateur** de chacun (localStorage). Pour vous synchroniser :

1. Celui qui a fait les modifications clique sur **Exporter JSON**, ce qui télécharge `biens.json`.
2. Il remplace `data/biens.json` dans le dépôt (sur github.com : *Add file → Upload files*).
3. L'autre ouvre **Paramètres → Recharger depuis le dépôt**.

Vous pouvez aussi vous envoyer le fichier et utiliser **Importer** : l'outil propose de fusionner, et la version la plus récente de chaque bien est gardée.

Au tout premier lancement, le site charge automatiquement `data/biens.json`. Celui-ci contient un bien d'**exemple**, à supprimer.

## Utiliser en local

Ouvrez simplement `index.html` dans un navigateur. Pour que « Recharger depuis le dépôt » fonctionne en local, lancez un petit serveur :

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

## Formules utilisées

| Indicateur | Calcul |
|---|---|
| Coût total | prix d'achat + notaire + frais d'agence + travaux + imprévus + frais divers |
| Rendement brut | loyer × 12 / coût total |
| Rendement net | (loyers encaissés − charges, taxe foncière, PNO, gestion) / coût total |
| Cash-flow | (loyers encaissés − charges) / 12 − mensualité du crédit |
| Marge revente | prix de revente − frais de vente − coût total − portage |

Les calculs sont **avant impôts** : la fiscalité dépend de votre structure (SCI à l'IR ou à l'IS, LMNP, marchand de biens…).
