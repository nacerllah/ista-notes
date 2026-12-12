import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchTrainees = createAsyncThunk("trainees/fetch", async () => {
  const res = await api.get("/trainees");
  return res.data;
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
      });
  },
});

export default traineesSlice.reducer;