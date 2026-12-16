# ISTA Notes — Gestion des stagiaires et des notes

Projet de synthèse React — OFPPT, ISTA Temara — 2026-2027
(Projet 2 du document « Projets de synthèse React JS »)

## Équipe

| Membre | Rôle |
|---|---|
| Nacerllah Moutawakil | Développement (API, Redux, routes, CRUD) |
| Abdelkrim Elmaamer | Documentation, maquettes, pages |
| Sami El Banayadi | … |

## Présentation

ISTA Notes est une application web qui permet de gérer les groupes, les stagiaires, les modules et les notes (CC1, CC2, EFM) d'un établissement, puis de calculer les moyennes, les mentions et le classement des stagiaires.

## Fonctionnalités

- **Groupes** : liste, détail, ajout, modification, suppression (interdite si le groupe contient des stagiaires)
- **Stagiaires** : liste avec filtre par groupe et recherche, fiche avec les notes, ajout, modification, suppression (les notes du stagiaire sont supprimées avec lui)
- **Modules** : liste, détail, ajout, modification, suppression (interdite si des notes sont saisies)
- **Notes** : saisie par groupe et par module
- **Calculs** : moyenne par module, moyenne générale pondérée par les coefficients, mention, rang
- **Tableau de bord** et page 404

## Technologies

| Outil | Rôle |
|---|---|
| React + Vite | Interface et projet |
| Redux Toolkit + react-redux | État global (4 slices, thunks) |
| Axios | Requêtes HTTP (instance unique dans `src/api/axios.js`) |
| React Router | Navigation entre les pages |
| json-server | API REST simulée à partir de `db.json` |
| Bootstrap 5 | Style et mise en page responsive |

## Prérequis

- Node.js **22.12 ou plus** (requis par json-server)
- Git

## Installation

```bash
git clone https://github.com/nacerllah/ista-notes.git
cd ista-notes
npm install
```

## Lancement

Ouvrir **deux terminaux** dans le dossier du projet :

```bash
npm run server   # API json-server → http://localhost:3001
```

```bash
npm run dev      # application → http://localhost:5173
```

## API (json-server)

| Ressource | URL |
|---|---|
| Groupes | http://localhost:3001/groups |
| Stagiaires | http://localhost:3001/trainees |
| Modules | http://localhost:3001/modules |
| Notes | http://localhost:3001/grades |

json-server modifie `db.json` à chaque ajout, modification ou suppression.
Pour revenir aux données d'origine : `git restore db.json`.

## Structure du projet

```
src/
├── api/axios.js        → instance Axios (baseURL + gestion des erreurs)
├── app/store.js        → configureStore
├── features/           → un dossier par entité : slice + composants
│   ├── groups/
│   ├── trainees/
│   ├── modules/
│   └── grades/
├── components/         → Sidebar, Loader…
├── hooks/              → hooks personnalisés
├── pages/              → Dashboard, NotFound
├── utils/              → formatage des dates et des notes, calculs
├── App.jsx             → routes
└── main.jsx            → Provider Redux + BrowserRouter
```

## Documentation

- [Analyse du projet](docs/analyse.md)
- [Maquettes](docs/maquettes/)

## Captures d'écran

À compléter à la fin du projet.
