# ISTA Notes : gestion des stagiaires et des notes

Projet de synthèse React · OFPPT, ISTA Temara · 2026-2027
(Projet 2 du document « Projets de synthèse React JS »)

## Équipe

| Membre | Rôle |
|---|---|
| Nacerllah Moutawakil | Initialisation, db.json, Axios, store Redux, routage, CRUD groupes / stagiaires / modules, README final et rapport |
| Abdelkrim Elmaamer | Analyse et maquettes, page 404, calculs des moyennes, saisie des notes, classement, tableau de bord, bonus |
| Sami El Banayadi | À compléter |

## Présentation

ISTA Notes est une application web qui permet à un formateur de gérer ses groupes, ses stagiaires et ses modules, de saisir les notes (CC1, CC2, EFM), puis d'obtenir automatiquement les moyennes, les mentions et le classement de chaque groupe.

## Captures d'écran

| Tableau de bord | Liste des stagiaires (filtre par groupe) |
|---|---|
| ![Tableau de bord](docs/captures/01-tableau-de-bord.png) | ![Stagiaires](docs/captures/03-stagiaires.png) |
| **Fiche d'un stagiaire** | **Formulaire avec validation** |
| ![Fiche stagiaire](docs/captures/04-fiche-stagiaire.png) | ![Formulaire](docs/captures/05-formulaire-validation.png) |
| **Saisie des notes** | **Classement et graphique** |
| ![Saisie des notes](docs/captures/06-saisie-des-notes.png) | ![Classement](docs/captures/07-classement-graphique.png) |
| **Relevé imprimable** | **Version téléphone** |
| ![Relevé](docs/captures/08-releve-imprimable.png) | ![Mobile](docs/captures/09-mobile.png) |

Autres captures : [groupes](docs/captures/02-groupes.png) · [page 404](docs/captures/10-page-404.png)

## Fonctionnalités

- **Groupes** : liste avec le nombre de stagiaires, détail, ajout, modification, suppression (interdite si le groupe contient des stagiaires)
- **Stagiaires** : liste triée par nom avec filtre par groupe et recherche (nom, prénom, CEF), fiche avec les notes, ajout, modification, suppression (ses notes sont supprimées avec lui)
- **Modules** : liste, détail avec les notes du module, ajout, modification, suppression (interdite si des notes sont saisies)
- **Saisie des notes** : tableau éditable par groupe et par module, moyenne recalculée pendant la saisie, enregistrement des seules lignes modifiées (PATCH si la note existe, POST sinon)
- **Calculs** : moyenne par module, moyenne générale pondérée par les coefficients, mention, rang (ex aequo gérés)
- **Classement** par groupe, trié par moyenne ou par nom
- **Tableau de bord** : compteurs, moyenne générale, taux de réussite, résumé par groupe (moyenne, admis, major)
- **Bonus** : relevé de notes imprimable, graphique des moyennes du groupe (Recharts)
- Messages de chargement et d'erreur (serveur arrêté), page 404, interface responsive

## Règles de gestion

| Domaine | Règle |
|---|---|
| Groupe | code obligatoire, au moins 4 caractères, unique |
| Stagiaire | CEF obligatoire et unique ; nom et prénom ≥ 2 caractères ; date de naissance obligatoire et pas dans le futur ; groupe obligatoire |
| Module | code obligatoire et unique ; intitulé ≥ 3 caractères ; coefficient de 1 à 10 ; masse horaire de 1 à 500 h |
| Notes | les 3 notes sont obligatoires ; chaque note entre 0 et 20 |
| Moyenne d'un module | (CC1 + CC2 + EFM) / 3 : **formule provisoire**, à confirmer avec le formateur (une seule fonction à modifier : `calculerMoyenneModule` dans `src/utils/calculs.js`) |
| Moyenne générale | Σ (moyenne du module × coefficient) ÷ Σ (coefficients des modules notés) |
| Mention | ≥ 16 Très bien · ≥ 14 Bien · ≥ 12 Assez bien · ≥ 10 Passable · sinon Ajourné |
| Rang | par groupe, moyenne décroissante ; même moyenne (à 2 décimales) = même rang ; un stagiaire sans note n'est pas classé |

