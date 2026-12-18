import { createRichText } from '@formivue-design/shadcn-advanced-runtime/rich-text'

// Keep the editor graph out of canvas, consultation and read-only views.
export const RichText = createRichText(
  async () => (await import('./RichTextEditor')).default,
)
export const RichTextMaterials = { RichText }
export const richTextRuntime = {
  id: 'rich-text-runtime',
  materials: RichTextMaterials,
}
