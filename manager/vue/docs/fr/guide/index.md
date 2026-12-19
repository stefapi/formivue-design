---
order: 0
---

# Introduction

`@formivue/core` gère les valeurs, la validation et le cycle de vie des champs. `@formivue/vue` relie cet état aux composants Vue.

## Choisir une approche

- Déclarez les champs dans Vue avec `Field`, `ArrayField`, `ObjectField` et `VoidField`.
- Pour un formulaire dynamique, confiez sa description JSON à `SchemaField`.

Dans les deux cas, `FormProvider` fournit le contexte. Pour un schéma, enregistrez vos composants ou utilisez [le registre standard](./json-schema.md#render-a-designer-export).

## Installation

```bash
npm install @formivue/core @formivue/vue vue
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

## Découvrir Formivue 3.1

[Lancez les sept démos](./demos.md), [testez un modèle de projet](./designer.md) ou [choisissez un profil](./extensions.md).
