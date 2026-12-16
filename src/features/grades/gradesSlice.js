import { createSlice, createAsyncThunk, createSelector } from "@reduxjs/toolkit";
import api from "../../api/axios";
import { deleteTrainee } from "../trainees/traineesSlice";
import { calculerMoyenneGenerale, mention } from "../../utils/calculs";

export const fetchGrades = createAsyncThunk("grades/fetch", async () => {
  const res = await api.get("/grades");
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
export default gradesSlice.reducer;