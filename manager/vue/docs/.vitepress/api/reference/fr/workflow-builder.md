## Choisir le mode de conception

`createWorkflowDocument` crée une définition séquentielle avec une première étape et des libellés adaptés à la langue demandée. Utilisez `WorkflowEditor` pour nommer les étapes et préciser les rôles. Pour un circuit comportant des destinations différentes après approbation et refus, passez à `WorkflowGraphEditor` et vérifiez les transitions depuis la soumission.

`validWorkflowDraft` vérifie la définition avec les champs et les ressources disponibles. Une étape automatique référence une règle ou un connecteur par son identifiant. Après duplication d’un projet, vérifiez que chaque référence correspond encore à une ressource disponible avant d’accepter le document modifié.

## Simuler les issues du circuit

`WorkflowSimulation` permet de parcourir les décisions. Testez la soumission puis chaque rôle autorisé, un retour et la branche d’échec d’une étape automatique. Enregistrez la définition émise par `update:modelValue`. En production, reprenez l’état de chaque demande depuis sa propre sauvegarde du moteur `@formivue/workflow`.
