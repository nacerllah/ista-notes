# Analyse — ISTA Notes

## 1. Contexte

Un ISTA souhaite gérer les inscriptions de ses stagiaires par groupe et saisir leurs notes par module (CC1, CC2, EFM), afin d'obtenir les moyennes, les mentions et le classement.

## 2. Entités (db.json)

| Ressource | Champs |
|---|---|
| groups | id, code, filiere, annee |
| trainees | id, cef, nom, prenom, dateNaissance, groupId |
| modules | id, code, intitule, coefficient, masseHoraire |
| grades | id, traineeId, moduleId, cc1, cc2, efm |

`masseHoraire` a été ajouté aux modules : il est demandé dans les fonctionnalités mais absent de la liste des champs de l'énoncé.

## 3. Relations

```
groups 1 ── n trainees 1 ── n grades n ── 1 modules
```

- `trainee.groupId` = `group.id` : un groupe contient plusieurs stagiaires
- `grade.traineeId` = `trainee.id` : un stagiaire a une note par module
- `grade.moduleId` = `module.id` : un module a une note par stagiaire

## 4. Écrans et maquettes

| Maquette | Écran | Route |
|---|---|---|
| [01-stagiaires](maquettes/01-stagiaires.png) | Liste des stagiaires (filtre + recherche) | `/trainees` |
| [02-fiche-stagiaire](maquettes/02-fiche-stagiaire.png) | Fiche du stagiaire avec ses notes et sa moyenne | `/trainees/:id` |
| [03-formulaire-stagiaire](maquettes/03-formulaire-stagiaire.png) | Ajout et modification d'un stagiaire | `/trainees/new`, `/trainees/:id/edit` |
| [04-saisie-notes](maquettes/04-saisie-notes.png) | Saisie des notes d'un groupe pour un module | `/grades` |
| [05-classement](maquettes/05-classement.png) | Classement d'un groupe | `/ranking` |

## 5. Routes

| Ressource | Liste | Ajout | Détail | Modification |
|---|---|---|---|---|
| Groupes | `/groups` | `/groups/new` | `/groups/:id` | `/groups/:id/edit` |
| Stagiaires | `/trainees` | `/trainees/new` | `/trainees/:id` | `/trainees/:id/edit` |
| Modules | `/modules` | `/modules/new` | `/modules/:id` | `/modules/:id/edit` |

Autres : `/` tableau de bord · `/grades` saisie des notes · `/ranking` classement · `*` page 404.

## 6. Schéma du store Redux

```js
{
  groups:   { list: [], status: "idle", error: null },
  trainees: { list: [], status: "idle", error: null },
  modules:  { list: [], status: "idle", error: null },
  grades:   { list: [], status: "idle", error: null },
}
```

`status` : `"idle"` → `"loading"` → `"succeeded"` ou `"failed"`.
Les 4 listes sont chargées une seule fois au démarrage (dans `App.jsx`).

## 7. Règles métier

### Validation des formulaires

| Formulaire | Règles |
|---|---|
| Groupe | code obligatoire, au moins 4 caractères, unique |
| Stagiaire | CEF obligatoire et unique, nom et prénom ≥ 2 caractères, date de naissance obligatoire et pas dans le futur, groupe obligatoire |
| Module | code obligatoire et unique, intitulé ≥ 3 caractères, coefficient entre 1 et 10, masse horaire entre 1 et 500 h |
| Notes | chaque note entre 0 et 20 |

### Suppression

| Élément | Règle |
|---|---|
| Groupe | Interdite si le groupe contient des stagiaires |
| Module | Interdite si des notes sont saisies |
| Stagiaire | Ses notes sont supprimées avec lui (cascade) |

### Calculs

| Calcul | Règle |
|---|---|
| Moyenne d'un module | À partir de CC1, CC2 et EFM — **formule à confirmer avec le formateur** |
| Moyenne générale | Σ (moyenne du module × coefficient) ÷ Σ (coefficients des modules notés) |
| Mention | ≥ 16 Très bien · ≥ 14 Bien · ≥ 12 Assez bien · ≥ 10 Passable · sinon Ajourné |
| Rang | Classement du groupe par moyenne générale décroissante |

## 8. Choix techniques

- Les `id` et les clés étrangères sont des **chaînes** (`"1"`) : json-server crée des id en chaîne, et `useParams()` ainsi que les `<select>` renvoient aussi des chaînes.
- Les listes sont filtrées **côté React** (useMemo, sélecteurs) et non côté serveur.
- Suppression d'un stagiaire : `DELETE /trainees/:id?_dependent=grades` (json-server supprime ses notes) et `gradesSlice` retire ces notes du store.
- Les erreurs réseau sont transformées en messages français par un intercepteur Axios.
