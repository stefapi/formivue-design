# Démos et playgrounds

À la racine du dépôt, utilisez Node 24 et pnpm 10.34.11. Installez les dépendances une fois, puis choisissez une commande.

```bash
pnpm install --frozen-lockfile
```

| Commande                             | Port par défaut | À essayer                                                    |
| ------------------------------------ | --------------- | ------------------------------------------------------------ |
| `pnpm demo:playground`               | 5174            | Changer de modèle dans le formulaire du designer             |
| `pnpm start:playground`              | 3004            | Modifier un [projet](./designer.md) et exporter son schéma   |
| `pnpm start:charts`                  | 3005            | Filtrer les 20 graphiques par famille et rechercher un titre |
| `pnpm start:basic`                   | 3000            | Modifier un champ et consulter le JSON                       |
| `pnpm start:multi-workspace`         | 3001            | Passer d’un formulaire à l’autre                             |
| `pnpm start:sandbox`                 | 3002            | Tester le canevas dans une iframe                            |
| `pnpm start:sandbox-multi-workspace` | 3003            | Enregistrer les deux espaces et recharger la page            |

Ouvrez l’adresse locale indiquée par la commande, par exemple `http://127.0.0.1:3004/`.

[Modifiez une commande dans l’arbre et en JSON](./structure-editor.md) avec `?demo=structures`. Comparez les formats POST en local avec Business ou Full.

## Choisir un exercice dans le designer

Après `pnpm start:playground`, ouvrez un des espaces locaux suivants.

| Exercice                                                                                     | Première vérification                                                                                 |
| -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [Demande de déplacement](http://127.0.0.1:3004/?demo=business&bundle=business)               | [Comparez Madrid et Paris](./preview.md), puis revenez au designer.                                   |
| [Atelier de traduction](http://127.0.0.1:3004/?demo=business&bundle=business&translations=1) | [Identifiez les libellés hérités et contrôlez un CSV](./document-languages.md#atelier-de-traduction). |
| [Déplacement sans boutons](http://127.0.0.1:3004/?demo=business&bundle=business&legacy=5)    | [Reconstruisez les deux barres d’actions](./action-walkthrough.md).                                   |
| [Validation de commande](http://127.0.0.1:3004/?demo=approval&bundle=business)               | [Reprenez une validation et inspectez le second POST](./business.md).                                 |

Si vous avez déjà enregistré des modifications, utilisez un profil de navigateur vierge pour retrouver les exemples initiaux. Exportez votre projet avant de le remplacer.

## Quelles données sont conservées ?

Dans les quatre petits designers, modifiez le titre d’un champ, enregistrez puis rechargez dans le même navigateur à la même adresse. L’export JSON contient les arbres des espaces de travail. Utilisez le designer principal pour exporter un document `{ form, schema }` prêt au rendu.

Dans la démo moteur, changez le montant des frais puis passez à un autre modèle. La note de frais conserve ses valeurs tant que le composant reste monté. Dans la galerie en français, recherchez `boite a moustaches` pour tester la recherche sans accents.

Dans le **Menu du studio**, ouvrez les ateliers dans un nouvel onglet. Dans la démo en direct, un point signale chaque fichier JSON modifié. Abandonnez un brouillon pour retrouver la version active du fichier sélectionné.

Dans les quatre petits studios, modifiez les valeurs dans l’aperçu et téléchargez `preview-values.json` pour conserver uniquement la saisie de test. Dans la démo moteur, **Envoyer localement** conserve la dernière soumission de chaque exemple dans l’onglet. Dans la démo graphique, comparez les totaux de tous les canaux aux graphiques filtrés et téléchargez `sales.json`.

## VitePress

`pnpm demo:docs` sert les guides sur le port 5175. `pnpm demo:all` lance les guides et la démo moteur. Changez les ports avec `FORMIVUE_DEMO_PORT` et `FORMIVUE_DOCS_PORT`. Réservez `FORMIVUE_NO_BUILD=1` aux paquets déjà compilés et à jour.
