import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchGroups = createAsyncThunk("groups/fetch", async () => {
  const res = await api.get("/groups");
  return res.data;
});

export const addGroup = createAsyncThunk("groups/add", async (groupe) => {
  const res = await api.post("/groups", groupe);
  return res.data;
});

export const updateGroup = createAsyncThunk("groups/update", async (groupe) => {
  const res = await api.put(`/groups/${groupe.id}`, groupe);
  return res.data;
});

export const deleteGroup = createAsyncThunk("groups/delete", async (id) => {
  await api.delete(`/groups/${id}`);
  return id;
});

const groupsSlice = createSlice({
  name: "groups",
  initialState: { list: [], status: "idle", error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGroups.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchGroups.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchGroups.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(addGroup.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(updateGroup.fulfilled, (state, action) => {
        state.list = state.list.map((g) => (g.id === action.payload.id ? action.payload : g));
      })
      .addCase(deleteGroup.fulfilled, (state, action) => {
        state.list = state.list.filter((g) => g.id !== action.payload);
      });
  },
});

export default groupsSlice.reducer;