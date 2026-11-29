import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "@/hooks/axiosInstance";

export const fetchLatestNews = createAsyncThunk(
  "latestNews/fetchLatestNews",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("v1/LatestNews");
      return response.data?.data ?? [];
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message || "Latest News not found!";
      return rejectWithValue(errorMessage);
    }
  },
  {
    // Round-2 fix (429 on rapid navigation): skip while a load
    // is in flight or the news is already loaded; pass
    // { force: true } to refresh on demand.
    condition: (arg, { getState }) => {
      if (arg?.force) return true;
      const { status } = getState().latestNews;
      return (
        status !== "loading" &&
        status !== "succeeded" &&
        status !== "fulfilled"
      );
    },
  }
);

// One news item by id (for direct links / page refresh).
export const fetchSingleNews = createAsyncThunk(
  "latestNews/fetchSingleNews",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`v1/LatestNews/show/${id}`);
      return response.data?.data ?? null;
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message || "News not found!";
      return rejectWithValue(errorMessage);
    }
  }
);

const latestNewsSlice = createSlice({
  name: "latestNews",
  initialState: {
    latestNews: [],
    status: "idle", // idle | loading | fulfilled | failed
    error: null,
    singleNews: null,
    singleStatus: "idle",
    singleError: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLatestNews.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchLatestNews.fulfilled, (state, action) => {
        state.status = "fulfilled";
        state.latestNews = action.payload ?? [];
      })
      .addCase(fetchLatestNews.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchSingleNews.pending, (state) => {
        state.singleStatus = "loading";
        state.singleNews = null;
      })
      .addCase(fetchSingleNews.fulfilled, (state, action) => {
        state.singleStatus = "fulfilled";
        state.singleNews = action.payload;
      })
      .addCase(fetchSingleNews.rejected, (state, action) => {
        state.singleStatus = "failed";
        state.singleError = action.payload;
      });
  },
});

export default latestNewsSlice.reducer;
