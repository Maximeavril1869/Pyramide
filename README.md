# Pyramide

Quatorze cartes cachées, quatre lignes à remettre dans l'ordre.

Application web (PWA) pour iPhone et iPad : pyramide personnelle à ranger par ordre et par couleur. Mécanique inspirée de Ipso (Gigamic) ; nom, textes et visuels originaux, projet sans lien avec l'éditeur.

## Modes

- **Contre l'ordinateur**, trois niveaux.
- **En ligne** : deux humains, chacun sur son appareil, avec un code à 4 lettres et le même compte que les autres jeux.
- **Plateau** : un iPad affiche la partie sans y jouer.

## Écarts avec le jeu d'origine

- La répartition des couleurs et des étoiles n'est pas publiée : couleur selon la valeur modulo 5, ★ sur les multiples de 5, ★★ sur les multiples de 15.
- Tournoi : 4 manches, le sens du tour s'inverse à chaque manche.

## Installer

Ouvrir l'adresse GitHub Pages dans Safari, puis Partager → « Sur l'écran d'accueil ». Fonctionne ensuite hors ligne.

## Tests

```
node --test tests/moteur.test.js
python3 tests/e2e/solo.py
python3 tests/e2e/en_ligne.py
```

Voir `ARCHITECTURE.md` et `CARNET_DE_BORD.md`.

## Licence

Tous droits réservés © Maximeavril1869. Code publié pour consultation uniquement. Voir `LICENSE`.
