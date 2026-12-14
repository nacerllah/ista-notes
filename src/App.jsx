import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Routes, Route } from "react-router-dom";
import { fetchGroups } from "./features/groups/groupsSlice";
import { fetchTrainees } from "./features/trainees/traineesSlice";
import { fetchModules } from "./features/modules/modulesSlice";
import { fetchGrades } from "./features/grades/gradesSlice";
import Sidebar from "./components/Sidebar";
import PageProvisoire from "./components/PageProvisoire";
import Dashboard from "./pages/Dashboard";
import GroupList from "./features/groups/GroupList";
import GroupDetail from "./features/groups/GroupDetail";
import TraineeTable from "./features/trainees/TraineeTable";
import TraineeDetail from "./features/trainees/TraineeDetail";
import ModuleList from "./features/modules/ModuleList";
import ModuleDetail from "./features/modules/ModuleDetail";


export default function App() {
  const dispatch = useDispatch();


  useEffect(() => {
    dispatch(fetchGroups());
    dispatch(fetchTrainees());
    dispatch(fetchModules());
    dispatch(fetchGrades());
  }, [dispatch]);

  return(
    <div className="d-flex flex-column flex-md-row">
      <Sidebar />

      <main className="flex-grow-1 p-4">
        <Routes>
          <Route path="/" element={<Dashboard />} />

          <Route path="/groups" element={<GroupList />} />
          <Route path="/groups/new" element={<PageProvisoire titre="Nouveau groupe" />} />
          <Route path="/groups/:id" element={<GroupDetail />} />
          <Route path="/groups/:id/edit" element={<PageProvisoire titre="Modifier le groupe" />} />

          <Route path="/trainees" element={<TraineeTable />} />
          <Route path="/trainees/new" element={<PageProvisoire titre="Nouveau stagiaire" />} />
          <Route path="/trainees/:id" element={<TraineeDetail />} />
          <Route path="/trainees/:id/edit" element={<PageProvisoire titre="Modifier le stagiaire" />} />

          <Route path="/modules" element={<ModuleList />} />
          <Route path="/modules/new" element={<PageProvisoire titre="Nouveau module" />} />
          <Route path="/modules/:id" element={<ModuleDetail />} />
          <Route path="/modules/:id/edit" element={<PageProvisoire titre="Modifier le module" />} />

          <Route path="/grades" element={<PageProvisoire titre="Saisie des notes" />} />
          <Route path="/ranking" element={<PageProvisoire titre="Classement" />} />

          <Route path="*" element={<h2>Page introuvable</h2>} />
        </Routes>
      </main>
    </div>
  ); 
}