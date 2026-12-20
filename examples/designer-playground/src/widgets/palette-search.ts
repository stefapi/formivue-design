import { GlobalRegistry, type IResource } from '@formivue-design/core'

// Component names are stable across languages and designer sessions.
export function resourceKey(resource: IResource): string {
  const field = resource.node.children[0]
  return field.props['x-component'] || field.props.type || field.componentName
}

export function resourceLabel(resource: IResource): string {
  const title = resource.title || resource.node.children[0]?.getMessage('title')
  if (typeof title === 'string')
    return GlobalRegistry.getDesignerMessage(title) || title
  const language = GlobalRegistry.getDesignerLanguage().toLowerCase()
  return (
    (Object.entries(title ?? {}).find(
      ([key]) => key.toLowerCase() === language,
    )?.[1] as string) || resourceKey(resource)
  )
}

const synonyms: Record<string, string> = {
  Input: 'text texte saisie ligne nom email correo texto',
  'Input.TextArea':
    'multiligne paragraphe commentaire description multiline paragraph parrafo',
  Password: 'mot de passe secret contraseña clave',
  NumberPicker:
    'nombre chiffre montant devise prix monnaie numeric currency amount numero importe',
  Rate: 'etoiles note notation stars rating valoracion estrellas',
  Slider: 'curseur glissiere deslizante',
  Select: 'liste deroulante choix dropdown menu desplegable opciones',
  TreeSelect:
    'arbre hierarchie niveaux branches choix multiple arbol hierarchy',
  Cascader: 'cascade niveaux hierarchie dependent dependiente',
  Transfer: 'transfert listes deplacer mover traslado',
  'Checkbox.Group': 'cocher cases choix multiple checkboxes casillas',
  'Radio.Group': 'boutons choix unique single choice opcion unica',
  DatePicker:
    'jour calendrier calendar fecha dia semaine mois trimestre annee week month quarter year',
  TimePicker: 'heure hora horaire clock',
  Upload:
    'fichier piece jointe image photo galerie file attachment archivo adjunto',
  Switch: 'interrupteur bascule booleen oui non boolean toggle interruptor',
  object: 'objet groupe conteneur group container objeto',
  FormGrid: 'grille colonnes columns cuadricula',
  FormTab: 'onglets tabs pestanas',
  FormCollapse: 'accordeon accordion repliable',
  FormLayout: 'disposition mise en page layout diseno',
  Card: 'carte panneau panel tarjeta',
  Space: 'espacement separateur gap espacio',
  ArrayTable:
    'tableau lignes liste repetable saisie grille sous totaux rows editable grid tabla',
  ArrayCards: 'cartes liste repetable lignes repeating list tarjetas',
  Button:
    'bouton action cliquer vérifier valider validate check botón comprobar',
  Submit: 'bouton soumettre envoi envoyer enregistrer save send enviar guardar',
  Reset:
    'bouton réinitialiser effacer annuler restaurer clear undo borrar restablecer',
  Text: 'texte paragraphe titre label paragraph titulo',
  Combobox: 'choix liste deroulante recherche dropdown select buscar',
  AutoComplete:
    'suggestions saisie assistee autocompletion predictive sugerencias',
  Mentions: 'mention utilisateur arobase @ hashtag',
  Address:
    'adresse localisation rue ville code postal pays coordonnées gps latitude longitude geolocation location direccion ubicacion',
  MediaUpload:
    'images fichiers photos galerie recadrage apercu envoi upload crop gallery files archivos galeria recortar',
  RichText:
    'texte riche editeur mise en forme tiptap wysiwyg html rich text editor texto enriquecido',
  Matrix:
    'matrice questionnaire sondage satisfaction likert survey matriz encuesta',
  MatrixTable: 'matrice tableau grille saisie tableur csv spreadsheet tabla',
  TreeTransfer: 'transfert arbre hierarchie arbol',
  TableTransfer: 'transfert tableau grille tabla',
  ToggleGroup:
    'choix boutons segmentes cartes illustrees segmented cards tarjetas',
  InputOTP: 'verification code unique securite pin',
  TagsInput: 'etiquettes mots cles keywords etiquetas',
  RangeSlider: 'curseur plage seuils intervalle interval rango',
  MultiDatePicker: 'dates multiples calendrier jours calendar fechas',
  ColorPicker: 'couleur palette teinte hex rgb',
  Descriptions: 'resume recapitulatif synthese summary resumen',
  Timeline: 'historique chronologie etapes history historial',
  Result: 'resultat confirmation succes erreur success error',
  Statistic: 'statistique montant compteur indicateur kpi counter',
  Progress: 'progression barre cercle jauge objectif gauge avance',
  QRCode: 'qr code scanner flashcode codigo',
  Badge: 'pastille statut status etiquette',
  Avatar: 'photo profil portrait profile',
  HoverCard: 'survol infobulle apercu tooltip preview',
  DataTable: 'tableau donnees tri filtre colonnes grille grid filter tabla',
  Calendar: 'calendrier agenda evenements disponibilites events calendario',
  Tour: 'visite guidee aide tutoriel guide tutorial ayuda',
  Carousel: 'carrousel diaporama slides galerie carrusel',
  Resizable: 'redimensionnable panneaux split panel',
  ButtonGroup: 'groupe boutons group buttons grupo botones',
  DropdownButton: 'menu deroulant dropdown desplegable actions',
  ActionBar: 'barre actions toolbar comandos barra',
  ScrollArea: 'defilement zone desplazamiento',
  Sheet: 'panneau lateral volet sidebar',
  Drawer: 'tiroir panneau glissant cajon',
  Questionnaire: 'sondage enquete survey quiz encuesta',
  Stepper: 'etapes assistant parcours progression wizard steps pasos',
  BarChart: 'barres histogramme barras',
  LineChart: 'courbe ligne tendance linea',
  PieChart: 'camembert secteurs circulaire pastel',
  DonutChart: 'anneau couronne',
  ScatterChart: 'nuage points dispersion',
  HeatmapChart: 'chaleur matrice matriz',
  SankeyChart: 'flux flow',
  NetworkGraph: 'reseau liens red',
  StackedBarChart: 'barres empilees histogramme barras apiladas',
  AreaChart: 'aire surface courbe superficie',
  BoxplotChart: 'boite moustaches distribution caja bigotes',
  TimelineChart: 'chronologie frise temps cronologia',
  NestedDonutChart: 'anneaux imbriques hierarchie anillos',
  TreemapChart: 'arbre rectangles hierarchie arbol',
  RadialBarChart: 'barres radiales barras',
  CircularBarChart: 'barres circulaires barras',
  ChordChart: 'cordes relations flujos',
  PointMap: 'points marqueurs localisation markers ubicacion',
  ChoroplethMap: 'regions territoires zones choroplethe',
  FlowMap: 'flux trajet routes flujos',
}
export const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}@]+/gu, ' ')
    .trim()
export function matchesResource(
  resource: IResource,
  category: string,
  query: string,
) {
  const key = resourceKey(resource)
  const [base, variant] = key.split('.')
  const terms = [
    key,
    key.replace(/([a-z])([A-Z])/g, '$1 $2'),
    resourceLabel(resource),
    category,
    resource.node.children[0]?.props.title,
    synonyms[base],
    synonyms[key],
    variant === 'RangePicker'
      ? 'plage intervalle periode range rango'
      : variant === 'Dragger'
        ? 'glisser deposer drag drop soltar'
        : '',
    key.endsWith('Chart') ? 'graphique diagramme grafico' : '',
    key.endsWith('Map') ? 'carte geographie mapa' : '',
  ]
  const index = normalize(terms.join(' '))
  return normalize(query)
    .split(' ')
    .every((word) => index.includes(word))
}
