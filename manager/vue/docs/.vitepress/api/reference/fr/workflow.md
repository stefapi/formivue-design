## Séparer définition et exécution

`validateWorkflowDocument` vérifie la définition. Une séquence 1.0 suit les étapes dans l’ordre. Un graphe 2.0 choisit une transition par événement et condition. `toWorkflowGraph` donne une représentation commune pour l’affichage. `createWorkflow` crée l’état d’une demande. Instanciez un circuit par dossier, même lorsque la définition est partagée.

`workflow.submit` reçoit l’identifiant du demandeur et les valeurs de la demande. Pour `workflow.decide`, transmettez l’identifiant de l’étape active, la décision et l’acteur avec ses rôles. Une étape qui n’est plus active ou un rôle manquant provoque une exception. Après un refus, relisez l’état avant de proposer une nouvelle action.

## Suspendre et reprendre

`workflow.runAutomatic` délègue une étape de règle ou de connecteur à l’exécuteur de l’hôte. Utilisez sa référence pour choisir l’opération et propagez le signal d’annulation. Le résultat contient l’état et les valeurs. Enregistrez les deux si l’étape a enrichi les données du dossier.

`workflow.snapshot` produit la sauvegarde du circuit. `restoreWorkflow` accepte une définition attendue en second argument et rejette une sauvegarde incompatible. Si une nouvelle version du circuit est déployée, conservez la définition ayant servi à la demande en cours ou prévoyez une migration explicite.
