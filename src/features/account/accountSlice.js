import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "@/hooks/axiosInstance";
import { showToast } from "@/utils/showToast";

// The authenticated client's own data: profile, bids, orders,
// watchlist, notifications, auto-bids and price alerts.
// All of these live under /site/* with the auth:site guard.

const unwrapList = (response) => ({
  items: response.data?.data ?? [],
  meta: response.data?.meta ?? null,
});

const errMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

export const fetchMyProfile = createAsyncThunk(
  "account/fetchMyProfile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("site/me");
      return response.data?.data ?? null;
    } catch (error) {
      return rejectWithValue(errMessage(error, "Profile not found!"));
    }
  }
);

export const updateMyProfile = createAsyncThunk(
  "account/updateMyProfile",
  async ({ name }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch("site/me", { name });
      return response.data?.data ?? null;
    } catch (error) {
      return rejectWithValue(errMessage(error, "Could not update profile!"));
    }
  }
);

export const fetchMyBids = createAsyncThunk(
  "account/fetchMyBids",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("site/my-bids");
      return unwrapList(response);
    } catch (error) {
      return rejectWithValue(errMessage(error, "My bids not found!"));
    }
  }
);

export const fetchMyOrders = createAsyncThunk(
  "account/fetchMyOrders",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("site/orders");
      return unwrapList(response);
    } catch (error) {
      return rejectWithValue(errMessage(error, "Orders not found!"));
    }
  }
);

export const confirmOrderPayment = createAsyncThunk(
  "account/confirmOrderPayment",
  async ({ id, payment_reference }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        `site/orders/${id}/confirm-payment`,
        { payment_reference }
      );
      return response.data?.data ?? null;
    } catch (error) {
      return rejectWithValue(
        errMessage(error, "Could not confirm payment!")
      );
    }
  }
);

export const fetchWatchlist = createAsyncThunk(
  "account/fetchWatchlist",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("site/watchlist");
      return unwrapList(response);
    } catch (error) {
      return rejectWithValue(errMessage(error, "Watchlist not found!"));
    }
  }
);

export const addToWatchlist = createAsyncThunk(
  "account/addToWatchlist",
  async (auctionId, { rejectWithValue, dispatch }) => {
    try {
      await axiosInstance.post(`site/watchlist/${auctionId}`);
      dispatch({ type: "auctions/setWatchFlag", payload: { id: auctionId, watched: true } });
      return auctionId;
    } catch (error) {
      return rejectWithValue(errMessage(error, "Could not add to watchlist!"));
    }
  }
);

export const removeFromWatchlist = createAsyncThunk(
  "account/removeFromWatchlist",
  async (auctionId, { rejectWithValue, dispatch }) => {
    try {
      await axiosInstance.delete(`site/watchlist/${auctionId}`);
      dispatch({ type: "auctions/setWatchFlag", payload: { id: auctionId, watched: false } });
      return auctionId;
    } catch (error) {
      return rejectWithValue(
        errMessage(error, "Could not remove from watchlist!")
      );
    }
  }
);

export const fetchNotifications = createAsyncThunk(
  "account/fetchNotifications",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("site/notifications");
      return unwrapList(response);
    } catch (error) {
      return rejectWithValue(
        errMessage(error, "Notifications not found!")
      );
    }
  }
);

export const markNotificationRead = createAsyncThunk(
  "account/markNotificationRead",
  async (id, { rejectWithValue }) => {
    try {
      await axiosInstance.post(`site/notifications/${id}/read`);
      return id;
    } catch (error) {
      return rejectWithValue(
        errMessage(error, "Could not mark notification as read!")
      );
    }
  }
);

export const markAllNotificationsRead = createAsyncThunk(
  "account/markAllNotificationsRead",
  async (_, { rejectWithValue }) => {
    try {
      await axiosInstance.post("site/notifications/read-all");
      return true;
    } catch (error) {
      return rejectWithValue(
        errMessage(error, "Could not mark notifications as read!")
      );
    }
  }
);

