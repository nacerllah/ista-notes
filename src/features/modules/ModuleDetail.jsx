import { useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import Loader from "../../components/Loader";
import { formaterNote } from "../../utils/format";

export default function ModuleDetail() {
  const { id } = useParams();
  const modules = useSelector((state) => state.modules);
  const trainees = useSelector((state) => state.trainees);
  const grades = useSelector((state) => state.grades);
  const groups = useSelector((state) => state.groups.list);

  const slices = [modules, trainees, grades];
  const sliceEnErreur = slices.find((s) => s.status === "failed");
  const enChargement = slices.some((s) => s.status !== "succeeded");

  if (sliceEnErreur) {
    return <div className="alert alert-danger">{sliceEnErreur.error}</div>;
  }

  if (enChargement) {
    return <Loader />;
  }

  const moduleActuel = modules.list.find((m) => m.id === id);

  if (!moduleActuel) {
    return (
      <div className="alert alert-warning">
        Module introuvable. <Link to="/modules">Retour à la liste</Link>
      </div>
    );
  }

  function codeGroupe(groupId) {
    const groupe = groups.find((g) => g.id === groupId);
    return groupe ? groupe.code : "—";
  }

  const notes = grades.list
    .filter((n) => n.moduleId === id)
    .map((n) => ({ ...n, stagiaire: trainees.list.find((t) => t.id === n.traineeId) }))
    .filter((n) => n.stagiaire)
    .sort((a, b) => a.stagiaire.nom.localeCompare(b.stagiaire.nom));

  return (
    <div>
      <Link to="/modules" className="btn btn-link px-0 mb-2">
        ← Retour aux modules
      </Link>
      <h1 className="h3">
        {moduleActuel.code} — {moduleActuel.intitule}
      </h1>
      <p className="text-muted">
        Coefficient {moduleActuel.coefficient} · {moduleActuel.masseHoraire} h · {notes.length} note(s) saisie(s)
      </p>

      {notes.length === 0 ? (
        <div className="alert alert-info">
          Aucune note saisie pour ce module. Les notes se saisissent dans « Saisie des notes ».
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle bg-white">
            <thead className="table-dark">
              <tr>
                <th>Stagiaire</th>
                <th>Groupe</th>
                <th>CC1</th>
                <th>CC2</th>
                <th>EFM</th>
              </tr>
            </thead>
            <tbody>
              {notes.map((n) => (
                <tr key={n.id}>
                  <td>
                    <Link to={`/trainees/${n.stagiaire.id}`}>
                      {n.stagiaire.nom} {n.stagiaire.prenom}
                    </Link>
                  </td>
                  <td>{codeGroupe(n.stagiaire.groupId)}</td>
                  <td>{formaterNote(n.cc1)}</td>
                  <td>{formaterNote(n.cc2)}</td>
                  <td>{formaterNote(n.efm)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}