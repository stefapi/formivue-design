import { h } from 'vue'
import { message } from '../../../shared/language'
import illustration from './canvas-welcome.svg'

export const CanvasWelcome = ({ onInsert }: { onInsert: () => void }) =>
  h('div', { class: 'canvas-welcome' }, [
    h('img', { src: illustration, width: 254, height: 164, alt: '' }),
    h(
      'h2',
      message([
        'Build your form',
        'Créez votre formulaire',
        'Cree su formulario',
      ]),
    ),
    h(
      'p',
      { class: 'canvas-desktop-tip' },
      message([
        'Drag a component here or double-click it in the palette.',
        'Glissez un composant ici ou double-cliquez dessus dans la palette.',
        'Arrastre un componente aquí o haga doble clic en él en la paleta.',
      ]),
    ),
    h(
      'p',
      { class: 'canvas-mobile-tip' },
      message([
        'Open Components, preview a control and choose Insert.',
        'Ouvrez Composants, affichez l’aperçu d’un champ puis choisissez Insérer.',
        'Abra Componentes, vea la vista previa de un campo y pulse Insertar.',
      ]),
    ),
    h('button', { type: 'button', class: 'canvas-add', onClick: onInsert }, [
      h('span', { 'aria-hidden': true }, '+'),
      message([
        'Add a component',
        'Ajouter un composant',
        'Añadir un componente',
      ]),
    ]),
    h('div', { class: 'canvas-shortcuts' }, [
      h('span', [
        h('kbd', '⇧'),
        message(['Multi-select', 'Sélection multiple', 'Selección múltiple']),
      ]),
      h('span', [
        h('kbd', 'Ctrl / ⌘ + C'),
        message(['Copy', 'Copier', 'Copiar']),
      ]),
      h('span', [
        h('kbd', 'Ctrl / ⌘ + V'),
        message(['Paste', 'Coller', 'Pegar']),
      ]),
    ]),
  ])

export const EmptyPreview = ({ onReturn }: { onReturn: () => void }) =>
  h('div', { class: 'canvas-welcome empty-preview' }, [
    h('img', { src: illustration, alt: '' }),
    h(
      'h2',
      message([
        'No fields to preview',
        'Aucun champ à prévisualiser',
        'No hay campos para previsualizar',
      ]),
    ),
    h(
      'p',
      message([
        'Add a component to the canvas to try your form here.',
        'Ajoutez un composant au canevas pour tester votre formulaire ici.',
        'Añada un componente al lienzo para probar el formulario aquí.',
      ]),
    ),
    h(
      'button',
      { type: 'button', class: 'canvas-add', onClick: onReturn },
      message(['Back to canvas', 'Retour au canevas', 'Volver al lienzo']),
    ),
  ])
