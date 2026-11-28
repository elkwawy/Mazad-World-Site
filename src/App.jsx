import { useEffect } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Navbar from "@/layouts/Navbar";
import LandingPage from "@/features/landingPage/LandingPage";
import SignUp from "@/features/auth/pages/SignUp";
import Login from "@/features/auth/pages/Login";
import VerifyOtp from "@/features/auth/pages/VerifyOtp";
import ForgotPassword from "@/features/auth/pages/ForgotPassword";
import ResetPassword from "@/features/auth/pages/ResetPassword";
import ContactUs from "@/features/contactUs/ContactUs";
import Footer from "@/layouts/Footer";
import CategoriesPage from "@/features/categories/CategoriesPage";

import AuctionsPage from "@/features/auctions/AuctionsPage";
import NotFound from "@/staticPages/NotFound";
import NewsDetails from "@/features/LatestNews/components/NewsDetails";
import AboutUs from "@/features/AboutUs/AboutUs";
import DealDetails from "@/components/DealDetails";
import { Toaster } from "react-hot-toast";
import RouteProgress from "@/components/RouteProgress";
import AuctionDetails from "./features/auctions/components/AuctionDetails";
import AuctionsCategory from "./features/categories/AuctionsCategory";
import AccountPage from "@/features/account/AccountPage";
import MyBidsPage from "@/features/account/MyBidsPage";
import MyOrdersPage from "@/features/account/MyOrdersPage";
import WatchlistPage from "@/features/account/WatchlistPage";
import NotificationsPage from "@/features/account/NotificationsPage";
import SellerRegister from "@/features/seller/SellerRegister";
import SellerLogin from "@/features/seller/SellerLogin";
import SellerDashboard from "@/features/seller/SellerDashboard";
import SellerForgotPassword from "@/features/seller/SellerForgotPassword";
import SellerResetPassword from "@/features/seller/SellerResetPassword";
import { fetchCategories } from "./features/categories/categoriesSlice";
import { fetchHero } from "./features/landingPage/heroSlice";
import { useDispatch, useSelector } from "react-redux";
function App() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const { status: statusCategories } = useSelector((state) => state.categories);
  const { status: statusHero } = useSelector((state) => state.hero);
  useEffect(() => {
    if (statusCategories === "idle") {
      dispatch(fetchCategories());
    }
    if (statusHero === "idle") {
      dispatch(fetchHero());
    }
  }, [dispatch, statusCategories, statusHero]);

  // A 401 from the API (expired token) clears the session and
  // sends the user to login instead of leaving a broken page.
  useEffect(() => {
    const onSessionExpired = () => navigate("/login");
    window.addEventListener("mazad:session-expired", onSessionExpired);
    return () =>
      window.removeEventListener("mazad:session-expired", onSessionExpired);
  }, [navigate]);

  return (
    <div className="App">
      <RouteProgress />
      <Toaster position="top-center" reverseOrder={false} />
      <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/newsDetails/:id" element={<NewsDetails />} />
        <Route path="/deal/:id" element={<DealDetails />} />
        <Route path="/auctions" element={<AuctionsPage />} />
        <Route path="/auction/:id" element={<AuctionDetails />} />

        <Route path="/categories/:id" element={<AuctionsCategory />} />
        <Route path="/contactUs" element={<ContactUs />} />
        <Route path="/aboutUs" element={<AboutUs />} />

        {/* Client account */}
        <Route path="/account" element={<AccountPage />} />
        <Route path="/my-bids" element={<MyBidsPage />} />
        <Route path="/my-orders" element={<MyOrdersPage />} />
        <Route path="/watchlist" element={<WatchlistPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />

        {/* Sellers */}
        <Route path="/seller/register" element={<SellerRegister />} />
        <Route path="/seller/login" element={<SellerLogin />} />
        <Route path="/seller/dashboard" element={<SellerDashboard />} />
        <Route
          path="/seller/forgot-password"
          element={<SellerForgotPassword />}
        />
        <Route
          path="/seller/reset-password"
          element={<SellerResetPassword />}
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;
