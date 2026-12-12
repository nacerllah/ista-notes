import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchGroups } from "./features/groups/groupsSlice";
import { fetchTrainees } from "./features/trainees/traineesSlice";
import { fetchModules } from "./features/modules/modulesSlice";
import { fetchGrades } from "./features/grades/gradesSlice";

export default function App() {
  const dispatch = useDispatch();

  
  const groups = useSelector((state) => state.groups);
  const trainees = useSelector((state) => state.trainees);
  const modules = useSelector((state) => state.modules);
  const grades = useSelector((state) => state.grades);

  useEffect(() => {
    dispatch(fetchGroups());
    dispatch(fetchTrainees());
    dispatch(fetchModules());
    dispatch(fetchGrades());
  }, [dispatch]);
  
  const slices = [groups, trainees, modules, grades];
  const sliceEnErreur = slices.find((s) => s.status === "failed");
  const enChargement = slices.some((s) => s.status === "idle" || s.status === "loading");
  
  if (sliceEnErreur) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{sliceEnErreur.error}</div>
      </div>
    );
  }

  if (enChargement) {
    return <p className="container py-5">Chargement…</p>;
  }
  
  const cartes = [
    { titre: "Groupes", nombre: groups.list.length, couleur: "primary" },
    { titre: "Stagiaires", nombre: trainees.list.length, couleur: "success" },
    { titre: "Modules", nombre: modules.list.length, couleur: "warning" },
    { titre: "Notes saisies", nombre: grades.list.length, couleur: "danger" },
  ];

  return (
    <div className="container py-5">
      <h1 className="text-primary">ISTA Notes</h1>
      <p className="lead">Données chargées avec Redux Toolkit</p>

      <div className="row g-3">
        {cartes.map((c) => (
          <div className="col-6 col-md-3" key={c.titre}>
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