# Déploiement

Site : https://korrighed.github.io/BOUTIN_Alexis_TP_DevFront1/

## Commandes

| Commande | Action |
|---|---|
| `npm run dev` | Serveur de développement local |
| `npm run build` | Build production → `BOUTIN_Alexis_TP_DevFront1/` |
| `npm run deploy` | Build + déploiement sur GitHub Pages |

## Fonctionnement

`npm run deploy` enchaîne automatiquement :
1. `vite build` — génère le dossier de production
2. `gh-pages` — pousse le dossier sur la branche `gh-pages`

Chaque déploiement ajoute un commit sur `gh-pages` sans supprimer l'historique.

## Environnements

| Fichier | Variable | Valeur |
|---|---|---|
| `.env` | `VITE_BASE` | `/` (dev) |
| `.env.production` | `VITE_BASE` | `/BOUTIN_Alexis_TP_DevFront1/` (prod) |