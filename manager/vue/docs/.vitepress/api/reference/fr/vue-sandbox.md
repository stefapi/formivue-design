## Deux points d’entrée pour un aperçu

`Sandbox` crée une iframe depuis le contexte du designer. `cssAssets` et `jsAssets` désignent les fichiers que le cadre doit charger. `scope` transmet des données comme la langue de prévisualisation. Le composant parent monte le cadre. Le script chargé dans ce cadre monte son contenu.

`renderSandboxContent` se lance dans le script de prévisualisation. Son rappel reçoit le contexte accessible aussi via `useSandboxScope` et renvoie le nœud Vue à afficher. Un nouvel appel démonte l’application de prévisualisation précédente. Si le cadre reste vide, vérifiez la résolution des fichiers puis l’exécution du point d’entrée interne.

## Partage du contexte

`useSandbox` prépare une référence vers l’iframe pendant `setup`. Le cadre et son parent partagent la même origine et des références au moteur et à l’espace de travail. Réservez ce mécanisme aux ressources maîtrisées par l’application. Un script chargé dans le cadre peut agir sur le même document que le designer.
