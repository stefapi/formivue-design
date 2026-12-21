## Choisir le niveau de copie

`shallowClone` crée un nouveau conteneur pour un tableau ou un objet simple. Les objets imbriqués restent partagés. Si vous copiez une commande ainsi puis modifiez `draft.lines[0].price`, vous pouvez aussi modifier le prix d’origine. Utilisez `clone` pour isoler les tableaux et objets simples imbriqués d’un brouillon annulable.

`isPlainObj` permet de reconnaître les objets de données avant de les parcourir. `isUndef` distingue une absence de valeur d’une quantité nulle. Avant une opération sur une liste, vérifiez `isArr` si l’entrée peut être un objet ou un tableau. Conservez les identifiants métier existants lors d’une copie destinée à la comparaison.

## Parcourir et déplacer

`map` conserve les clés d’un objet et produit un tableau pour une entrée tableau. `each` convient à un effet sur chaque élément. Pour calculer une somme avec `reduce`, fournissez un accumulateur initial afin de définir aussi le résultat sur une liste vide.

`move` modifie le tableau reçu et le renvoie. Des indices identiques ou hors limites le laissent inchangé. Pour une liste dont les champs sont déjà montés, utilisez `ArrayField.move` du moteur afin de déplacer également les adresses et états associés.
