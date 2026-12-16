import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { addModule, updateModule } from "./modulesSlice";
import Loader from "../../components/Loader";

const moduleVide = { code: "", intitule: "", coefficient: "", masseHoraire: "" };

export default function ModuleForm() {
  const { id } = useParams();
  const { list: modules, status, error } = useSelector((state) => state.modules);

  if (status === "failed") {
    return <div className="alert alert-danger">{error}</div>;
  }

  if (status !== "succeeded") {
    return <Loader />;
  }

  const moduleActuel = modules.find((m) => m.id === id);

  if (id && !moduleActuel) {
    return (
      <div className="alert alert-warning">
        Module introuvable. <Link to="/modules">Retour à la liste</Link>
      </div>
    );
  }

  return <ModuleFormulaire key={id || "nouveau"} moduleActuel={moduleActuel} />;
}

function ModuleFormulaire({ moduleActuel }) {
  const modeEdition = moduleActuel !== undefined;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const modules = useSelector((state) => state.modules.list);
  const champCode = useRef(null);

  const valeursInitiales = modeEdition
    ? {
        code: moduleActuel.code,
        intitule: moduleActuel.intitule,
        coefficient: String(moduleActuel.coefficient),
        masseHoraire: String(moduleActuel.masseHoraire),
      }
    : moduleVide;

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
    const coefficient = Number(form.coefficient);
    const masseHoraire = Number(form.masseHoraire);
    const doublon = modules.some((m) => m.code === code && (!modeEdition || m.id !== moduleActuel.id));

    if (code === "") {
      err.code = "Le code est obligatoire.";
    } else if (doublon) {
      err.code = `Le module ${code} existe déjà.`;
    }

    if (form.intitule.trim().length < 3) {
      err.intitule = "L'intitulé doit contenir au moins 3 caractères.";
    }

    if (form.coefficient === "" || coefficient < 1 || coefficient > 10) {
      err.coefficient = "Le coefficient doit être entre 1 et 10.";
    }

    if (form.masseHoraire === "" || masseHoraire < 1 || masseHoraire > 500) {
      err.masseHoraire = "La masse horaire doit être entre 1 et 500 heures.";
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
      return;
    }

    const donnees = {
      code: form.code.trim().toUpperCase(),
      intitule: form.intitule.trim(),
      coefficient: Number(form.coefficient),
      masseHoraire: Number(form.masseHoraire),
    };

    setEnregistrement(true);
    setErreurServeur(null);

    try {
      if (modeEdition) {
        await dispatch(updateModule({ id: moduleActuel.id, ...donnees })).unwrap();
      } else {
        await dispatch(addModule(donnees)).unwrap();
      }
      navigate("/modules");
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
        {modeEdition ? `Modifier le module ${moduleActuel.code}` : "Nouveau module"}
      </h1>

      {erreurServeur && <div className="alert alert-danger">{erreurServeur}</div>}

      <form onSubmit={handleSubmit} noValidate className="card card-body">
        <div className="row">
          <div className="col-md-4 mb-3">
            <label className="form-label">Code</label>
            <input
              ref={champCode}
              name="code"
              className={`form-control ${classeChamp("code")}`}
              placeholder="ex. M111"
              value={form.code}
              onChange={handleChange}
            />
            {erreurs.code && <div className="invalid-feedback">{erreurs.code}</div>}
          </div>
          <div className="col-md-8 mb-3">
            <label className="form-label">Intitulé</label>
            <input
              name="intitule"
              className={`form-control ${classeChamp("intitule")}`}
              value={form.intitule}
              onChange={handleChange}
            />
            {erreurs.intitule && <div className="invalid-feedback">{erreurs.intitule}</div>}
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Coefficient</label>
            <input
              type="number"
              name="coefficient"
              className={`form-control ${classeChamp("coefficient")}`}
              value={form.coefficient}
              onChange={handleChange}
            />
            {erreurs.coefficient && <div className="invalid-feedback">{erreurs.coefficient}</div>}
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Masse horaire (heures)</label>
            <input
              type="number"
              name="masseHoraire"
              className={`form-control ${classeChamp("masseHoraire")}`}
              value={form.masseHoraire}
              onChange={handleChange}
            />
            {erreurs.masseHoraire && <div className="invalid-feedback">{erreurs.masseHoraire}</div>}
          </div>
        </div>

        <div className="d-flex gap-2">
          <button type="submit" className="btn btn-primary" disabled={enregistrement}>
            {enregistrement ? "Enregistrement…" : "Enregistrer"}
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={reinitialiser}>
            Réinitialiser
          </button>
          <Link to="/modules" className="btn btn-link">
            Annuler
          </Link>
        </div>
      </form>
    </div>
  );
}
