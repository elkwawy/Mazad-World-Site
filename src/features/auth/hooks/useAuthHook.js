import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { UserContext } from "@/context/UserProvider";
import { cookieOptions } from "@/utils/cookieOptions";
import { path } from "@/constant/paths";
import axiosInstance from "@/hooks/axiosInstance";
import { showToast } from "@/utils/showToast";
import useLocalization from "@/hooks/useLocalization";

// THE single auth implementation for clients (F3-5). The old
// parallel Redux userSlice + useAuth hook were deleted.
// The backend envelope is {success, message, data, meta} and the
// login payload is data.data = { user, token } — never
// response.data.token. Registration returns NO token at all: it
// returns 201 + an OTP message, so signup navigates to the OTP
// screen instead of pretending the user is logged in.
const useAuthHook = () => {
  const { t } = useLocalization();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { user, setUser } = useContext(UserContext);

  const saveSession = (payload) => {
    const accessToken = payload?.token;
    const userData = payload?.user;
    if (!accessToken || !userData) {
      throw new Error("Invalid token received!");
    }
    Cookies.set(path.token, accessToken, cookieOptions);
    setUser(userData);
  };

  const clearSession = () => {
    Cookies.remove(path.token);
    Cookies.remove(path.user);
    setUser(null);
  };

  const handleLogin = async (values) => {
    setLoading(true);
    try {
      const response = await axiosInstance.post("site/login", values);
      saveSession(response.data?.data);
      showToast("success", t("toasts.loginSuccess"));
      navigate(`/`);
      return true;
    } catch (error) {
      const status = error?.response?.status;
      const errorMessage =
        error?.response?.data?.message || t("toasts.unexpectedError");
      showToast("error", errorMessage);
      // Unverified accounts must verify first — send them to OTP.
      if (status === 403) {
        navigate(`/verify-otp?email=${encodeURIComponent(values.email)}`);
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Registration only creates the account and sends the OTP.
  // Returns the email so the caller can go to the OTP screen.
  const handleSignup = async (values) => {
    setLoading(true);
    try {
      await axiosInstance.post("site/register", values);
      showToast(
        "success",
        t("toasts.accountCreated")
      );
      navigate(`/verify-otp?email=${encodeURIComponent(values.email)}`);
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

  const handleVerifyOtp = async ({ email, otp }) => {
    setLoading(true);
    try {
      const response = await axiosInstance.post("site/verify-otp", {
        email,
        otp,
      });
      saveSession(response.data?.data);
      showToast("success", t("toasts.accountVerified"));
      navigate(`/`);
      return true;
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message || t("toasts.invalidOtp");
      showToast("error", errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async (email) => {
    try {
      const response = await axiosInstance.post("site/resend-otp", {
        email,
      });
      showToast(
        "success",
        response.data?.message || t("toasts.codeResent")
      );
      return true;
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message || t("toasts.resendFailed");
      showToast("error", errorMessage);
      return false;
    }
  };

  const handleForgotPassword = async (email) => {
    setLoading(true);
    try {
      const response = await axiosInstance.post("site/forgot-password", {
        email,
      });
      showToast(
        "success",
        response.data?.message ||
          t("toasts.forgotSent")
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

  // Reset password routes by actor type (D5/V1 fix). The reset
  // email carries ?type=admin|client|seller and the token is
  // broker-scoped — an admin token only validates on the users
  // broker, so posting it to site/reset-password always 400s
  // ("Invalid or expired reset token"). The seller page already
  // had its own endpoint; the shared page now branches the same
  // way. Admins log in on the dashboard (a different app), so a
  // successful admin reset does NOT navigate to the client login
  // — the page shows its own success panel instead.
  const RESET_ENDPOINTS = {
    admin: "reset-password",
    seller: "seller/reset-password",
    client: "site/reset-password",
  };

  const handleResetPassword = async (values, type = "client") => {
    const endpoint = RESET_ENDPOINTS[type] || RESET_ENDPOINTS.client;
    setLoading(true);
    try {
      await axiosInstance.post(endpoint, values);
      showToast("success", t("toasts.passwordResetSuccess"));
      if (type === "seller") navigate(`/seller/login`);
      else if (type !== "admin") navigate(`/login`);
      return true;
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message || t("toasts.resetFailed");
      showToast("error", errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Logout revokes the token on the server (POST /site/logout),
  // then clears the local session.
  const handleLogout = async () => {
    try {
      await axiosInstance.post("site/logout");
    } catch {
      // Even if the server call fails (token already expired),
      // the local session must still be cleared.
    }
    clearSession();
    navigate(`/`);
    showToast("success", t("toasts.logoutSuccess"));
  };

  const handleLogoutAll = async () => {
    try {
      await axiosInstance.post("site/logout-all");
    } catch {
      // Same rule as handleLogout: clear locally regardless.
    }
    clearSession();
    navigate(`/`);
    showToast("success", t("toasts.logoutAllSuccess"));
  };

  const isAuthenticated = Boolean(Cookies.get(path.token) || user);

  return {
    handleLogin,
    handleSignup,
    handleVerifyOtp,
    handleResendOtp,
    handleForgotPassword,
    handleResetPassword,
    handleLogout,
    handleLogoutAll,
    loading,
    user,
    isAuthenticated,
  };
};

export default useAuthHook;
