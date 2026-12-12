import { configureStore } from "@reduxjs/toolkit";
import groupsReducer from "../features/groups/groupsSlice";
import traineesReducer from "../features/trainees/traineesSlice";
import modulesReducer from "../features/modules/modulesSlice";
import gradesReducer from "../features/grades/gradesSlice";

const store = configureStore({
  reducer: {
    groups: groupsReducer,
    trainees: traineesReducer,
    modules: modulesReducer,
    grades: gradesReducer,
  },
});

export default store;