---
order: 0
---

# Introduction

[Choisir les bibliothèques](./packages.md) · [Fichiers JSON et champs](./documents.md)

`@formivue/core` gère les valeurs, la validation et le cycle de vie des champs. `@formivue/vue` relie cet état aux composants Vue.

## Choisir une approche

- Déclarez les champs dans Vue avec `Field`, `ArrayField`, `ObjectField` et `VoidField`.
- Pour un formulaire dynamique, confiez sa description JSON à `SchemaField`.

Dans les deux cas, `FormProvider` fournit le contexte. Pour un schéma, enregistrez vos composants ou utilisez [le registre standard](./json-schema.md#render-a-designer-export).

## Démarrer avec le designer visuel

Depuis une [copie locale du dépôt](./demos.md), lancez `pnpm start:playground`. Ouvrez la [demande de déplacement](http://127.0.0.1:3004/?demo=business&bundle=business) pour suivre un formulaire de la conception à l’approbation.

1. [Modifiez un champ](./designer.md) et [comparez le canevas à un brouillon JSON](./preview.md).
2. [Traduisez une option](./document-languages.md) et [calculez un total](./reactions.md).
3. [Construisez une séquence d’actions](./actions.md), puis [testez le connecteur et le circuit](./business.md).

Les paquets ci-dessous servent à intégrer un formulaire dans votre application Vue.

## Installation

```bash
npm install @formivue/core @formivue/vue vue@^3.5.0
```

## Guides

### Référence

- [Moteur](./core.md) et [effets](./effects.md)
- [Composants Vue](./vue-components.md) et [schémas JSON](./json-schema.md)
- [Formulaires multilingues](./document-languages.md) et changement de langue dans Vue
- [Validation](./validation.md) et [intégrations](./ecosystem-bridges.md)
- [Réactivité](./reactive.md) et [comparaison avec Vue](./reactive-vs-vue.md)
- [Utilitaires](./utilities.md)
- [Nouveautés](./whats-new.md)

## Playground

Lancez `pnpm demo:playground` à la racine du dépôt. Dans la rubrique des formulaires du designer, choisissez un modèle et modifiez une valeur pour observer ses règles.

## Découvrir Formivue 3.2

[Lancez les sept démos](./demos.md), [testez un modèle de projet](./designer.md) ou [choisissez un profil](./extensions.md).
