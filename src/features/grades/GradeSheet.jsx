import { useMemo, useReducer, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addGrade, updateGrade } from "./gradesSlice";
import { calculerMoyenneModule } from "../../utils/calculs";
import { formaterNote } from "../../utils/format";
import Loader from "../../components/Loader";

const CHAMPS = ["cc1", "cc2", "efm"];

function construireEtatInitial(stagiaires, notes) {
  const etat = {};
  for (const s of stagiaires) {
    const note = notes.find((n) => n.traineeId === s.id);
    etat[s.id] = note
      ? { cc1: String(note.cc1), cc2: String(note.cc2), efm: String(note.efm) }
      : { cc1: "", cc2: "", efm: "" };
  }
  return etat;
}

function notesReducer(state, action) {
  switch (action.type) {
    case "modifier":
      return {
        ...state,
        [action.traineeId]: { ...state[action.traineeId], [action.champ]: action.valeur },
      };
    case "reinitialiser":
      return action.etat;
    default:
      return state;
  }
}

function normaliser(valeur) {
  return valeur.trim() === "" ? "" : String(Number(valeur));
}

function estModifiee(ligne, ligneInitiale) {
  return CHAMPS.some((c) => normaliser(ligne[c]) !== ligneInitiale[c]);
}

function validerLigne(ligne) {
  if (CHAMPS.some((c) => ligne[c].trim() === "")) {
    return "Les 3 notes sont obligatoires.";
  }

  const horsLimite = CHAMPS.some((c) => {
    const valeur = Number(ligne[c]);
    return isNaN(valeur) || valeur < 0 || valeur > 20;
  });

  if (horsLimite) {
    return "Chaque note doit être entre 0 et 20.";
  }

  return null;
}

function moyenneLigne(ligne) {
  if (validerLigne(ligne) !== null) {
    return null;
  }
  return calculerMoyenneModule({ cc1: Number(ligne.cc1), cc2: Number(ligne.cc2), efm: Number(ligne.efm) });
}

