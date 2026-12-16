import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { deleteModule } from "./modulesSlice";
import Loader from "../../components/Loader";

export default function ModuleList() {
  const dispatch = useDispatch();
  const { list: modules, status, error } = useSelector((state) => state.modules);
  const grades = useSelector((state) => state.grades.list);

  if (status === "failed") {
    return <div className="alert alert-danger">{error}</div>;
  }

  if (status !== "succeeded") {
    return <Loader />;
  }

  function nombreNotes(moduleId) {
    return grades.filter((n) => n.moduleId === moduleId).length;
  }

  async function supprimer(m) {
    const nombre = nombreNotes(m.id);

    if (nombre > 0) {
      alert(`Impossible de supprimer ${m.code} : ${nombre} note(s) sont déjà saisies.`);
      return;
    }

    if (!window.confirm(`Supprimer le module ${m.code} — ${m.intitule} ?`)) {
      return;
    }

    try {
      await dispatch(deleteModule(m.id)).unwrap();
    } catch (erreur) {
      alert(erreur.message);
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Modules</h1>
        <Link to="/modules/new" className="btn btn-primary">
          + Nouveau module
        </Link>
      </div>

      <div className="table-responsive">
        <table className="table table-hover align-middle bg-white">
          <thead className="table-dark">
            <tr>
              <th>Code</th>
              <th>Intitulé</th>
              <th>Coefficient</th>
              <th>Masse horaire</th>
              <th>Notes saisies</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {modules.map((m) => (
              <tr key={m.id}>
                <td className="fw-bold">{m.code}</td>
                <td>{m.intitule}</td>
                <td>{m.coefficient}</td>
                <td>{m.masseHoraire} h</td>
                <td>{nombreNotes(m.id)}</td>
                <td className="text-end text-nowrap">
                  <Link to={`/modules/${m.id}`} className="btn btn-sm btn-outline-primary me-1">
                    Voir
                  </Link>
                  <Link to={`/modules/${m.id}/edit`} className="btn btn-sm btn-outline-secondary me-1">
                    Modifier
                  </Link>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => supprimer(m)}>
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}