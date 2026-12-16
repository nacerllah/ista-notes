import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { selectMoyennesParStagiaire } from "./gradesSlice";
import { classer } from "../../utils/calculs";
import AverageBadge from "../../components/AverageBadge";
import Loader from "../../components/Loader";
import GroupChart from "./GroupChart";

export default function RankingTable() {
  const groups = useSelector((state) => state.groups.list);
  const trainees = useSelector((state) => state.trainees);
  const modules = useSelector((state) => state.modules);
  const grades = useSelector((state) => state.grades);
  const moyennes = useSelector(selectMoyennesParStagiaire);

  const [groupeChoisi, setGroupeChoisi] = useState("");
  const [tri, setTri] = useState("moyenne");

  const groupeActif = groupeChoisi || (groups.length > 0 ? groups[0].id : "");

  const classement = useMemo(() => {
    const liste = classer(moyennes.filter((m) => m.groupId === groupeActif));
    if (tri === "nom") {
      return [...liste].sort((a, b) => a.nom.localeCompare(b.nom));
    }
    return liste;
  }, [moyennes, groupeActif, tri]);

  const sansNote = moyennes.filter((m) => m.groupId === groupeActif && m.moyenne === null).length;

  const slices = [trainees, modules, grades];
  const sliceEnErreur = slices.find((s) => s.status === "failed");
  const enChargement = slices.some((s) => s.status !== "succeeded");

  if (sliceEnErreur) {
    return <div className="alert alert-danger">{sliceEnErreur.error}</div>;
  }

  if (enChargement) {
    return <Loader />;
  }

  return (
    <div>
      <h1 className="h3 mb-3">Classement</h1>

      <div className="row g-2 mb-3">
        <div className="col-md-4">
          <select className="form-select" value={groupeActif} onChange={(e) => setGroupeChoisi(e.target.value)}>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                Groupe : {g.code}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-4">
          <select className="form-select" value={tri} onChange={(e) => setTri(e.target.value)}>
            <option value="moyenne">Trier par : moyenne ↓</option>
            <option value="nom">Trier par : nom</option>
          </select>
        </div>
      </div>

      {classement.length === 0 ? (
        <div className="alert alert-info">Aucun stagiaire noté dans ce groupe.</div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle bg-white">
            <thead className="table-dark">
              <tr>
                <th>Rang</th>
                <th>Stagiaire</th>
                <th>Moyenne générale</th>
                <th>Modules notés</th>
              </tr>
            </thead>
            <tbody>
              {classement.map((s) => (
                <tr key={s.id}>
                  <td className="fw-bold">{s.rang}</td>
                  <td>
                    <Link to={`/trainees/${s.id}`}>
                      {s.nom} {s.prenom}
                    </Link>
                  </td>
                  <td>
                    <AverageBadge moyenne={s.moyenne} />
                  </td>
                  <td>
                    {s.nombreNotes} / {modules.list.length}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {classement.length > 0 && <GroupChart stagiaires={classement} />}

      {sansNote > 0 && <p className="text-muted">{sansNote} stagiaire(s) sans note ne sont pas classé(s).</p>}
    </div>
  );
}