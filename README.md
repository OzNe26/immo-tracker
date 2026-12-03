# ImmoTrack

Outil simple pour suivre les biens immobiliers qu'on repère, pour de la **location** comme pour de l'**achat-revente**.

## Fonctionnalités

- **Liste des biens** en fiches, en tableau triable ou sur une **carte**, avec recherche, filtres et tris (note, rendement, cash-flow, marge, négo nécessaire, prix par rapport au marché…).
- **Notes de 1 à 10** sur 10 critères réglables, une note par associé, moyenne pondérée.
- **Import Leboncoin en 1 clic**, avec photo, prix, surface, ville, pièces et DPE, grâce au favori « + ImmoTrack ».
- **Étiquette DPE** officielle (A à G) cliquable, avec les interdictions de location.
- **Checklist de visite** de 34 points (structure, équipements, copro, documents…) : OK, à surveiller ou problème, avec un commentaire. Les problèmes remontent sur la fiche.
- **Rénovation** : postes de travaux, coûts, priorités et marge pour imprévus.
- **Location** : rendement brut et net, cash-flow, **fiscalité** (location nue, LMNP, SCI à l'IS) et cash-flow après impôt.
- **Achat-revente** : marge après frais et coût de détention, **fiscalité** (particulier, SCI à l'IS, marchand de biens).
- **Offre max** : le prix maximum à proposer pour atteindre vos objectifs de rendement, de cash-flow ou de marge, et le pourcentage de négociation nécessaire.
- **Prix du marché** : comparaison automatique avec les **ventes réelles** du quartier (DVF, data.gouv.fr), autour du bien ou dans la commune.
- **Suivi après achat** : devis et factures du chantier par rapport au budget, locataire et loyers encaissés, marge réelle à la revente.
- **Synchronisation automatique** entre vous deux via GitHub.
- Export JSON et CSV (Excel).

## Synchronisation automatique (une fois, sur chaque appareil)

1. Créez un jeton sur https://github.com/settings/personal-access-tokens/new :
   - **Repository access** : *Only select repositories* → le dépôt des données ;
   - **Permissions → Contents** : *Read and write* ;
   - cliquez sur *Generate token* et copiez-le.
2. Dans ImmoTrack, ouvrez **Paramètres → Synchronisation**, collez le jeton, puis cliquez sur **Enregistrer et synchroniser**.
3. Toujours dans Paramètres, choisissez un **mot de passe partagé**, puis cliquez sur **Activer l'accès partagé**.
4. Noé (et vos autres appareils) ouvrent simplement le lien du site et tapent ce mot de passe une seule fois.

Chaque modification est envoyée dans `data/biens.json`. La liste se met à jour chez l'autre en moins de 10 secondes. Les deux versions sont fusionnées bien par bien : la modification la plus récente gagne, et les suppressions sont partagées.

🔒 Ce dépôt est public, donc le fichier des biens aussi. Pour une liste privée, créez un dépôt **privé** (par exemple `immo-data`), incluez-le dans le jeton, et indiquez son nom dans le champ « Dépôt ».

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

## Partager sans la synchro automatique

Sans jeton, les données restent **dans le navigateur** de chacun. Pour les partager :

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
| Offre max | prix d'achat tel que l'objectif (rendement, cash-flow ou marge) soit tout juste atteint, en gardant le plus prudent |
| Prix du marché | médiane du prix au m² des ventes DVF des 3 dernières années (même type de bien, dans un rayon de 500 m à 2 km, sinon dans la commune) |

Les estimations d'impôts sont **simplifiées**, à valider avec un expert-comptable ou un notaire.
