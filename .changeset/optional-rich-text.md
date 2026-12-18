---
'@formivue-design/rich-text-runtime': minor
'@formivue-design/rich-text-designer': minor
'@formivue-design/shadcn-advanced-runtime': minor
'@formivue-design/shadcn-advanced-designer': minor
---

Move Tiptap into the optional rich-text-runtime package and expose the palette and contextual property section through rich-text-designer. Register RichTextMaterials after AdvancedMaterials to enable editing. Existing schemas retain their sanitized static rendering without the editor.
