## Préparer les liens de la galerie

`TemplateLibrary` attend `templates` et `href`. Le composant construit une carte par entrée et appelle la fonction de lien avec le modèle complet. Retournez une URL stable construite depuis son identifiant encodé. Le lien s’ouvre dans un nouvel onglet. La destination doit donc savoir recharger le projet sans accéder à l’état en mémoire de la galerie.

`title` et `description` personnalisent la boîte de dialogue. Les titres des cartes viennent des entrées. Pour localiser toute la galerie, fournissez aussi le rappel de traduction à `projectTemplates` et reconstruisez la liste quand la langue change.

## Ouvrir un modèle sans écraser un dossier

À l’ouverture de la route, recherchez le modèle par `id`, puis créez une session de travail distincte. Si l’identifiant est inconnu, proposez de revenir à la galerie. Distinguez l’initialisation d’un nouveau projet et la restauration d’un projet existant pour préserver les modifications à l’actualisation.
