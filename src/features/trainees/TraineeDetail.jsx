import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import Loader from "../../components/Loader";
import { formaterDate, formaterNote } from "../../utils/format";
import { calculerMoyenneModule, classer } from "../../utils/calculs";
import { selectMoyennesParStagiaire } from "../grades/gradesSlice";
import useAverage from "../../hooks/useAverage";
import AverageBadge from "../../components/AverageBadge";

export default function TraineeDetail() {
  const { id } = useParams();
  const trainees = useSelector((state) => state.trainees);
  const groups = useSelector((state) => state.groups.list);
  const modules = useSelector((state) => state.modules);
  const grades = useSelector((state) => state.grades);
  const moyennes = useSelector(selectMoyennesParStagiaire);
  const { moyenne } = useAverage(id);
  const [dateEdition] = useState(() => new Date().toISOString().slice(0, 10));

  const slices = [trainees, modules, grades];
  const sliceEnErreur = slices.find((s) => s.status === "failed");
  const enChargement = slices.some((s) => s.status !== "succeeded");

  if (sliceEnErreur) {
    return <div className="alert alert-danger">{sliceEnErreur.error}</div>;
  }

  if (enChargement) {
    return <Loader />;
  }

  const stagiaire = trainees.list.find((t) => t.id === id);

  if (!stagiaire) {
    return (
      <div className="alert alert-warning">
        Stagiaire introuvable. <Link to="/trainees">Retour à la liste</Link>
      </div>
    );
  }

  const groupe = groups.find((g) => g.id === stagiaire.groupId);
  const classementGroupe = classer(moyennes.filter((m) => m.groupId === stagiaire.groupId));
  const place = classementGroupe.find((c) => c.id === id);

  const notes = grades.list
    .filter((n) => n.traineeId === id)
    .map((n) => ({ ...n, module: modules.list.find((m) => m.id === n.moduleId) }))
    .filter((n) => n.module)
    .sort((a, b) => a.module.code.localeCompare(b.module.code));

  return (
    <div>
      <Link to="/trainees" className="btn btn-link px-0 mb-2 d-print-none">
        ← Retour aux stagiaires
      </Link>

      <div className="d-none d-print-block mb-3">
        <p className="fw-bold mb-0">OFPPT · ISTA Temara</p>
        <p className="h4 mb-0">Relevé de notes</p>
        {groupe && (
          <p className="mb-0">
            Filière : {groupe.filiere} · Année {groupe.annee}
          </p>
        )}
      </div>

      <div className="card mb-4">
        <div className="card-body d-flex justify-content-between align-items-start">
          <div>
            <h1 className="h3">
              {stagiaire.nom} {stagiaire.prenom}
            </h1>
            <p className="mb-1">CEF : {stagiaire.cef}</p>
            <p className="mb-1">Date de naissance : {formaterDate(stagiaire.dateNaissance)}</p>
            <p className="mb-2">
              Groupe :{" "}
              {groupe ? <Link to={`/groups/${groupe.id}`}>{groupe.code}</Link> : "—"}
            </p>
            <p className="mb-0 fs-5">
              Moyenne générale : <AverageBadge moyenne={moyenne} />
              {place && (
                <span className="ms-3">
                  Rang : <b>{place.rang}</b> / {classementGroupe.length}
                </span>
              )}
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2 d-print-none">
            <button type="button" className="btn btn-outline-secondary" onClick={() => window.print()}>
              Imprimer le relevé
            </button>
            <Link to={`/trainees/${id}/edit`} className="btn btn-outline-primary">
              Modifier
            </Link>
          </div>
        </div>
      </div>

      <h2 className="h5">
        Notes ({notes.length} module(s) noté(s) sur {modules.list.length})
      </h2>

      {notes.length === 0 ? (
        <div className="alert alert-info">Aucune note saisie pour ce stagiaire.</div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle bg-white">
            <thead className="table-dark">
              <tr>
                <th>Module</th>
                <th>Coef.</th>
                <th>CC1</th>
                <th>CC2</th>
                <th>EFM</th>
                <th>Moyenne</th>
              </tr>
            </thead>
            <tbody>
              {notes.map((n) => (
                <tr key={n.id}>
                  <td>
                    <span className="fw-bold">{n.module.code}</span> {n.module.intitule}
                  </td>
                  <td>{n.module.coefficient}</td>
                  <td>{formaterNote(n.cc1)}</td>
                  <td>{formaterNote(n.cc2)}</td>
                  <td>{formaterNote(n.efm)}</td>
                  <td className="fw-bold">{formaterNote(calculerMoyenneModule(n))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="d-none d-print-block text-end mt-4">Édité le {formaterDate(dateEdition)}</p>
    </div>
  );
}
