## Suivre les lectures dans le rendu

`observer` enveloppe un composant Vue. Lorsque son rendu lit `form.values.city`, une modification observable de la ville demande un nouveau rendu. Une chaîne copiée dans une constante au début de `setup` reste une photographie. Déplacez la lecture dans la fonction de rendu pour qu’elle soit enregistrée à chaque passage.

`useObserver` s’appelle dans `setup` du composant actif. Il installe un suivi des lectures et le libère avant le démontage. Utilisez cette forme si vous contrôlez le composant, ou l’enveloppe si vous assemblez des composants existants. Un seul dispositif de suivi suffit pour un même rendu.

## Maîtriser le moment du rafraîchissement

L’option `scheduler` reçoit la fonction de mise à jour. Si vous la reportez dans une microtâche, exécutez-la effectivement avant de vérifier le DOM. Dans un test, attendez aussi le prochain cycle Vue. Une valeur correcte dans le modèle et ancienne à l’écran indique souvent une lecture hors rendu ou une mise à jour encore en attente.
