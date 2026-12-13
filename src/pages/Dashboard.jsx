import { useSelector } from "react-redux";

export default function Dashboard() {
  const groups = useSelector((state) => state.groups);
  const trainees = useSelector((state) => state.trainees);
  const modules = useSelector((state) => state.modules);
  const grades = useSelector((state) => state.grades);
    
  const slices = [groups, trainees, modules, grades];
  const sliceEnErreur = slices.find((s) => s.status === "failed");
  const enChargement = slices.some((s) => s.status === "idle" || s.status === "loading");
  
  if (sliceEnErreur) {
    return <div className="alert alert-danger">{sliceEnErreur.error}</div>
  }

  if (enChargement) {
    return <p>Chargement…</p>;
  }
  
  const cartes = [
    { titre: "Groupes", nombre: groups.list.length, couleur: "primary" },
    { titre: "Stagiaires", nombre: trainees.list.length, couleur: "success" },
    { titre: "Modules", nombre: modules.list.length, couleur: "warning" },
    { titre: "Notes saisies", nombre: grades.list.length, couleur: "danger" },
  ];

  return (
    <div>
      <h1 className="h3 mb-4">Tableau de bord</h1>
      <div className="row g-3">
        {cartes.map((c) => (
          <div className="col-6 col-lg-3" key={c.titre}>
            <div className={`card text-bg-${c.couleur}`}>
              <div className="card-body">
                <h2 className="mb-0">{c.nombre}</h2>
                <p className="mb-0">{c.titre}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}