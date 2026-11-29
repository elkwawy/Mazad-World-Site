import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "@/hooks/axiosInstance";
import { showToast } from "@/utils/showToast";
import i18n from "@/languages/i18n";

// All responses use the backend envelope {success, message, data,
// meta}: lists live in `data.data`, singles in `data.data` too.
// Every list is guarded with `?? []` so a missing payload can
// never crash a `.length` / `.map` / `.slice` downstream.

// Fetch auctions, optionally filtered/searched/paginated.
// params: { q, min_price, max_price, status, sort, ending_soon,
// categoryId, page, append } — append=true keeps the previous page
// (Load more); otherwise the list is replaced.
export const fetchAuctions = createAsyncThunk(
  "auctions/fetchAuctions",
  async (params = {}, { rejectWithValue }) => {
    try {
      const { append, ...query } = params;
      const response = await axiosInstance.get("v1/auctions/show", {
        params: query,
      });
      return {
        items: response.data?.data ?? [],
        meta: response.data?.meta ?? null,
        append: Boolean(append),
      };
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Auctions not found!"
      );
    }
  }
);

// Fetch one auction by id.
export const showSingleAuction = createAsyncThunk(
  "auctions/showSingleAuction",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `v1/auctions/showSingleAuction/${id}`
      );
      return response.data?.data ?? null;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Auction not found!"
      );
    }
  }
);

// Place a real bid: POST v1/auctions/Bidding/{id}/place-bid with
// { bid_amount }. The response is { bid, auction } inside data.
// Backend errors (422 too low, 403 unverified, 429 throttled)
// are surfaced verbatim instead of a generic message.
export const auctionNow = createAsyncThunk(
  "auctions/auctionNow",
  async ({ id, bid_amount }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        `v1/auctions/Bidding/${id}/place-bid`,
        { bid_amount }
      );
      return response.data?.data ?? {};
    } catch (error) {
      const status = error?.response?.status;
      const backendMessage = error?.response?.data?.message;
      // Surface the backend's own message verbatim (e.g. "This
      // auction has ended") — the old code mapped every 403 to
      // "verify your account", which was wrong for ended auctions.
      // The verify hint is only the fallback when the backend
      // gives no usable message.
      const detail =
        status === 429
          ? "Too many bids — please wait a moment and try again."
          : backendMessage ||
            (status === 403
              ? "Please verify your account before bidding."
              : "Failed to place bid!");
      return rejectWithValue(detail);
    }
  }
);

// Similar auctions for the details page (public endpoint).
export const fetchSimilarAuctions = createAsyncThunk(
  "auctions/fetchSimilarAuctions",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `site/auctions/${id}/similar`
      );
      return response.data?.data ?? [];
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Similar auctions not found!"
      );
    }
  }
);

// "Recommended for you" for a logged-in client.
export const fetchRecommendedAuctions = createAsyncThunk(
  "auctions/fetchRecommendedAuctions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("site/recommended");
      return response.data?.data ?? [];
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Recommendations not found!"
      );
    }
  },
  {
    // Round-2 fix (429 on rapid navigation): skip while a load
    // is in flight or the recommendations are already loaded;
    // pass { force: true } to refresh on demand.
    condition: (arg, { getState }) => {
      if (arg?.force) return true;
      const { recommendedStatus } = getState().auctions;
      return (
        recommendedStatus !== "loading" &&
        recommendedStatus !== "succeeded" &&
        recommendedStatus !== "fulfilled"
      );
    },
  }
);

// Toggle the watchlist flag of one auction in the loaded lists.
const applyWatchFlag = (state, auctionId, watched) => {
  const apply = (list) => {
    const item = (list ?? []).find((a) => a.id === Number(auctionId));
    if (item) item.is_watched = watched;
  };
  apply(state.auctions);
  apply(state.similarAuctions);
  apply(state.recommendedAuctions);
  if (state.singleAuction?.id === Number(auctionId)) {
    state.singleAuction.is_watched = watched;
  }
};

const auctionsSlice = createSlice({
  name: "auctions",
  initialState: {
    auctions: [],
    meta: null,
    status: "idle", // idle | loading | fulfilled | failed
    error: null,
    singleAuction: null,
    singleStatus: "idle",
    singleError: null,
    bidStatus: "idle",
    bidError: null,
    similarAuctions: [],
    similarStatus: "idle",
    recommendedAuctions: [],
    recommendedStatus: "idle",
  },
  reducers: {
    setWatchFlag: (state, action) => {
      applyWatchFlag(state, action.payload.id, action.payload.watched);
    },
    resetBidStatus: (state) => {
      state.bidStatus = "idle";
      state.bidError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // All auctions
      .addCase(fetchAuctions.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchAuctions.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.auctions = action.payload.append
          ? [...(state.auctions ?? []), ...(action.payload.items ?? [])]
          : (action.payload.items ?? []);
        state.meta = action.payload.meta;
      })
      .addCase(fetchAuctions.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // One auction
      .addCase(showSingleAuction.pending, (state) => {
        state.singleStatus = "loading";
      })
      .addCase(showSingleAuction.fulfilled, (state, action) => {
        state.singleStatus = "succeeded";
        state.singleAuction = action.payload;
      })
      .addCase(showSingleAuction.rejected, (state, action) => {
        state.singleStatus = "failed";
        state.singleError = action.payload;
      })

      // Placing a bid
      .addCase(auctionNow.pending, (state) => {
        state.bidStatus = "loading";
        state.bidError = null;
      })
      .addCase(auctionNow.fulfilled, (state, action) => {
        state.bidStatus = "succeeded";
        showToast("success", i18n.t("toasts.bidPlaced"));
        if (action.payload?.auction) {
          state.singleAuction = action.payload.auction;
        }
      })
      .addCase(auctionNow.rejected, (state, action) => {
        state.bidStatus = "failed";
        state.bidError = action.payload;
        showToast("error", action.payload);
      })

      // Similar auctions
      .addCase(fetchSimilarAuctions.pending, (state) => {
        state.similarStatus = "loading";
      })
      .addCase(fetchSimilarAuctions.fulfilled, (state, action) => {
        state.similarStatus = "succeeded";
        state.similarAuctions = action.payload ?? [];
      })
      .addCase(fetchSimilarAuctions.rejected, (state) => {
        state.similarStatus = "failed";
        state.similarAuctions = [];
      })

      // Recommended auctions
      .addCase(fetchRecommendedAuctions.pending, (state) => {
        state.recommendedStatus = "loading";
      })
      .addCase(fetchRecommendedAuctions.fulfilled, (state, action) => {
        state.recommendedStatus = "succeeded";
        state.recommendedAuctions = action.payload ?? [];
      })
      .addCase(fetchRecommendedAuctions.rejected, (state) => {
        state.recommendedStatus = "failed";
        state.recommendedAuctions = [];
      });
  },
});

export const { setWatchFlag, resetBidStatus } = auctionsSlice.actions;
export default auctionsSlice.reducer;
