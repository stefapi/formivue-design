import { materialLocales } from './shared'
const layout = {
  align: ['Alignment', 'Alignement', 'Alineación'],
  compact: ['Compact spacing', 'Espacement réduit', 'Espaciado reducido'],
} as const
export const ButtonGroup = materialLocales(
  ['Button group', 'Groupe de boutons', 'Grupo de botones'],
  {
    ...layout,
    label: ['Accessible name', 'Nom accessible', 'Nombre accesible'],
    direction: ['Direction', 'Orientation', 'Orientación'],
  },
)
export const ActionBar = materialLocales(
  ['Action bar', 'Barre d’actions', 'Barra de acciones'],
  {
    ...layout,
    label: ['Heading', 'Titre', 'Título'],
    sticky: ['Stick to bottom', 'Fixer en bas', 'Fijar abajo'],
  },
)
export const DropdownButton = materialLocales(
  ['Dropdown button', 'Bouton déroulant', 'Botón desplegable'],
  {
    label: ['Button label', 'Libellé du bouton', 'Texto del botón'],
    align: ['Menu alignment', 'Alignement du menu', 'Alineación del menú'],
    disabled: ['Disabled', 'Désactivé', 'Desactivado'],
  },
)