export default function GradeSheet() {
  const groups = useSelector((state) => state.groups);
  const trainees = useSelector((state) => state.trainees);
  const modules = useSelector((state) => state.modules);
  const grades = useSelector((state) => state.grades);

  const [groupeChoisi, setGroupeChoisi] = useState("");
  const [moduleChoisi, setModuleChoisi] = useState("");

  const groupeActif = groupeChoisi || (groups.list.length > 0 ? groups.list[0].id : "");
  const moduleActif = moduleChoisi || (modules.list.length > 0 ? modules.list[0].id : "");

  const stagiaires = useMemo(
    () => trainees.list.filter((t) => t.groupId === groupeActif).sort((a, b) => a.nom.localeCompare(b.nom)),
    [trainees.list, groupeActif]
  );

  const notes = useMemo(() => grades.list.filter((n) => n.moduleId === moduleActif), [grades.list, moduleActif]);

  const slices = [groups, trainees, modules, grades];
  const sliceEnErreur = slices.find((s) => s.status === "failed");
  const enChargement = slices.some((s) => s.status !== "succeeded");

  if (sliceEnErreur) {
    return <div className="alert alert-danger">{sliceEnErreur.error}</div>;
  }

  if (enChargement) {
    return <Loader />;
  }

  if (groups.list.length === 0 || modules.list.length === 0) {
    return <div className="alert alert-info">Il faut au moins un groupe et un module pour saisir des notes.</div>;
  }

  const leModule = modules.list.find((m) => m.id === moduleActif);

  return (
    <div>
      <h1 className="h3 mb-3">Saisie des notes</h1>

      <div className="row g-2 mb-2">
        <div className="col-md-3">
          <label htmlFor="groupe" className="form-label">
            Groupe
          </label>
          <select
            id="groupe"
            className="form-select"
            value={groupeActif}
            onChange={(e) => setGroupeChoisi(e.target.value)}
          >
            {groups.list.map((g) => (
              <option key={g.id} value={g.id}>
                {g.code}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-5">
          <label htmlFor="module" className="form-label">
            Module
          </label>
          <select
            id="module"
            className="form-select"
            value={moduleActif}
            onChange={(e) => setModuleChoisi(e.target.value)}
          >
            {modules.list.map((m) => (
              <option key={m.id} value={m.id}>
                {m.code} · {m.intitule}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-muted">
        {stagiaires.length} stagiaire(s) · coefficient {leModule.coefficient} · note entre 0 et 20
      </p>

      {stagiaires.length === 0 ? (
        <div className="alert alert-info">Aucun stagiaire dans ce groupe.</div>
      ) : (
        <FeuilleDeNotes
          key={`${groupeActif}-${moduleActif}`}
          stagiaires={stagiaires}
          notes={notes}
          moduleId={moduleActif}
        />
      )}
    </div>
  );
}

function FeuilleDeNotes({ stagiaires, notes, moduleId }) {
  const dispatch = useDispatch();
  const etatInitial = useMemo(() => construireEtatInitial(stagiaires, notes), [stagiaires, notes]);
  const [saisie, dispatchSaisie] = useReducer(notesReducer, etatInitial);
  const [erreurs, setErreurs] = useState({});
  const [erreurServeur, setErreurServeur] = useState(null);
  const [succes, setSucces] = useState(null);
  const [enregistrement, setEnregistrement] = useState(false);

  const lignesModifiees = stagiaires.filter((s) => estModifiee(saisie[s.id], etatInitial[s.id]));

  function handleChange(traineeId, champ, valeur) {
    dispatchSaisie({ type: "modifier", traineeId, champ, valeur });
    setSucces(null);
  }

  function annuler() {
    dispatchSaisie({ type: "reinitialiser", etat: etatInitial });
    setErreurs({});
    setErreurServeur(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const err = {};
    for (const s of lignesModifiees) {
      const message = validerLigne(saisie[s.id]);
      if (message) {
        err[s.id] = message;
      }
    }
    setErreurs(err);

    if (Object.keys(err).length > 0) {
      return;
    }

    setEnregistrement(true);
    setErreurServeur(null);

    try {
      await Promise.all(
        lignesModifiees.map((s) => {
          const ligne = saisie[s.id];
          const champs = { cc1: Number(ligne.cc1), cc2: Number(ligne.cc2), efm: Number(ligne.efm) };
          const note = notes.find((n) => n.traineeId === s.id);

          if (note) {
            return dispatch(updateGrade({ id: note.id, ...champs })).unwrap();
          }
          return dispatch(addGrade({ traineeId: s.id, moduleId, ...champs })).unwrap();
        })
      );
      setSucces(`${lignesModifiees.length} ligne(s) enregistrée(s).`);
    } catch (erreur) {
      setErreurServeur(erreur.message);
    }

    setEnregistrement(false);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {erreurServeur && <div className="alert alert-danger">{erreurServeur}</div>}
      {succes && <div className="alert alert-success">{succes}</div>}

      <div className="table-responsive">
        <table className="table align-middle bg-white">
          <thead className="table-dark">
            <tr>
              <th>Stagiaire</th>
              <th>CC1</th>
              <th>CC2</th>
              <th>EFM</th>
              <th>Moyenne du module</th>
            </tr>
          </thead>
          <tbody>
            {stagiaires.map((s) => {
              const ligne = saisie[s.id];
              const modifiee = estModifiee(ligne, etatInitial[s.id]);

              return (
                <tr key={s.id} className={modifiee ? "table-warning" : ""}>
                  <td>
                    {s.nom} {s.prenom}
                    {erreurs[s.id] && <div className="text-danger small">{erreurs[s.id]}</div>}
                  </td>
                  {CHAMPS.map((champ) => (
                    <td key={champ}>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        step="0.25"
                        className={`form-control ${erreurs[s.id] ? "is-invalid" : ""}`}
                        style={{ minWidth: 80, maxWidth: 110 }}
                        aria-label={`${champ.toUpperCase()} ${s.nom} ${s.prenom}`}
                        value={ligne[champ]}
                        onChange={(e) => handleChange(s.id, champ, e.target.value)}
                      />
                    </td>
                  ))}
                  <td className="fw-bold">{formaterNote(moyenneLigne(ligne))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="d-flex flex-wrap gap-2 align-items-center">
        <button type="submit" className="btn btn-primary" disabled={enregistrement || lignesModifiees.length === 0}>
          {enregistrement ? "Enregistrement…" : "Enregistrer les notes"}
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={annuler}
          disabled={enregistrement || lignesModifiees.length === 0}
        >
          Annuler les modifications
        </button>
        <span className="text-muted">{lignesModifiees.length} ligne(s) modifiée(s)</span>
      </div>
    </form>
  );
}