import {
  buttonPresets,
  type ButtonKind,
} from '@formivue-design/formivue-runtime/bindings'
type Labels = [string, string, string]
function locales(kind: ButtonKind, titles: Labels) {
  return Object.fromEntries(
    ['en-US', 'fr-FR', 'es-ES'].map((locale, i) => {
      const choice = (title: Labels, options: Labels[]) => ({
        title: title[i],
        dataSource: options.map((option) => option[i]),
      })
      return [
        locale,
        {
          title: titles[i],
          settings: {
            'x-component-props': {
              label: {
                title: ['Button label', 'Libellé du bouton', 'Texto del botón'][
                  i
                ],
                placeholder: buttonPresets[kind].labels[i],
              },
              variant: choice(
                ['Style', 'Style', 'Estilo'],
                [
                  ['Primary', 'Principal', 'Principal'],
                  ['Outline', 'Contour', 'Contorno'],
                  ['Subtle', 'Discret', 'Discreto'],
                  ['Link', 'Lien', 'Enlace'],
                  ['Danger', 'Danger', 'Peligro'],
                ],
              ),
              size: choice(
                ['Size', 'Taille', 'Tamaño'],
                [
                  ['Small', 'Petit', 'Pequeño'],
                  ['Medium', 'Moyen', 'Mediano'],
                  ['Large', 'Grand', 'Grande'],
                ],
              ),
              icon: choice(
                ['Icon', 'Icône', 'Icono'],
                [
                  ['None', 'Aucune', 'Ninguno'],
                  ['Validate', 'Vérifier', 'Comprobar'],
                  ['Send', 'Envoyer', 'Enviar'],
                  ['Reset', 'Réinitialiser', 'Restablecer'],
                  ['Check', 'Coche', 'Marca'],
                  ['Save', 'Enregistrer', 'Guardar'],
                  ['Add', 'Ajouter', 'Añadir'],
                  ['Next', 'Suivant', 'Siguiente'],
                  ['Download', 'Télécharger', 'Descargar'],
                  ['Delete', 'Supprimer', 'Eliminar'],
                ],
              ),
              iconPosition: choice(
                ['Icon position', 'Position de l’icône', 'Posición del icono'],
                [
                  ['Before label', 'Avant le texte', 'Antes del texto'],
                  ['After label', 'Après le texte', 'Después del texto'],
                ],
              ),
              block: ['Full width', 'Pleine largeur', 'Ancho completo'][i],
            },
          },
        },
      ]
    }),
  )
}
export const Button = locales('Button', ['Button', 'Bouton', 'Botón'])
export const Submit = locales('Submit', ['Submit', 'Envoyer', 'Enviar'])
export const Reset = locales('Reset', ['Reset', 'Réinitialiser', 'Restablecer'])
