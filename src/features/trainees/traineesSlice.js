import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchTrainees = createAsyncThunk("trainees/fetch", async () => {
  const res = await api.get("/trainees");
  return res.data;
});

export const addTrainee = createAsyncThunk("trainees/add", async (stagiaire) => {
  const res = await api.post("/trainees", stagiaire);
  return res.data;
});

export const updateTrainee = createAsyncThunk("trainees/update", async (stagiaire) => {
  const res = await api.put(`/trainees/${stagiaire.id}`, stagiaire);
  return res.data;
});

export const deleteTrainee = createAsyncThunk("trainees/delete", async (id) => {
  await api.delete(`/trainees/${id}?_dependent=grades`);
  return id;
});

const traineesSlice = createSlice({
  name: "trainees",
  initialState: { list: [], status: "idle", error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTrainees.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchTrainees.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchTrainees.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(addTrainee.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(updateTrainee.fulfilled, (state, action) => {
        state.list = state.list.map((t) => (t.id === action.payload.id ? action.payload : t));
      })
      .addCase(deleteTrainee.fulfilled, (state, action) => {
        state.list = state.list.filter((t) => t.id !== action.payload);
      });
  },
});

export default traineesSlice.reducer;