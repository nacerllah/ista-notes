import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchModules = createAsyncThunk("modules/fetch", async () => {
  const res = await api.get("/modules");
  return res.data;
});

export const addModule = createAsyncThunk("modules/add", async (unModule) => {
  const res = await api.post("/modules", unModule);
  return res.data;
});

export const updateModule = createAsyncThunk("modules/update", async (unModule) => {
  const res = await api.put(`/modules/${unModule.id}`, unModule);
  return res.data;
});

export const deleteModule = createAsyncThunk("modules/delete", async (id) => {
  await api.delete(`/modules/${id}`);
  return id;
});

const modulesSlice = createSlice({
  name: "modules",
  initialState: { list: [], status: "idle", error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchModules.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchModules.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchModules.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(addModule.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(updateModule.fulfilled, (state, action) => {
        state.list = state.list.map((m) => (m.id === action.payload.id ? action.payload : m));
      })
      .addCase(deleteModule.fulfilled, (state, action) => {
        state.list = state.list.filter((m) => m.id !== action.payload);
      });
  },
});

export default modulesSlice.reducer;