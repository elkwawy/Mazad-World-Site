import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { cookieOptions } from "@/utils/cookieOptions";
import { path } from "@/constant/paths";
import axiosInstance from "@/hooks/axiosInstance";
import { showToast } from "@/utils/showToast";
import useLocalization from "@/hooks/useLocalization";
import { useDispatch } from "react-redux";
import { setSeller, clearSeller } from "@/features/seller/sellerSlice";

// Seller auth (separate guard + token from the client one).
// Registering creates a PENDING seller — an admin must approve
// the account before the seller can create auctions. A pending
// seller may still log in and see their own status.
const useSellerAuth = () => {
  const { t } = useLocalization();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  const saveSession = (payload) => {
    const accessToken = payload?.token;
    const sellerData = payload?.user;
    if (!accessToken || !sellerData) {
      throw new Error("Invalid token received!");
    }
    Cookies.set(path.sellerToken, accessToken, cookieOptions);
    Cookies.set(path.sellerUser, JSON.stringify(sellerData), cookieOptions);
    dispatch(setSeller(sellerData));
  };

  const clearSession = () => {
    Cookies.remove(path.sellerToken);
    Cookies.remove(path.sellerUser);
    dispatch(clearSeller());
  };

  const handleSellerRegister = async (values) => {
    setLoading(true);
    try {
      const response = await axiosInstance.post("seller/register", values);
      showToast(
        "success",
        response.data?.message || t("toasts.sellerRegistered")
      );
      navigate(`/seller/login`);
      return true;
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message || t("toasts.unexpectedError");
      showToast("error", errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleSellerLogin = async (values) => {
    setLoading(true);
    try {
      const response = await axiosInstance.post("seller/login", values);
      saveSession(response.data?.data);
      showToast("success", t("toasts.loginSuccess"));
      navigate(`/seller/dashboard`);
      return true;
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message || t("toasts.unexpectedError");
      showToast("error", errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleSellerLogout = async () => {
    try {
      const token = Cookies.get(path.sellerToken);
      await axiosInstance.post(
        "seller/logout",
        {},
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
    } catch {
      // Clear locally regardless.
    }
    clearSession();
    navigate(`/seller/login`);
    showToast("success", t("toasts.logoutSuccess"));
  };

  const handleSellerForgotPassword = async (email) => {
    setLoading(true);
    try {
      const response = await axiosInstance.post("seller/forgot-password", {
        email,
      });
      showToast(
        "success",
        response.data?.message || t("toasts.forgotSent")
      );
      return true;
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message || t("toasts.unexpectedError");
      showToast("error", errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleSellerResetPassword = async (values) => {
    setLoading(true);
    try {
      await axiosInstance.post("seller/reset-password", values);
      showToast(
        "success",
        t("toasts.passwordResetSuccess")
      );
      navigate(`/seller/login`);
      return true;
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message ||
        t("toasts.resetFailed");
      showToast("error", errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const isSellerAuthenticated = Boolean(Cookies.get(path.sellerToken));

  return {
    handleSellerRegister,
    handleSellerLogin,
    handleSellerLogout,
    handleSellerForgotPassword,
    handleSellerResetPassword,
    loading,
    isSellerAuthenticated,
  };
};

export default useSellerAuth;
