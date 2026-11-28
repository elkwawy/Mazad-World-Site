import { configureStore } from "@reduxjs/toolkit";
import categoriesSlice from "@/features/categories/categoriesSlice";
import auctionsSlice from "@/features/auctions/auctionsSlice";
import faqsSlice from "@/features/faqs/faqsSlice";
import sellersSlice from "@/features/sellers/sellersSlice";
import latestNewsSlice from "@/features/LatestNews/latestNewsSlice";
import heroSlice from "@/features/landingPage/heroSlice";
import accountSlice from "@/features/account/accountSlice";
import sellerSlice from "@/features/seller/sellerSlice";

// NOTE: there is deliberately no `user` reducer here. Auth is
// owned by ONE implementation only — the UserProvider context +
// useAuthHook (see F3-5). The old Redux userSlice and the
// customersSlice (entity deleted on the backend) were removed.
const store = configureStore({
  reducer: {
    categories: categoriesSlice,
    auctions: auctionsSlice,
    sellers: sellersSlice,
    latestNews: latestNewsSlice,
    faqs: faqsSlice,
    hero: heroSlice,
    account: accountSlice,
    seller: sellerSlice,
  },
});

export default store;
