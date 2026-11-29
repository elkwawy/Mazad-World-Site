import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "@/hooks/axiosInstance";
import Cookies from "js-cookie";
import { path } from "@/constant/paths";
import { showToast } from "@/utils/showToast";
import i18n from "@/languages/i18n";

// Seller self-service: register / login / profile / own auctions
// / own orders / create auction (as draft). Sellers have their own
// Sanctum guard and token, stored in a separate cookie so a seller
// session never collides with a client session.
export const sellerAuthHeaders = () => {
  const token = Cookies.get(path.sellerToken);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const errMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

export const fetchSellerMe = createAsyncThunk(
  "seller/fetchSellerMe",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("seller/me", {
        headers: sellerAuthHeaders(),
      });
      return response.data?.data ?? null;
    } catch (error) {
      return rejectWithValue(errMessage(error, "Seller profile not found!"));
    }
  },
  {
    // Round-2 fix (429 on rapid navigation): skip while a load
    // is in flight or the profile is already loaded; pass
    // { force: true } to refresh on demand.
    condition: (arg, { getState }) => {
      if (arg?.force) return true;
      const { sellerStatus } = getState().seller;
      return (
        sellerStatus !== "loading" &&
        sellerStatus !== "succeeded" &&
        sellerStatus !== "fulfilled"
      );
    },
  }
);

export const fetchSellerAuctions = createAsyncThunk(
  "seller/fetchSellerAuctions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("seller/auctions", {
        headers: sellerAuthHeaders(),
      });
      return response.data?.data ?? [];
    } catch (error) {
      return rejectWithValue(errMessage(error, "Seller auctions not found!"));
    }
  },
  {
    // Round-2 fix (429 on rapid navigation): skip while a load
    // is in flight or the auctions are already loaded; pass
    // { force: true } to refresh on demand. Creating a draft
    // prepends it to the store directly, so no refetch is needed.
    condition: (arg, { getState }) => {
      if (arg?.force) return true;
      const { auctionsStatus } = getState().seller;
      return (
        auctionsStatus !== "loading" &&
        auctionsStatus !== "succeeded" &&
        auctionsStatus !== "fulfilled"
      );
    },
  }
);

export const fetchSellerOrders = createAsyncThunk(
  "seller/fetchSellerOrders",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("seller/orders", {
        headers: sellerAuthHeaders(),
      });
      return response.data?.data ?? [];
    } catch (error) {
      return rejectWithValue(errMessage(error, "Seller orders not found!"));
    }
  },
  {
    // Round-2 fix (429 on rapid navigation): skip while a load
    // is in flight or the orders are already loaded; pass
    // { force: true } to refresh on demand.
    condition: (arg, { getState }) => {
      if (arg?.force) return true;
      const { ordersStatus } = getState().seller;
      return (
        ordersStatus !== "loading" &&
        ordersStatus !== "succeeded" &&
        ordersStatus !== "fulfilled"
      );
    },
  }
);

// Create an auction as a draft. Images are uploaded as files
// (multipart), so the body is FormData, not JSON.
export const createSellerAuction = createAsyncThunk(
  "seller/createSellerAuction",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("seller/auctions", formData, {
        headers: {
          ...sellerAuthHeaders(),
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data?.data ?? null;
    } catch (error) {
      const fieldErrors = error?.response?.data?.errors;
      const firstFieldError = fieldErrors
        ? Object.values(fieldErrors).flat()[0]
        : null;
      return rejectWithValue(
        firstFieldError || errMessage(error, "Could not create auction!")
      );
    }
  }
);

const sellerSlice = createSlice({
  name: "seller",
  initialState: {
    seller: null,
    sellerStatus: "idle",
    auctions: [],
    auctionsStatus: "idle",
    orders: [],
    ordersStatus: "idle",
    createStatus: "idle",
    error: null,
  },
  reducers: {
    setSeller: (state, action) => {
      state.seller = action.payload;
    },
    clearSeller: (state) => {
      state.seller = null;
      state.auctions = [];
      state.orders = [];
    },
    resetCreateStatus: (state) => {
      state.createStatus = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSellerMe.pending, (state) => {
        state.sellerStatus = "loading";
      })
      .addCase(fetchSellerMe.fulfilled, (state, action) => {
        state.sellerStatus = "succeeded";
        state.seller = action.payload;
      })
      .addCase(fetchSellerMe.rejected, (state, action) => {
        state.sellerStatus = "failed";
        state.error = action.payload;
      })
      .addCase(fetchSellerAuctions.pending, (state) => {
        state.auctionsStatus = "loading";
      })
      .addCase(fetchSellerAuctions.fulfilled, (state, action) => {
        state.auctionsStatus = "succeeded";
        state.auctions = action.payload ?? [];
      })
      .addCase(fetchSellerAuctions.rejected, (state, action) => {
        state.auctionsStatus = "failed";
        state.error = action.payload;
      })
      .addCase(fetchSellerOrders.pending, (state) => {
        state.ordersStatus = "loading";
      })
      .addCase(fetchSellerOrders.fulfilled, (state, action) => {
        state.ordersStatus = "succeeded";
        state.orders = action.payload ?? [];
      })
      .addCase(fetchSellerOrders.rejected, (state, action) => {
        state.ordersStatus = "failed";
        state.error = action.payload;
      })
      .addCase(createSellerAuction.pending, (state) => {
        state.createStatus = "loading";
      })
      .addCase(createSellerAuction.fulfilled, (state, action) => {
        state.createStatus = "succeeded";
        showToast("success", i18n.t("toasts.draftCreated"));
        if (action.payload) {
          state.auctions = [action.payload, ...(state.auctions ?? [])];
        }
      })
      .addCase(createSellerAuction.rejected, (state, action) => {
        state.createStatus = "failed";
        showToast("error", action.payload);
      });
  },
});

export const { setSeller, clearSeller, resetCreateStatus } =
  sellerSlice.actions;
export default sellerSlice.reducer;
