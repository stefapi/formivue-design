## Installer l’éditeur dans une application

`codeEditor` est un plugin Vue. Installez-le avant le montage de l’arbre de réglages. Il fournit `MonacoInput` et le chargeur aux descendants. Le panneau peut appeler `useCodeEditor` de `@formivue-design/vue-settings-form` pour détecter sa présence et présenter un champ texte simple si l’extension est absente.

## Diagnostiquer un panneau vide

`setNpmCDNRegistry` configure une base d’assets et un chemin vers le répertoire `vs`. Pour un hébergement local sous `/editor-assets/monaco/vs`, passez `/editor-assets` et `monaco/vs` séparément. `getNpmCDNRegistry` retourne uniquement la base. Vérifiez dans le navigateur le chemin complet demandé par le chargeur.

Le chargeur et son emplacement sont partagés, tandis que le fournisseur Vue dépend de l’application. Si deux designers sont montés sur la même page, choisissez un emplacement commun avant leur initialisation. La disponibilité du composant dans une application ne garantit pas son injection dans la seconde.