export const fetchAutoBids = createAsyncThunk(
  "account/fetchAutoBids",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("site/auto-bids");
      return unwrapList(response);
    } catch (error) {
      return rejectWithValue(errMessage(error, "Auto-bids not found!"));
    }
  }
);

export const setAutoBid = createAsyncThunk(
  "account/setAutoBid",
  async ({ auction_id, max_amount }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("site/auto-bids", {
        auction_id,
        max_amount,
      });
      return response.data?.data ?? null;
    } catch (error) {
      return rejectWithValue(errMessage(error, "Could not set auto-bid!"));
    }
  }
);

export const cancelAutoBid = createAsyncThunk(
  "account/cancelAutoBid",
  async (auctionId, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`site/auto-bids/${auctionId}`);
      return auctionId;
    } catch (error) {
      return rejectWithValue(errMessage(error, "Could not cancel auto-bid!"));
    }
  }
);

export const fetchPriceAlerts = createAsyncThunk(
  "account/fetchPriceAlerts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("site/price-alerts");
      return unwrapList(response);
    } catch (error) {
      return rejectWithValue(
        errMessage(error, "Price alerts not found!")
      );
    }
  }
);

export const createPriceAlert = createAsyncThunk(
  "account/createPriceAlert",
  async (values, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("site/price-alerts", values);
      return response.data?.data ?? null;
    } catch (error) {
      return rejectWithValue(
        errMessage(error, "Could not create price alert!")
      );
    }
  }
);

