# Quel formulaire s’exécute dans l’aperçu ?

Lancez `pnpm start:playground` à la racine du dépôt et ouvrez la [demande de déplacement](http://127.0.0.1:3004/?demo=business&bundle=business). Le canevas, le fichier sélectionné dans le modèle de données et la version exécutée peuvent différer. La barre du haut indique la version testée.

## Comparer une version enregistrée et un brouillon

1. Partez de **Designer**. Modifiez le titre d’un champ sur le canevas, puis cliquez sur **Prévisualiser**. Le nouveau titre apparaît avant toute sauvegarde ou génération de fichiers.
2. Sélectionnez **Variante · Madrid**. La première carte présente le budget de la mission. Dans un espace neuf, le séjour de Nora coûte 720 €.
3. Choisissez **Brouillon · Madrid**. Avec six nuits, le total passe à 1 440 €. Revenez sur la variante enregistrée pour retrouver les 720 €.
4. Sélectionnez **Designer** pour retrouver le titre modifié. Une modification du canevas réactive aussi son aperçu.

Changer la destination dans le formulaire déclenche ses [règles et réactions](./reactions.md). Choisir une autre version charge un autre formulaire. Pour comparer les traductions en conservant la saisie, utilisez [Langue du formulaire](./document-languages.md).

## Comprendre un résultat inattendu

| Symptôme                                                    | Vérification                                                                                                                                                                  |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| L’aperçu affiche une ancienne mise en page                  | Lisez **Aperçu en cours**. Choisissez **Designer** pour retrouver le canevas actuel. **JSON de base** correspond à la définition conservée dans le projet.                    |
| Une modification de `data.json` manque                      | Sélectionnez le brouillon correspondant et cliquez sur **Actualiser cette source** après modification. Ouvrir un fichier dans l’éditeur ne l’active pas.                      |
| Le formulaire précédent reste visible après une erreur JSON | Corrigez l’erreur signalée. Le dernier formulaire valide reste affiché jusqu’à la compilation des nouveaux documents.                                                         |
| Le designer revient au premier plan après réouverture       | La source choisie vaut pour la session en cours. Sélectionnez à nouveau la variante ou le brouillon.                                                                          |
| Une règle ou un bouton garde son ancien comportement        | Appliquez la modification dans son éditeur. Vérifiez les autorisations et les actions disponibles. Le sélecteur de version ne valide pas les modifications métier en attente. |

Téléchargez [l’archive du projet](./designer.md#comprendre-les-fichiers-du-projet) pour reprendre l’édition ailleurs. **Exporter le canevas** conserve le canevas courant même si vous testez une autre source.

## Ajouter un sélecteur de versions dans Vue

Installez `@formivue-design/data-model` et Vue 3.5. Dans le `setup` d’un composant, reliez cet exemple à un projet chargé par l’application. Il gère la partie documentaire du sélecteur. Affichez le canevas courant lorsque `preview.document.value` est vide.

```ts
import { onUnmounted, ref } from 'vue'
import {
  useDocumentPreview,
  useDocumentProject,
} from '@formivue-design/data-model'

const preview = useDocumentPreview()
const project = useDocumentProject({
  documentOptions: {},
  explicitPreviewOnly: true,
  applyPreview: preview.apply,
})
const activeId = ref('canvas')
const error = ref('')

function show(id: string) {
  try {
    if (id === 'canvas') {
      preview.clear()
    } else {
      const source = project.previewSources.value.find((item) => item.id === id)
      if (!source) throw new Error(id)
      preview.replace(source.read())
    }
    activeId.value = id
    error.value = ''
  } catch (cause) {
    error.value = String(cause)
  }
}

onUnmounted(preview.clear)
```

Affichez les entrées de `project.previewSources.value` et ajoutez un choix pour le canevas. Liez la sélection à `activeId`, affichez `error` et appelez `show('canvas')` quand le canevas sérialisé change. Le playground ne restaure pas automatiquement l’ancien aperçu appliqué. Si votre application propose aussi **Appliquer à l’aperçu**, actualisez le libellé après la réussite de cette opération.

Utilisez `replace` pour changer de source. Quand la définition reste identique, `apply` peut réutiliser la session et signaler les chemins en conflit. Avec des [extensions](./extensions.md), enregistrez les mêmes contrats de composants pour le projet et l’aperçu.
