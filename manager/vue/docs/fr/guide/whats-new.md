# Formivue 3.1

## Plateforme et distribution

Les composants ciblent Vue 3.5. Le moteur fonctionne aussi seul. Les paquets partagent une version et publient des modules ESM avec leurs déclarations TypeScript. Le dépôt utilise Node 24, pnpm 10.15.1 et TypeScript 6.

## Rendu et édition

Le [registre standard](./json-schema.md#render-a-designer-export) fournit les composants et les sources Tailwind. Le designer ajoute les réglages du canevas avec `formivue-vue`.

Un projet peut associer `ui.json`, `data.schema.json` et `data.json` avec des variantes, des brouillons et des archives. Consultez les [règles d’import](./json-schema.md#import-documents).

## Moteur et validation

`FormPath` parcourt les propriétés propres. `compileDataValidator` et `createDataDocument` prennent en charge le brouillon 2020-12 de JSON Schema, JSON Patch et les révisions. L’[adaptateur Zod](./validation.md) accepte aussi Zod Mini.

## Découvrir Formivue 3.1

[Lancez les sept démos](./demos.md), [testez un modèle de projet](./designer.md) ou [choisissez un profil](./extensions.md).
