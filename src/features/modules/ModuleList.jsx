import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Loader from "../../components/Loader";

export default function ModuleList() {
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
                <td className="text-end">
                  <Link to={`/modules/${m.id}`} className="btn btn-sm btn-outline-primary">
                    Voir
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}