Détails : [docs/analyse.md](docs/analyse.md)

## Technologies

| Outil | Rôle |
|---|---|
| React 19 + Vite | Interface et projet |
| Redux Toolkit + react-redux | État global : 4 slices, thunks, sélecteurs mémorisés |
| Axios | Requêtes HTTP (instance unique dans `src/api/axios.js`) |
| React Router | Navigation, routes avec paramètres, page 404 |
| json-server | API REST simulée à partir de `db.json` |
| Bootstrap 5 | Style et mise en page responsive |
| Recharts | Graphique des moyennes (bonus) |
| Oxlint | Vérification du code (`npm run lint`) |

## Prérequis

- Node.js **22.12 ou plus** (requis par json-server)
- Git

## Installation

```bash
git clone https://github.com/nacerllah/ista-notes.git
cd ista-notes
npm install
```

Après chaque `git pull` qui modifie `package.json`, relancer `npm install`.

## Lancement

Ouvrir **deux terminaux** dans le dossier du projet :

```bash
npm run server   # API json-server → http://localhost:3001
```

```bash
npm run dev      # application → http://localhost:5173
```

| Script | Rôle |
|---|---|
| `npm run dev` | lance l'application en développement |
| `npm run server` | lance l'API json-server sur le port 3001 |
| `npm run build` | construit la version de production dans `dist/` |
| `npm run lint` | vérifie le code avec Oxlint |

## Routes

| Ressource | Liste | Ajout | Détail | Modification |
|---|---|---|---|---|
| Groupes | `/groups` | `/groups/new` | `/groups/:id` | `/groups/:id/edit` |
| Stagiaires | `/trainees` | `/trainees/new` | `/trainees/:id` | `/trainees/:id/edit` |
| Modules | `/modules` | `/modules/new` | `/modules/:id` | `/modules/:id/edit` |

Autres : `/` tableau de bord · `/grades` saisie des notes · `/ranking` classement · `*` page 404.

## Architecture

### Arborescence des composants

```
main.jsx → Provider (store) → BrowserRouter → App
App
├── Sidebar                      menu (NavLink)
└── Routes
    ├── /                        Dashboard → AverageBadge
    ├── /groups                  GroupList
    ├── /groups/:id              GroupDetail
    ├── /groups/new, /:id/edit   GroupForm → GroupFormulaire
    ├── /trainees                TraineeTable
    ├── /trainees/:id            TraineeDetail → AverageBadge (useAverage)
    ├── /trainees/new, /:id/edit TraineeForm → TraineeFormulaire
    ├── /modules                 ModuleList
    ├── /modules/:id             ModuleDetail
    ├── /modules/new, /:id/edit  ModuleForm → ModuleFormulaire
    ├── /grades                  GradeSheet → FeuilleDeNotes (useReducer)
    ├── /ranking                 RankingTable → AverageBadge, GroupChart (Recharts)
    └── *                        NotFound
Loader : affiché par les pages pendant le chargement
```

### Schéma du store Redux

```mermaid
flowchart TB
  UI["<b>Composants React</b><br/>pages et formulaires"]
  TH["<b>Thunks</b> · createAsyncThunk<br/>fetch · add · update · delete"]
  AX["<b>Instance Axios</b> · api<br/>baseURL localhost:3001<br/>intercepteur d'erreurs"]
  DB[("<b>json-server</b><br/>db.json")]
  subgraph STORE["Store Redux · configureStore · chaque slice = { list, status, error }"]
    direction LR
    G["groups"]
    T["trainees"]
    M["modules"]
    N["grades"]
  end
  SEL["<b>Sélecteurs mémorisés</b> · createSelector<br/>selectMoyennesParStagiaire<br/>selectStatsParGroupe"]

  UI -->|"① dispatch(thunk)"| TH
  TH -->|"② requête HTTP"| AX
  AX <-->|"GET · POST · PUT · PATCH · DELETE"| DB
  TH -->|"③ pending · fulfilled · rejected"| STORE
  T -.->|"deleteTrainee.fulfilled"| N
  STORE --> SEL
  STORE -->|"④ useSelector"| UI
  SEL -->|"④ useSelector"| UI
```

