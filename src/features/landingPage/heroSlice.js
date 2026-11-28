import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "@/hooks/axiosInstance";

// The Hero section managed from the admin dashboard.
// GET v1/hero-section/show returns a paginated list; the newest
// row is the active hero. Fields: logo, best_auctions (ids),
// categories (ids), navbar_links, contact_numbers.
export const fetchHero = createAsyncThunk(
  "hero/fetchHero",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("v1/hero-section/show");
      const rows = response.data?.data ?? [];
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Hero section not found!"
      );
    }
  }
);

const heroSlice = createSlice({
  name: "hero",
  initialState: {
    hero: null,
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHero.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchHero.fulfilled, (state, action) => {
        state.status = "fulfilled";
        state.hero = action.payload;
      })
      .addCase(fetchHero.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export default heroSlice.reducer;
