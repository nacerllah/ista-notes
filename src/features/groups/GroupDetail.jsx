import { useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import Loader from "../../components/Loader";
import { formaterDate } from "../../utils/format";

export default function GroupDetail() {
  const { id } = useParams();
  const { list: groups, status, error } = useSelector((state) => state.groups);
  const trainees = useSelector((state) => state.trainees.list);

  if (status === "failed") {
    return <div className="alert alert-danger">{error}</div>;
  }

  if (status !== "succeeded") {
    return <Loader />;
  }

  const groupe = groups.find((g) => g.id === id);

  if (!groupe) {
    return (
      <div className="alert alert-warning">
        Groupe introuvable. <Link to="/groups">Retour à la liste</Link>
      </div>
    );
  }

  const stagiaires = trainees.filter((t) => t.groupId === id);

  return (
    <div>
      <Link to="/groups" className="btn btn-link px-0 mb-2">
        ← Retour aux groupes
      </Link>
      <h1 className="h3">{groupe.code}</h1>
      <p className="text-muted">
        {groupe.filiere} · {groupe.annee === 1 ? "1re année" : "2e année"} · {stagiaires.length} stagiaire(s)
      </p>

      {stagiaires.length === 0 ? (
        <div className="alert alert-info">Aucun stagiaire dans ce groupe.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle bg-white">
            <thead className="table-dark">
              <tr>
                <th>CEF</th>
                <th>Nom et prénom</th>
                <th>Date de naissance</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {stagiaires.map((t) => (
                <tr key={t.id}>
                  <td>{t.cef}</td>
                  <td>{t.nom} {t.prenom}</td>
                  <td>{formaterDate(t.dateNaissance)}</td>
                  <td className="text-end">
                    <Link to={`/trainees/${t.id}`} className="btn btn-sm btn-outline-primary">
                      Fiche
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}