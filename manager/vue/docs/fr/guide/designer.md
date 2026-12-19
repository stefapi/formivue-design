# Designer et modèles

Lancez `pnpm start:playground` puis ouvrez la galerie de modèles. Pour ouvrir directement un exemple, ajoutez l’un des paramètres suivants à `http://127.0.0.1:3004/`.

| Projet           | Paramètre        | Règle à vérifier                                 |
| ---------------- | ---------------- | ------------------------------------------------ |
| Demande de congé | `?demo=leave`    | Remplaçant à partir de 5 jours ouvrés            |
| Note de frais    | `?demo=expenses` | Justificatif à partir de 100 €                   |
| Audit qualité    | `?demo=audit`    | Action corrective dès la première non-conformité |

## Tester une note de frais

1. Ouvrez `?demo=expenses`. Sélectionnez le montant et consultez ses réglages de validation.
2. Dans l’aperçu, saisissez 99 puis 100. Vérifiez à quel moment le justificatif devient obligatoire.
3. Recommencez dans la [démo moteur](./demos.md). Les deux démos utilisent les projets de `@formivue-design/templates`. Le composant de galerie se trouve dans `@formivue-design/template-library`.

## Modifier le canevas

Ouvrez `?mode=advanced&bundle=standard`. Recherchez un composant par nom ou synonyme. Consultez son aperçu et double-cliquez pour l’insérer. Les favoris et l’historique facilitent sa réutilisation. Sélectionnez un nœud pour voir ses réglages par catégorie.

Utilisez `?demo=business` pour tester les règles, les connecteurs et la simulation de workflow avec le [profil](./extensions.md) Business ou Full. Explorez les variantes avec `?demo=variants` et les documents dynamiques avec `?mode=live-documents`.

[Modifiez une commande dans l’arbre et en JSON](./structure-editor.md) avec `?demo=structures`. Comparez les formats POST en local avec Business ou Full.

## Outils métier

Dans les profils Business et Full, la section **Métier** de la barre de gauche regroupe les règles, le simulateur, les connecteurs et le circuit de validation. Sur mobile, ouvrez **Composants** pour afficher cette barre. Les pastilles indiquent le nombre de règles, de connecteurs ou d’étapes configurés.

Pour démarrer sur un canevas vide, cliquez sur **Ajouter un composant**. Le menu du studio regroupe la langue, le profil des extensions et l’activation du JavaScript de confiance.

## Choisir un export

Conservez une archive du projet pour reprendre l’édition avec les documents associés. Pour le [rendu](./json-schema.md#render-a-designer-export), utilisez `formivue-schema.json`. Il contient la mise en page et le schéma. Enregistrez les composants nécessaires et configurez les règles métier séparément dans l’application hôte.

Pour les fichiers externes, suivez la [procédure d’import restreint](./json-schema.md#import-documents).
