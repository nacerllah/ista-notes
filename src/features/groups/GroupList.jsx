import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { deleteGroup } from "./groupsSlice";
import Loader from "../../components/Loader";

export default function GroupList() {
  const dispatch = useDispatch();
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

  async function supprimer(groupe) {
   const nombre = nombreStagiaires(groupe.id);

   if (nombre > 0) {
    alert(`Impossible de supprimer ${groupe.code} : il contient ${nombre} stagiaire(s).`);
    return;
   }

   if (!window.confirm(`Supprimer le groupe ${groupe.code} ?`)) {
    return;
   }

   try {
    await dispatch(deleteGroup(groupe.id)).unwrap();
   } catch (erreur) {
    alert(erreur.message);
   }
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
                <td className="text-end text-nowrap">
                 <Link to={`/groups/${g.id}`} className="btn btn-sm btn-outline-primary me-1">
                    Voir
                 </Link>
                 <Link to={`/groups/${g.id}/edit`} className="btn btn-sm btn-outline-secondary me-1">
                   Modifier
                 </Link>
                 <button className="btn btn-sm btn-outline-danger" onClick={() => supprimer(g)}>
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