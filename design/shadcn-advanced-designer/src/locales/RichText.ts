import {
  richTextTools,
  richTextMessages,
} from '@formivue-design/shadcn-advanced-runtime/rich-text'
import { materialLocales } from './shared'
const tools = (title: string, language: keyof typeof richTextMessages) => ({
  title,
  dataSource: richTextTools.map((key) => richTextMessages[language][key]),
})

export const RichText = materialLocales(
  ['Rich text', 'Texte riche', 'Texto enriquecido'],
  {
    placeholder: ['Placeholder', 'Texte indicatif', 'Texto de ayuda'],
    toolbar: [
      'Formatting toolbar',
      'Barre de mise en forme',
      'Barra de formato',
    ],
    toolbarItems: [
      tools('Toolbar buttons', 'en'),
      tools('Boutons de la barre', 'fr'),
      tools('Botones de la barra', 'es'),
    ],
    minHeight: [
      'Minimum height (px)',
      'Hauteur minimale (px)',
      'Altura mínima (px)',
    ],
    maxLength: [
      'Character limit',
      'Limite de caractères',
      'Límite de caracteres',
    ],
    showCount: [
      'Character count',
      'Compteur de caractères',
      'Contador de caracteres',
    ],
    locale: ['Language', 'Langue', 'Idioma'],
  },
)
