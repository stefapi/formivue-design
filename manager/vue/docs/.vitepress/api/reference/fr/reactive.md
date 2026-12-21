## Choisir ce qui déclenche un calcul

`observable` rend les lectures d’un objet traçables. Un `autorun` s’exécute immédiatement puis suit les propriétés effectivement lues. Si le calcul lit le montant seulement lorsque la facture est active, la dépendance au montant disparaît lors d’une exécution où elle est inactive. Faites la lecture dans le rappel, même si vous pouvez déjà obtenir la valeur à sa création.

`reaction` sépare la sélection et le traitement. Le premier rappel retourne la donnée à comparer, le second reçoit la nouvelle et l’ancienne valeur. Par défaut, la première lecture établit la référence. Utilisez `fireImmediately` pour initialiser aussi la sortie et `equals` si le sélecteur recrée des objets de contenu identique.

`observe` décrit les mutations du sous-arbre, y compris les descendants par défaut. Passez `false` en troisième argument pour limiter l’écoute. Pour journaliser les changements d’une commande, observez l’objet. Pour recalculer sa taxe seulement quand le total change, préférez une réaction sur le total.

## Éviter les notifications intermédiaires

`batch` regroupe les écritures synchrones. Après un changement de pays, actualisez la devise et le taux dans le même lot pour éviter un calcul avec les anciennes unités. Si le taux provient d’une promesse, attendez la réponse avant d’ouvrir le lot. `untracked` permet de lire une information de diagnostic sans ajouter de dépendance au calcul courant.

`raw` donne accès à l’objet sous-jacent. Utilisez `toJS` pour obtenir les valeurs ordinaires à transmettre à un adaptateur. Conservez les fonctions de désabonnement des observateurs. Pour un suivi manuel avec `Tracker`, appelez `tracker.dispose` lorsque le consommateur disparaît.