export const deletePriceAlert = createAsyncThunk(
  "account/deletePriceAlert",
  async (id, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`site/price-alerts/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(
        errMessage(error, "Could not delete price alert!")
      );
    }
  }
);

const accountSlice = createSlice({
  name: "account",
  initialState: {
    profile: null,
    profileStatus: "idle",
    myBids: [],
    myBidsStatus: "idle",
    myOrders: [],
    myOrdersStatus: "idle",
    watchlist: [],
    watchlistStatus: "idle",
    notifications: [],
    notificationsStatus: "idle",
    autoBids: [],
    autoBidsStatus: "idle",
    priceAlerts: [],
    priceAlertsStatus: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyProfile.pending, (state) => {
        state.profileStatus = "loading";
      })
      .addCase(fetchMyProfile.fulfilled, (state, action) => {
        state.profileStatus = "succeeded";
        state.profile = action.payload;
      })
      .addCase(fetchMyProfile.rejected, (state, action) => {
        state.profileStatus = "failed";
        state.error = action.payload;
      })
      .addCase(updateMyProfile.fulfilled, (state, action) => {
        if (action.payload) state.profile = action.payload;
        showToast("success", "Profile updated successfully!");
      })
      .addCase(updateMyProfile.rejected, (state, action) => {
        showToast("error", action.payload);
      })
      .addCase(fetchMyBids.pending, (state) => {
        state.myBidsStatus = "loading";
      })
      .addCase(fetchMyBids.fulfilled, (state, action) => {
        state.myBidsStatus = "succeeded";
        state.myBids = action.payload.items ?? [];
      })
      .addCase(fetchMyBids.rejected, (state, action) => {
        state.myBidsStatus = "failed";
        state.error = action.payload;
      })
      .addCase(fetchMyOrders.pending, (state) => {
        state.myOrdersStatus = "loading";
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.myOrdersStatus = "succeeded";
        state.myOrders = action.payload.items ?? [];
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.myOrdersStatus = "failed";
        state.error = action.payload;
      })
      .addCase(confirmOrderPayment.fulfilled, (state, action) => {
        showToast("success", "Payment confirmation submitted!");
        if (action.payload) {
          state.myOrders = (state.myOrders ?? []).map((o) =>
            o.id === action.payload.id ? action.payload : o
          );
        }
      })
      .addCase(confirmOrderPayment.rejected, (state, action) => {
        showToast("error", action.payload);
      })
      .addCase(fetchWatchlist.pending, (state) => {
        state.watchlistStatus = "loading";
      })
      .addCase(fetchWatchlist.fulfilled, (state, action) => {
        state.watchlistStatus = "succeeded";
        state.watchlist = action.payload.items ?? [];
      })
      .addCase(fetchWatchlist.rejected, (state, action) => {
        state.watchlistStatus = "failed";
        state.error = action.payload;
      })
      .addCase(addToWatchlist.fulfilled, (state, action) => {
        showToast("success", "Added to watchlist!");
        // The list itself is refreshed by the page; keep the
        // flag update (via auctions/setWatchFlag) as the source.
        state.watchlist = state.watchlist ?? [];
        void action;
      })
      .addCase(addToWatchlist.rejected, (state, action) => {
        showToast("error", action.payload);
      })
      .addCase(removeFromWatchlist.fulfilled, (state, action) => {
        showToast("success", "Removed from watchlist!");
        state.watchlist = (state.watchlist ?? []).filter(
          (a) => a.id !== Number(action.payload)
        );
      })
      .addCase(removeFromWatchlist.rejected, (state, action) => {
        showToast("error", action.payload);
      })
      .addCase(fetchNotifications.pending, (state) => {
        state.notificationsStatus = "loading";
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.notificationsStatus = "succeeded";
        state.notifications = action.payload.items ?? [];
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.notificationsStatus = "failed";
        state.error = action.payload;
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        state.notifications = (state.notifications ?? []).map((n) =>
          n.id === action.payload
            ? { ...n, read_at: new Date().toISOString() }
            : n
        );
      })
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        state.notifications = (state.notifications ?? []).map((n) => ({
          ...n,
          read_at: n.read_at || new Date().toISOString(),
        }));
      })
      .addCase(fetchAutoBids.pending, (state) => {
        state.autoBidsStatus = "loading";
      })
      .addCase(fetchAutoBids.fulfilled, (state, action) => {
        state.autoBidsStatus = "succeeded";
        state.autoBids = action.payload.items ?? [];
      })
      .addCase(fetchAutoBids.rejected, (state, action) => {
        state.autoBidsStatus = "failed";
        state.error = action.payload;
      })
      .addCase(setAutoBid.fulfilled, (state, action) => {
        showToast("success", "Auto-bid saved!");
        if (action.payload) {
          const rest = (state.autoBids ?? []).filter(
            (a) => a.auction_id !== action.payload.auction_id
          );
          state.autoBids = [...rest, action.payload];
        }
      })
      .addCase(setAutoBid.rejected, (state, action) => {
        showToast("error", action.payload);
      })
      .addCase(cancelAutoBid.fulfilled, (state, action) => {
        showToast("success", "Auto-bid cancelled!");
        state.autoBids = (state.autoBids ?? []).filter(
          (a) => a.auction_id !== Number(action.payload)
        );
      })
      .addCase(cancelAutoBid.rejected, (state, action) => {
        showToast("error", action.payload);
      })
      .addCase(fetchPriceAlerts.pending, (state) => {
        state.priceAlertsStatus = "loading";
      })
      .addCase(fetchPriceAlerts.fulfilled, (state, action) => {
        state.priceAlertsStatus = "succeeded";
        state.priceAlerts = action.payload.items ?? [];
      })
      .addCase(fetchPriceAlerts.rejected, (state, action) => {
        state.priceAlertsStatus = "failed";
        state.error = action.payload;
      })
      .addCase(createPriceAlert.fulfilled, (state, action) => {
        showToast("success", "Price alert created!");
        if (action.payload) {
          state.priceAlerts = [action.payload, ...(state.priceAlerts ?? [])];
        }
      })
      .addCase(createPriceAlert.rejected, (state, action) => {
        showToast("error", action.payload);
      })
      .addCase(deletePriceAlert.fulfilled, (state, action) => {
        showToast("success", "Price alert deleted!");
        state.priceAlerts = (state.priceAlerts ?? []).filter(
          (a) => a.id !== action.payload
        );
      })
      .addCase(deletePriceAlert.rejected, (state, action) => {
        showToast("error", action.payload);
      });
  },
});

export default accountSlice.reducer;