Version image : [docs/schema-store.png](docs/schema-store.png)

- Chaque slice a la forme `{ list: [], status: "idle", error: null }` ; `status` passe de `"idle"` à `"loading"`, puis `"succeeded"` ou `"failed"`.
- Les 4 listes sont chargées une seule fois au démarrage (`useEffect` dans `App.jsx`), puis filtrées côté React.
- `selectMoyennesParStagiaire` calcule la moyenne, la mention et le nombre de notes de chaque stagiaire ; `selectStatsParGroupe` s'appuie sur lui pour le tableau de bord.

### Dossiers

```
src/
├── api/axios.js        instance Axios (baseURL, timeout, intercepteur d'erreurs)
├── app/store.js        configureStore (groups, trainees, modules, grades)
├── features/
│   ├── groups/         groupsSlice, GroupList, GroupDetail, GroupForm
│   ├── trainees/       traineesSlice, TraineeTable, TraineeDetail, TraineeForm
│   ├── modules/        modulesSlice, ModuleList, ModuleDetail, ModuleForm
│   └── grades/         gradesSlice (+ sélecteurs), GradeSheet, RankingTable, GroupChart
├── components/         Sidebar, Loader, AverageBadge
├── hooks/useAverage.js hook personnalisé
├── pages/              Dashboard, NotFound
├── utils/              calculs.js (moyennes, mention, rang), format.js (dates, notes)
├── App.jsx             chargement des données + routes
└── main.jsx            Provider Redux + BrowserRouter
```

## Hooks utilisés

| Hook | Où |
|---|---|
| `useState` | formulaires, filtres, choix du groupe et du module, messages |
| `useEffect` | chargement des 4 listes (`App.jsx`), focus du premier champ |
| `useMemo` | filtre et tri des stagiaires, classement, saisie des notes, `useAverage` |
| `useReducer` | saisie des notes multi-champs (`GradeSheet`) |
| `useRef` | focus sur le premier champ des formulaires |
| `useParams`, `useNavigate` | fiches, formulaires, page 404 |
| `useSelector`, `useDispatch` | lecture du store et envoi des thunks |
| `useAverage` (personnalisé) | moyenne et mention d'un stagiaire (fiche) |

## API (json-server)

| Ressource | URL | Verbes utilisés |
|---|---|---|
| Groupes | http://localhost:3001/groups | GET, POST, PUT, DELETE |
| Stagiaires | http://localhost:3001/trainees | GET, POST, PUT, DELETE (`?_dependent=grades`) |
| Modules | http://localhost:3001/modules | GET, POST, PUT, DELETE |
| Notes | http://localhost:3001/grades | GET, POST, PATCH |

## Données de test

`db.json` contient 10 groupes, 20 stagiaires, 10 modules et 100 notes (modules M101 à M105).
json-server modifie `db.json` à chaque ajout, modification ou suppression.
Pour revenir aux données d'origine : `git restore db.json`.

## Remarques

- `npm run build` affiche un avertissement de taille (> 500 kB) dû à Recharts : il n'empêche pas le fonctionnement.
- Pour imprimer le relevé sans la date et l'adresse de la page, décocher « En-têtes et pieds de page » dans les options d'impression du navigateur.

## Documentation

- [Analyse du projet](docs/analyse.md)
- [Maquettes](docs/maquettes/)
- [Schéma du store](docs/schema-store.png)
- [Captures d'écran](docs/captures/)
