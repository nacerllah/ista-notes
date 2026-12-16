import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { selectMoyennesParStagiaire, selectStatsParGroupe } from "../features/grades/gradesSlice";
import { mention, moyenneSimple } from "../utils/calculs";
import { formaterNote } from "../utils/format";
import AverageBadge from "../components/AverageBadge";
import Loader from "../components/Loader";

export default function Dashboard() {
  const groups = useSelector((state) => state.groups);
  const trainees = useSelector((state) => state.trainees);
  const modules = useSelector((state) => state.modules);
  const grades = useSelector((state) => state.grades);
  const moyennes = useSelector(selectMoyennesParStagiaire);
  const statsGroupes = useSelector(selectStatsParGroupe);

  const slices = [groups, trainees, modules, grades];
  const sliceEnErreur = slices.find((s) => s.status === "failed");
  const enChargement = slices.some((s) => s.status !== "succeeded");

  if (sliceEnErreur) {
    return <div className="alert alert-danger">{sliceEnErreur.error}</div>;
  }

  if (enChargement) {
    return <Loader />;
  }

  const cartes = [
    { titre: "Groupes", nombre: groups.list.length, couleur: "primary", lien: "/groups" },
    { titre: "Stagiaires", nombre: trainees.list.length, couleur: "success", lien: "/trainees" },
    { titre: "Modules", nombre: modules.list.length, couleur: "warning", lien: "/modules" },
    { titre: "Notes saisies", nombre: grades.list.length, couleur: "danger", lien: "/grades" },
  ];

  const notes = moyennes.filter((m) => m.moyenne !== null);
  const admis = notes.filter((m) => m.moyenne >= 10).length;
  const moyenneGlobale = moyenneSimple(notes.map((m) => m.moyenne));
  const tauxReussite = notes.length === 0 ? null : Math.round((admis * 100) / notes.length);
  const sansNote = moyennes.length - notes.length;

  const groupesActifs = statsGroupes.filter((g) => g.effectif > 0);
  const groupesVides = statsGroupes.length - groupesActifs.length;

  return (
    <div>
      <h1 className="h3 mb-4">Tableau de bord</h1>

      <div className="row g-3 mb-4">
        {cartes.map((c) => (
          <div className="col-6 col-lg-3" key={c.titre}>
            <Link to={c.lien} className="text-decoration-none">
              <div className={`card text-bg-${c.couleur}`}>
                <div className="card-body">
                  <h2 className="mb-0">{c.nombre}</h2>
                  <p className="mb-0">{c.titre}</p>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <p className="text-muted mb-1">Moyenne générale</p>
              <h2 className="mb-0">{formaterNote(moyenneGlobale)}</h2>
              <p className="mb-0">{mention(moyenneGlobale)}</p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <p className="text-muted mb-1">Taux de réussite</p>
              <h2 className="mb-0">{tauxReussite === null ? "—" : `${tauxReussite} %`}</h2>
              <p className="mb-0">
                {admis} admis sur {notes.length} (moyenne ≥ 10)
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <p className="text-muted mb-1">Stagiaires sans note</p>
              <h2 className="mb-0">{sansNote}</h2>
              <p className="mb-0">non classés</p>
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-2">
        <h2 className="h5 mb-0">Résumé par groupe</h2>
        <Link to="/ranking">Voir le classement</Link>
      </div>

      {groupesActifs.length === 0 ? (
        <div className="alert alert-info">Aucun stagiaire pour le moment.</div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle bg-white">
            <thead className="table-dark">
              <tr>
                <th>Groupe</th>
                <th>Stagiaires</th>
                <th>Moyenne du groupe</th>
                <th>Admis</th>
                <th>Major</th>
              </tr>
            </thead>
            <tbody>
              {groupesActifs.map((g) => (
                <tr key={g.id}>
                  <td>
                    <Link to={`/groups/${g.id}`}>{g.code}</Link>
                  </td>
                  <td>{g.effectif}</td>
                  <td>
                    <AverageBadge moyenne={g.moyenne} />
                  </td>
                  <td>
                    {g.admis} / {g.nombreClasses}
                  </td>
                  <td>
                    {g.major ? (
                      <Link to={`/trainees/${g.major.id}`}>
                        {g.major.nom} {g.major.prenom} ({formaterNote(g.major.moyenne)})
                      </Link>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {groupesVides > 0 && <p className="text-muted">{groupesVides} groupe(s) sans stagiaire.</p>}
    </div>
  );
}