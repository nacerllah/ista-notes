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
import NotFound from "./pages/NotFound";
import GroupList from "./features/groups/GroupList";
import GroupDetail from "./features/groups/GroupDetail";
import GroupForm from "./features/groups/GroupForm";
import TraineeTable from "./features/trainees/TraineeTable";
import TraineeDetail from "./features/trainees/TraineeDetail";
import TraineeForm from "./features/trainees/TraineeForm";
import ModuleList from "./features/modules/ModuleList";
import ModuleDetail from "./features/modules/ModuleDetail";
import ModuleForm from "./features/modules/ModuleForm";
import RankingTable from "./features/grades/RankingTable";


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
          <Route path="/groups/new" element={<GroupForm />} />
          <Route path="/groups/:id" element={<GroupDetail />} />
          <Route path="/groups/:id/edit" element={<GroupForm />} />

          <Route path="/trainees" element={<TraineeTable />} />
          <Route path="/trainees/new" element={<TraineeForm />} />
          <Route path="/trainees/:id" element={<TraineeDetail />} />
          <Route path="/trainees/:id/edit" element={<TraineeForm />} />

          <Route path="/modules" element={<ModuleList />} />
          <Route path="/modules/new" element={<ModuleForm />} />
          <Route path="/modules/:id" element={<ModuleDetail />} />
          <Route path="/modules/:id/edit" element={<ModuleForm />} />

          <Route path="/grades" element={<PageProvisoire titre="Saisie des notes" />} />
          <Route path="/ranking" element={<RankingTable />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  ); 
}