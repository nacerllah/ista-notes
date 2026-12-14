import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Loader from "../../components/Loader";
import { formaterDate } from "../../utils/format";

export default function TraineeTable() {
  const { list: trainees, status, error } = useSelector((state) => state.trainees);
  const groups = useSelector((state) => state.groups.list);

  const [groupeChoisi, setGroupeChoisi] = useState("");
  const [recherche, setRecherche] = useState("");

  const traineesFiltres = useMemo(() => {
    const texte = recherche.trim().toLowerCase();
    return trainees
      .filter((t) => groupeChoisi === "" || t.groupId === groupeChoisi)
      .filter((t) => `${t.nom} ${t.prenom} ${t.cef}`.toLowerCase().includes(texte))
      .sort((a, b) => a.nom.localeCompare(b.nom));
  }, [trainees, groupeChoisi, recherche]);

  function codeGroupe(groupId) {
    const groupe = groups.find((g) => g.id === groupId);
    return groupe ? groupe.code : "—";
  }

  if (status === "failed") {
    return <div className="alert alert-danger">{error}</div>;
  }

  if (status !== "succeeded") {
    return <Loader />;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Stagiaires</h1>
        <Link to="/trainees/new" className="btn btn-primary">
          + Nouveau stagiaire
        </Link>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-md-4">
          <select
            className="form-select"
            value={groupeChoisi}
            onChange={(e) => setGroupeChoisi(e.target.value)}
          >
            <option value="">Tous les groupes</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.code}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-8">
          <input
            type="text"
            className="form-control"
            placeholder="Rechercher par nom, prénom ou CEF…"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>
      </div>

      <p className="text-muted">{traineesFiltres.length} stagiaire(s)</p>

      {traineesFiltres.length === 0 ? (
        <div className="alert alert-info">Aucun stagiaire ne correspond à la recherche.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle bg-white">
            <thead className="table-dark">
              <tr>
                <th>CEF</th>
                <th>Nom</th>
                <th>Prénom</th>
                <th>Date de naissance</th>
                <th>Groupe</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {traineesFiltres.map((t) => (
                <tr key={t.id}>
                  <td>{t.cef}</td>
                  <td>{t.nom}</td>
                  <td>{t.prenom}</td>
                  <td>{formaterDate(t.dateNaissance)}</td>
                  <td>
                    <span className="badge text-bg-secondary">{codeGroupe(t.groupId)}</span>
                  </td>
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