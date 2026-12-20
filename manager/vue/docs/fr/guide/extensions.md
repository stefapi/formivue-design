# Profils et extensions

Dans le [designer](./designer.md), `bundle` sélectionne les extensions, `mode` ouvre un espace de travail et `profile` règle la visibilité des propriétés. Essayez `?mode=advanced&bundle=standard&profile=business` pour conserver six familles avancées et simplifier le panneau de réglages.

| Profil   | Paramètre          | Fonctionnalités                                                                                           |
| -------- | ------------------ | --------------------------------------------------------------------------------------------------------- |
| Light    | `?bundle=light`    | Composants de base de Formivue                                                                            |
| Standard | `?bundle=standard` | Light et les familles de sélection, saisie, affichage, données, navigation et actions                     |
| Business | `?bundle=business` | Standard avec parcours, signature, médias, adresse, texte riche éditable, règles, connecteurs et workflow |
| Full     | `?bundle=full`     | Business avec 20 graphiques et Monaco                                                                     |

[Modifiez une commande dans l’arbre et en JSON](./structure-editor.md) avec `?demo=structures`. Comparez les formats POST en local avec Business ou Full.

[Réactions des composants](./reactions.md) explique comment ouvrir l’éditeur visuel dans Business et Full et exécuter les réactions du schéma exporté.

Le profil Standard ajoute les groupes de boutons et l’éditeur avancé. Utilisez Business ou Full pour la [demande de déplacement avec actions](./actions.md).

Light fournit Button, Submit et Reset avec les réglages de base. Standard ajoute ButtonGroup, DropdownButton et ActionBar. Les [outils métier](./business.md) nécessitent Business ou Full. Si une commande manque, contrôlez à la fois `bundle` et le filtre des propriétés. Utilisez `profile=developer` pour l’éditeur visuel de réactions. Une commande visible nécessite toujours un gestionnaire à l’exécution.

## Enregistrer les composants utiles

Choisissez les mêmes familles dans `@formivue-design/shadcn-advanced-designer` et `@formivue-design/shadcn-advanced-runtime`. Pour un questionnaire avec autocomplétion, enregistrez les étapes et la saisie avec le registre standard.

```bash
npm install vue@^3.5.0 @formivue/core @formivue/vue @formivue-design/formivue-runtime @formivue-design/shadcn-advanced-runtime
```

```ts
import { createSchemaField } from '@formivue/vue'
import { Materials } from '@formivue-design/formivue-runtime'
import { AdvancedMaterials as flow } from '@formivue-design/shadcn-advanced-runtime/flow'
import { AdvancedMaterials as inputs } from '@formivue-design/shadcn-advanced-runtime/inputs'

const { SchemaField } = createSchemaField({
  components: { ...Materials, ...flow, ...inputs },
})
```

| Sous-chemin   | Composants du schéma                                                                          |
| ------------- | --------------------------------------------------------------------------------------------- |
| `/selection`  | Combobox, ToggleGroup, TreeTransfer, TableTransfer, MultiDatePicker, ColorPicker              |
| `/inputs`     | TagsInput, InputOTP, AutoComplete, Mentions, RangeSlider                                      |
| `/display`    | Avatar, Badge, HoverCard, Descriptions, Timeline, Result, Statistic, Progress, QRCode         |
| `/data`       | DataTable, Matrix, MatrixTable                                                                |
| `/navigation` | Calendar, Tour, Carousel, CarouselSlide, Resizable, ResizablePanel, ScrollArea, Sheet, Drawer |
| `/flow`       | Questionnaire, QuestionnaireStep, Stepper, StepperStep                                        |
| `/signature`  | Signature                                                                                     |
| `/media`      | MediaUpload                                                                                   |
| `/location`   | Address                                                                                       |

Pour un formulaire existant, vérifiez chaque `x-component`, y compris les enfants, dans le registre cible. Testez le schéma après sérialisation JSON dans l’aperçu et dans le [moteur de rendu](./json-schema.md#render-a-designer-export) avant de changer de profil.

## Paquets facultatifs

- `@formivue-design/code-editor` regroupe Monaco, Babel et Prettier. Les autres profils utilisent un éditeur texte.
- `@formivue-design/rich-text-runtime` et `@formivue-design/rich-text-designer` permettent l’édition avec Tiptap.
- `@formivue-design/charts-runtime` et `@formivue-design/charts-designer` ajoutent les graphiques. Les composants avancés fonctionnent sans Unovis. Choisissez les entrées `/classic`, `/network` ou `/maps` selon les graphiques utilisés.
- `@formivue/workflow` exécute les workflows. `@formivue-design/workflow-builder` fournit l’éditeur visuel.

## Barre d’outils Tiptap

Dans Business ou Full, sélectionnez **Texte riche** et activez **Barre de mise en forme**. Cochez les **Boutons de la barre** puis ouvrez l’aperçu. Masquer la barre conserve la sélection. Ces options règlent la visibilité des boutons. Les raccourcis clavier et les formats existants restent disponibles.

```json
{
  "x-component": "RichText",
  "x-component-props": {
    "toolbar": true,
    "toolbarItems": ["bold", "italic", "h2", "bulletList", "undo", "redo"]
  }
}
```

Sans `toolbarItems`, les 14 boutons sont visibles. Une liste vide masque la barre. Valeurs disponibles — `bold`, `italic`, `underline`, `strike`, `h2`, `h3`, `bulletList`, `orderedList`, `blockquote`, `link`, `unlink`, `undo`, `redo`, `clear`.

## Compilations isolées

Le sélecteur interactif charge les extensions à la demande. Pour exclure les autres profils de la distribution, utilisez une compilation fixe. Elle ignore `bundle` et génère `profiles/<profile>/dist` sous `examples/designer-playground`.

```bash
pnpm build
pnpm build:profiles
pnpm size:profiles
```
