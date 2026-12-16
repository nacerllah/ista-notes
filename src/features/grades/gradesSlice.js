import { createSlice, createAsyncThunk, createSelector } from "@reduxjs/toolkit";
import api from "../../api/axios";
import { deleteTrainee } from "../trainees/traineesSlice";
import { calculerMoyenneGenerale, classer, mention, moyenneSimple } from "../../utils/calculs";

export const fetchGrades = createAsyncThunk("grades/fetch", async () => {
  const res = await api.get("/grades");
  return res.data;
});

export const addGrade = createAsyncThunk("grades/add", async (note) => {
  const res = await api.post("/grades", note);
  return res.data;
});

export const updateGrade = createAsyncThunk("grades/update", async ({ id, ...champs }) => {
  const res = await api.patch(`/grades/${id}`, champs);
  return res.data;
});

const gradesSlice = createSlice({
  name: "grades",
  initialState: { list: [], status: "idle", error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGrades.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchGrades.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchGrades.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(addGrade.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(updateGrade.fulfilled, (state, action) => {
        state.list = state.list.map((n) => (n.id === action.payload.id ? action.payload : n));
      })
      .addCase(deleteTrainee.fulfilled, (state, action) => {
        state.list = state.list.filter((n) => n.traineeId !== action.payload);
      });
  },
});

export const selectMoyennesParStagiaire = createSelector(
  [(state) => state.trainees.list, (state) => state.grades.list, (state) => state.modules.list],
  (trainees, grades, modules) =>
    trainees.map((t) => {
      const notes = grades.filter((n) => n.traineeId === t.id);
      const moyenne = calculerMoyenneGenerale(notes, modules);
      return { ...t, moyenne, mention: mention(moyenne), nombreNotes: notes.length };
    })
);
export const selectStatsParGroupe = createSelector(
  [(state) => state.groups.list, selectMoyennesParStagiaire],
  (groups, moyennes) =>
    groups.map((g) => {
      const duGroupe = moyennes.filter((m) => m.groupId === g.id);
      const classement = classer(duGroupe);
      return {
        ...g,
        effectif: duGroupe.length,
        nombreClasses: classement.length,
        moyenne: moyenneSimple(classement.map((s) => s.moyenne)),
        admis: classement.filter((s) => s.moyenne >= 10).length,
        major: classement.length > 0 ? classement[0] : null,
      };
    })
);

export default gradesSlice.reducer;