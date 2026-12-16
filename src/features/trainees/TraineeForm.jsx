import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { addTrainee, updateTrainee } from "./traineesSlice";
import Loader from "../../components/Loader";

const stagiaireVide = { cef: "", nom: "", prenom: "", dateNaissance: "", groupId: "" };

export default function TraineeForm() {
  const { id } = useParams();
  const trainees = useSelector((state) => state.trainees);
  const groups = useSelector((state) => state.groups);

  const slices = [trainees, groups];
  const sliceEnErreur = slices.find((s) => s.status === "failed");
  const enChargement = slices.some((s) => s.status !== "succeeded");

  if (sliceEnErreur) {
    return <div className="alert alert-danger">{sliceEnErreur.error}</div>;
  }

  if (enChargement) {
    return <Loader />;
  }

  const stagiaire = trainees.list.find((t) => t.id === id);

  if (id && !stagiaire) {
    return (
      <div className="alert alert-warning">
        Stagiaire introuvable. <Link to="/trainees">Retour à la liste</Link>
      </div>
    );
  }

  return <TraineeFormulaire key={id || "nouveau"} stagiaire={stagiaire} />;
}

function TraineeFormulaire({ stagiaire }) {
  const modeEdition = stagiaire !== undefined;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const trainees = useSelector((state) => state.trainees.list);
  const groups = useSelector((state) => state.groups.list);
  const champCef = useRef(null);

  const valeursInitiales = modeEdition
    ? {
        cef: stagiaire.cef,
        nom: stagiaire.nom,
        prenom: stagiaire.prenom,
        dateNaissance: stagiaire.dateNaissance,
        groupId: stagiaire.groupId,
      }
    : stagiaireVide;

  const [form, setForm] = useState(valeursInitiales);
  const [erreurs, setErreurs] = useState({});
  const [erreurServeur, setErreurServeur] = useState(null);
  const [enregistrement, setEnregistrement] = useState(false);

  useEffect(() => {
    champCef.current.focus();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function valider() {
    const err = {};
    const cef = form.cef.trim();
    const aujourdhui = new Date().toISOString().slice(0, 10);
    const doublon = trainees.some((t) => t.cef === cef && (!modeEdition || t.id !== stagiaire.id));

    if (cef === "") {
      err.cef = "Le CEF est obligatoire.";
    } else if (doublon) {
      err.cef = `Le CEF ${cef} existe déjà.`;
    }

    if (form.nom.trim().length < 2) {
      err.nom = "Le nom doit contenir au moins 2 caractères.";
    }

    if (form.prenom.trim().length < 2) {
      err.prenom = "Le prénom doit contenir au moins 2 caractères.";
    }

    if (form.dateNaissance === "") {
      err.dateNaissance = "La date de naissance est obligatoire.";
    } else if (form.dateNaissance > aujourdhui) {
      err.dateNaissance = "La date de naissance ne peut pas être dans le futur.";
    }

    if (form.groupId === "") {
      err.groupId = "Choisis un groupe.";
    }

    return err;
  }

  function reinitialiser() {
    setForm(valeursInitiales);
    setErreurs({});
    setErreurServeur(null);
    champCef.current.focus();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = valider();
    setErreurs(err);

    if (Object.keys(err).length > 0) {
      return;
    }

    const donnees = {
      cef: form.cef.trim(),
      nom: form.nom.trim(),
      prenom: form.prenom.trim(),
      dateNaissance: form.dateNaissance,
      groupId: form.groupId,
    };

    setEnregistrement(true);
    setErreurServeur(null);

    try {
      if (modeEdition) {
        await dispatch(updateTrainee({ id: stagiaire.id, ...donnees })).unwrap();
        navigate(`/trainees/${stagiaire.id}`);
      } else {
        await dispatch(addTrainee(donnees)).unwrap();
        navigate("/trainees");
      }
    } catch (erreur) {
      setErreurServeur(erreur.message);
      setEnregistrement(false);
    }
  }

  function classeChamp(nom) {
    return erreurs[nom] ? "is-invalid" : "";
  }

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 className="h3 mb-3">
        {modeEdition ? `Modifier ${stagiaire.nom} ${stagiaire.prenom}` : "Nouveau stagiaire"}
      </h1>

      {erreurServeur && <div className="alert alert-danger">{erreurServeur}</div>}

      <form onSubmit={handleSubmit} noValidate className="card card-body">
        <div className="mb-3">
          <label className="form-label">CEF</label>
          <input
            ref={champCef}
            name="cef"
            className={`form-control ${classeChamp("cef")}`}
            placeholder="ex. 20260021"
            value={form.cef}
            onChange={handleChange}
          />
          {erreurs.cef && <div className="invalid-feedback">{erreurs.cef}</div>}
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Nom</label>
            <input
              name="nom"
              className={`form-control ${classeChamp("nom")}`}
              value={form.nom}
              onChange={handleChange}
            />
            {erreurs.nom && <div className="invalid-feedback">{erreurs.nom}</div>}
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Prénom</label>
            <input
              name="prenom"
              className={`form-control ${classeChamp("prenom")}`}
              value={form.prenom}
              onChange={handleChange}
            />
            {erreurs.prenom && <div className="invalid-feedback">{erreurs.prenom}</div>}
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Date de naissance</label>
            <input
              type="date"
              name="dateNaissance"
              className={`form-control ${classeChamp("dateNaissance")}`}
              value={form.dateNaissance}
              onChange={handleChange}
            />
            {erreurs.dateNaissance && <div className="invalid-feedback">{erreurs.dateNaissance}</div>}
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Groupe</label>
            <select
              name="groupId"
              className={`form-select ${classeChamp("groupId")}`}
              value={form.groupId}
              onChange={handleChange}
            >
              <option value="">-- Choisir un groupe --</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.code}
                </option>
              ))}
            </select>
            {erreurs.groupId && <div className="invalid-feedback">{erreurs.groupId}</div>}
          </div>
        </div>

        <div className="d-flex gap-2">
          <button type="submit" className="btn btn-primary" disabled={enregistrement}>
            {enregistrement ? "Enregistrement…" : "Enregistrer"}
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={reinitialiser}>
            Réinitialiser
          </button>
          <Link to={modeEdition ? `/trainees/${stagiaire.id}` : "/trainees"} className="btn btn-link">
            Annuler
          </Link>
        </div>
      </form>
    </div>
  );
}
