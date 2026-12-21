## Charger l’éditeur au moment utile

`RichTextMaterials` fournit le composant à enregistrer sous `RichText`. `richTextRuntime` emballe cette table pour le registre d’extensions. Le composant charge l’éditeur Tiptap à la demande. Une prévisualisation correcte sur le canevas ne teste donc pas le chargement du module d’édition dans l’application publiée.

En utilisation directe, fournissez `value` et traitez `change` pour conserver la nouvelle chaîne. Reliez `focus` et `blur` aux événements du champ si la validation dépend de la sortie du contrôle. Testez aussi le retour à une valeur vide et la réinitialisation du formulaire.

## Comprendre le contenu restitué

Le traitement partagé conserve un ensemble limité de balises et d’attributs. Les liens doivent être analysables et utiliser HTTP, HTTPS ou `mailto`. Une chaîne sans texte utile peut produire un rendu HTML vide. Pour diagnostiquer une différence après collage, comparez le texte et le HTML normalisé sur un navigateur disposant du DOM.
