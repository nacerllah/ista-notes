import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { addGroup, updateGroup } from "./groupsSlice";
import Loader from "../../components/Loader";

const filieres = [
  "Développement Digital",
  "Développement Digital - Web Full Stack",
  "Développement Digital - Applications Mobiles",
  "Infrastructure Digitale",
];

const groupeVide = { code: "", filiere: filieres[0], annee: "1" };

export default function GroupForm() {
  const { id } = useParams();
  const { list: groups, status, error } = useSelector((state) => state.groups);

  if (status === "failed") {
    return <div className="alert alert-danger">{error}</div>;
  }

  if (status !== "succeeded") {
    return <Loader />;
  }

  const groupe = groups.find((g) => g.id === id);

  if (id && !groupe) {
    return (
      <div className="alert alert-warning">
        Groupe introuvable. <Link to="/groups">Retour à la liste</Link>
      </div>
    );
  }

  return <GroupFormulaire key={id || "nouveau"} groupe={groupe} />;
}

function GroupFormulaire({ groupe }) {
  const modeEdition = groupe !== undefined;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const groups = useSelector((state) => state.groups.list);
  const champCode = useRef(null);

  const valeursInitiales = modeEdition
    ? { code: groupe.code, filiere: groupe.filiere, annee: String(groupe.annee) }
    : groupeVide;

  const [form, setForm] = useState(valeursInitiales);
  const [erreurs, setErreurs] = useState({});
  const [erreurServeur, setErreurServeur] = useState(null);
  const [enregistrement, setEnregistrement] = useState(false);

  useEffect(() => {
    champCode.current.focus();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function valider() {
    const err = {};
    const code = form.code.trim().toUpperCase();
    const doublon = groups.some((g) => g.code === code && (!modeEdition || g.id !== groupe.id));

    if (code === "") {
      err.code = "Le code est obligatoire.";
    } else if (code.length < 4) {
      err.code = "Le code doit contenir au moins 4 caractères (ex. DEV105).";
    } else if (doublon) {
      err.code = `Le groupe ${code} existe déjà.`;
    }
    return err;
  }

  function reinitialiser() {
    setForm(valeursInitiales);
    setErreurs({});
    setErreurServeur(null);
    champCode.current.focus();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = valider();
    setErreurs(err);

    if (Object.keys(err).length > 0) {
      champCode.current.focus();
      return;
    }

    const donnees = {
      code: form.code.trim().toUpperCase(),
      filiere: form.filiere,
      annee: Number(form.annee),
    };

    setEnregistrement(true);
    setErreurServeur(null);

    try {
      if (modeEdition) {
        await dispatch(updateGroup({ id: groupe.id, ...donnees })).unwrap();
      } else {
        await dispatch(addGroup(donnees)).unwrap();
      }
      navigate("/groups");
    } catch (erreur) {
      setErreurServeur(erreur.message);
      setEnregistrement(false);
    }
  }

  return (
    <div style={{ maxWidth: 560 }}>
      <h1 className="h3 mb-3">{modeEdition ? `Modifier le groupe ${groupe.code}` : "Nouveau groupe"}</h1>

      {erreurServeur && <div className="alert alert-danger">{erreurServeur}</div>}

      <form onSubmit={handleSubmit} noValidate className="card card-body">
        <div className="mb-3">
          <label className="form-label">Code du groupe</label>
          <input
            ref={champCode}
            name="code"
            className={`form-control ${erreurs.code ? "is-invalid" : ""}`}
            placeholder="ex. DEV105"
            value={form.code}
            onChange={handleChange}
          />
          {erreurs.code && <div className="invalid-feedback">{erreurs.code}</div>}
        </div>

        <div className="mb-3">
          <label className="form-label">Filière</label>
          <select name="filiere" className="form-select" value={form.filiere} onChange={handleChange}>
            {filieres.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Année de formation</label>
          <select name="annee" className="form-select" value={form.annee} onChange={handleChange}>
            <option value="1">1re année</option>
            <option value="2">2e année</option>
          </select>
        </div>

        <div className="d-flex gap-2">
          <button type="submit" className="btn btn-primary" disabled={enregistrement}>
            {enregistrement ? "Enregistrement…" : "Enregistrer"}
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={reinitialiser}>
            Réinitialiser
          </button>
          <Link to="/groups" className="btn btn-link">
            Annuler
          </Link>
        </div>
      </form>
    </div>
  );
}