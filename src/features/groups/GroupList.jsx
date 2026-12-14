import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Loader from "../../components/Loader";

export default function GroupList() {
  const { list: groups, status, error } = useSelector((state) => state.groups);
  const trainees = useSelector((state) => state.trainees.list);

  if (status === "failed") {
    return <div className="alert alert-danger">{error}</div>;
  }

  if (status !== "succeeded") {
    return <Loader />;
  }

  function nombreStagiaires(groupId) {
    return trainees.filter((t) => t.groupId === groupId).length;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Groupes</h1>
        <Link to="/groups/new" className="btn btn-primary">
          + Nouveau groupe
        </Link>
      </div>

      <div className="table-responsive">
        <table className="table table-hover align-middle bg-white">
          <thead className="table-dark">
            <tr>
              <th>Code</th>
              <th>Filière</th>
              <th>Année</th>
              <th>Stagiaires</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => (
              <tr key={g.id}>
                <td className="fw-bold">{g.code}</td>
                <td>{g.filiere}</td>
                <td>{g.annee === 1 ? "1re année" : "2e année"}</td>
                <td>{nombreStagiaires(g.id)}</td>
                <td className="text-end">
                  <Link to={`/groups/${g.id}`} className="btn btn-sm btn-outline-primary">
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