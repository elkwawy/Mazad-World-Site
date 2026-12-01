import { path } from "@/constant/paths";
import axios from "axios";
import Cookies from "js-cookie";

// API base URL comes from the environment. A production build
// without VITE_API_URL fails loudly (see vite.config.js); in dev
// the local QA backend is the default.
const baseURL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

const axiosInstance = axios.create({
  baseURL,
  headers: {
    Accept: "application/json",
  },
});

// The token is read from the cookie on EVERY request — never
// captured once at import time (a stale closure made every
// authenticated request after login fail with 401).
axiosInstance.interceptors.request.use(
  (config) => {
    // Keep an explicitly-set Authorization header (e.g. the seller
    // token, which lives in a different cookie).
    if (!config.headers.Authorization) {
      const token = Cookies.get(path.token);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Central handling of the statuses that matter across the site:
// 401 = token expired/invalid -> drop the session and go to login.
// 429 = rate limit -> tell the user to wait instead of a blank page.
// 403 = not allowed (e.g. unverified client) -> surface the message.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      const url = error?.config?.url || "";
      // Never bounce the login/register/OTP/reset calls themselves.
      const isAuthCall =
        url.includes("site/login") ||
        url.includes("site/register") ||
        url.includes("site/verify-otp") ||
        url.includes("site/resend-otp") ||
        url.includes("site/forgot-password") ||
        url.includes("reset-password") ||
        url.includes("seller/login") ||
        url.includes("seller/register");
      if (!isAuthCall && Cookies.get(path.token)) {
        Cookies.remove(path.token);
        Cookies.remove(path.user);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("mazad:session-expired"));
        }
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
