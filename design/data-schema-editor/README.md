# @formivue-design/data-schema-editor

`DataSchemaEditor` edits a controlled JSON Schema draft. The caller owns the
draft and validates it before compiling the form. Enable `tree` for a schema
inspector or use `builder` for the shared structure tree, contextual properties and advanced field settings. Pass
the dependencies returned by `compileFormDocuments` to show
where each schema is used, including through local anchors and references.
The `navigate` event returns a stable component ID. The `inspector` slot is
available for application actions such as variant renaming.

## Installation

```sh
npm install @formivue-design/data-schema-editor vue@^3.5.0
```

## Dependencies

- **Required peer** — `vue@^3.5.0`.
- **Installed by npm** — `@formivue-design/formivue-transformer`, `@formivue-design/i18n-editor`, `@formivue-design/structure-editor`, `@formivue-design/vue-ui`, `@formivue/json-schema`.

In your Tailwind CSS 4 entry, register the package sources and the [shared UI theme](https://github.com/stefapi/formivue-design/blob/main/design/vue-ui/README.md#consumer-theme). Adjust the path relative to your stylesheet.

```css
@source '../node_modules/@formivue-design/data-schema-editor/dist';
@source '../node_modules/@formivue-design/i18n-editor/dist';
```

## Quick start

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { DataSchemaEditor } from '@formivue-design/data-schema-editor'
import '@formivue-design/data-schema-editor/styles.css'

const draft = ref<
  InstanceType<typeof DataSchemaEditor>['$props']['modelValue']
>({ type: 'object', properties: {} })
</script>

<template>
  <DataSchemaEditor v-model="draft" builder searchable />
</template>
```

Pass `:i18n="ui.i18n"` to enable title and description translations for
forms with two or more locales. In builder mode, open **Translations** on the
selected node or use **Translate** in **General**. Applying a draft emits
`update:modelValue` with the updated schema. The tree counts locales where
all existing texts are explicitly translated or hidden. Filter missing
translations across all languages or for one locale. The `locale` prop
controls the editor interface independently.

## Integration

Include `@formivue-design/data-schema-editor/styles.css` for the field builder
and tree inspector layouts. Register the editor's `dist` directory and
the [`vue-ui` sources](https://github.com/stefapi/formivue-design/blob/main/design/vue-ui/README.md) in the Tailwind entry.

`DataValuesEditor` uses the same searchable tree for test data, including
read-only and off-form fields. Select a property marked **Absent** to
enter JSON and choose **Set test value**, or explicitly select a schema
example. Browsing never inserts a value. Removing a schema property from
the data makes it available again as an absent key. The root must remain
an object. Use Alt + ↑ or Alt + ↓ to reorder array items. Editing the
schema does not replace test values.

Pass `loadMonaco` to `DataValuesEditor` to offer the optional Monaco editor
for the selected JSON value. Formatting updates the local input. Choose
**Set test value** to apply it. Invalid edits can be restored to the
current stored value.

## Editing a schema in the builder

Select a field, tuple position or definition to inspect its JSON Pointer.
The properties panel edits names, descriptions, types and required status.
Use **Field settings** for validation rules, metadata, bindings and advanced
keywords. Select the root to open **Schema settings**. The `searchable` prop
enables filtering by name, title, linked component label, type or path.

A rename is committed on blur or Enter. Escape cancels the input. Names used
by bound components are protected. Use the host’s reconciliation workflow
for changes involving bindings and variant data. A successful property
rename updates required names, dependency rules and local pointer references.
Anchors and references to other resources remain unchanged. Tuple positions
retain their order. The optional trailing `items` schema can be removed.

The stylesheet imports the shared tree styles. Custom hosts can use
`dataSchemaAdapter` for inspection and `dataSchemaSessionAdapter` with
`createStructureSession` from `@formivue-design/structure-editor` for edits.
Pass a context with optional `linked` pointers and `componentLabel(pointer)`.
Supply plain JSON documents and use `session.replace(schema)` for external
source updates. Only persist the accepted schema. The structure tree does
not modify test values or apply the draft to a running form.

## Draft 2020-12 coverage

The graphical [keyword round-trip tests](https://github.com/stefapi/formivue-design/blob/main/design/data-schema-editor/src/__tests__/schema-keywords.spec.ts)
start from an empty schema inspector. They add each rule, change it, export
and reimport the documents, and remove the rule. Subschema tests also switch
between object, `true` and `false` using the schema form selector.
The [branch and runtime tests](https://github.com/stefapi/formivue-design/blob/main/examples/designer-playground/src/__tests__/schema-branches.spec.ts)
exercise a bound row and chart, a dynamic reference, item evaluation and
the field paths of validation errors.

| Keywords                                                                   | Graphical control                                                     | Validation and form behaviour after reimport                                                                                                                                               |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `type`                                                                     | Checkboxes for simple and union types, including `integer` and `null` | The validator checks values and the compiler checks each bound control's domain.                                                                                                           |
| `enum`, `const`                                                            | Typed values with a list for enums                                    | The validator preserves JSON types and the compiler supplies compatible choices.                                                                                                           |
| `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum`, `multipleOf` | Numeric inputs                                                        | The validator checks the bounds and decimal multiple. Supported numeric controls receive the shared limits and step.                                                                       |
| `minLength`, `maxLength`, `pattern`, `format`                              | Numeric limits, pattern sample, format name                           | The validator checks string lengths and patterns. Formivue asserts registered formats by default and can use the annotation profile. Compatible inputs receive known format types.         |
| `properties`, `patternProperties`, `dependentSchemas`                      | Named schema entries opened from the inspector and tree               | The validator checks the matching schemas. The compiler includes them when resolving a bound property.                                                                                     |
| `required`, `dependentRequired`                                            | Named lists and trigger-to-property lists                             | A missing value is reported at its property path. Unconditional required fields show the required marker.                                                                                  |
| `additionalProperties`, `propertyNames`, `unevaluatedProperties`           | Child schema with object or Boolean form                              | The validator checks extra or unevaluated properties and names. The compiler checks addressability and the naming rules of bound keys.                                                     |
| `minProperties`, `maxProperties`                                           | Nonnegative integer limits                                            | The validator checks property counts at the object path.                                                                                                                                   |
| `items`, `prefixItems`                                                     | Item schema and ordered tuple branches                                | The validator checks each position. The compiler checks possible item types against bound controls.                                                                                        |
| `contains`, `minContains`, `maxContains`, `unevaluatedItems`               | Child schemas and matching-item limits                                | The validator tracks the evaluated item positions and reports invalid extra items at their indices.                                                                                        |
| `minItems`, `maxItems`, `uniqueItems`                                      | Count limits and Boolean selector                                     | The validator checks length and uniqueness. The collection controls receive the supported count limits.                                                                                    |
| `allOf`, `anyOf`, `oneOf`, `not`                                           | Ordered branches and exclusion schema                                 | The validator applies composition. The compiler projects unconditional limits and can build named choices from `oneOf` branches with `const` and `title`.                                  |
| `if`, `then`, `else`                                                       | Separate condition and consequence schemas                            | The validator applies the matching branch and reports data paths. The compiler blocks branches that can make a bound path incompatible.                                                    |
| Boolean schemas                                                            | Schema form selector at every nested schema position                  | `true` accepts all values and `false` rejects all values. A Formivue document still needs an object data model with compatible paths.                                                      |
| `title`, `description`, `default`, `examples`                              | Text and typed-value editors                                          | Variants can override titles and descriptions. New rows can use defaults. Examples can be inserted into test data.                                                                         |
| `readOnly`, `writeOnly`, `deprecated`                                      | Boolean selectors                                                     | The compiled form locks, hides in read mode, or marks the affected controls.                                                                                                               |
| `contentEncoding`, `contentMediaType`, `contentSchema`                     | Media and encoding names, child schema                                | These annotations are preserved for consumers that configure content processing.                                                                                                           |
| `$schema`, `$id`, `$comment`, `$vocabulary`                                | Resource metadata, dialect shortcut and vocabulary URI/required pairs | Dialect and vocabulary declarations are restricted to resource roots. The metaschema checks their shapes.                                                                                  |
| `$defs`, `$anchor`, `$dynamicAnchor`, `$ref`, `$dynamicRef`                | Named definitions, identifiers and links to targets                   | The manager resolves references at validation time. The compiler and tree resolve local targets and report incompatible bindings. Applications can register external resources explicitly. |

To reproduce the default-dialect validation check from the repository root, build
`@formivue/json-schema` and run the following command with a local checkout
of the JSON Schema Test Suite. The runner targets the validation cases for
2020-12 with the default format-annotation vocabulary.

```sh
pnpm --filter @formivue/json-schema test:2020 /path/to/JSON-Schema-Test-Suite
```

[Draft 2020-12 core](https://json-schema.org/draft/2020-12/json-schema-core) ·
[Validation vocabulary](https://json-schema.org/draft/2020-12/json-schema-validation) ·
[JSON Schema Test Suite](https://github.com/json-schema-org/JSON-Schema-Test-Suite)

## Package links

[npm](https://www.npmjs.com/package/@formivue-design/data-schema-editor) · [Source](https://github.com/stefapi/formivue-design/tree/main/design/data-schema-editor) · [Issues](https://github.com/stefapi/formivue-design/issues) · [MIT license](https://github.com/stefapi/formivue-design/blob/main/LICENSE)
