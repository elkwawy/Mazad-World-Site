import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import {
  addToWatchlist,
  removeFromWatchlist,
} from "@/features/account/accountSlice";
import { showToast } from "@/utils/showToast";
import useAuthHook from "@/features/auth/hooks/useAuthHook";
import useLocalization from "@/hooks/useLocalization";

// Heart toggle for the watchlist. Unauthenticated users are sent
// to login; unverified clients get the backend's 403 surfaced.
const WatchButton = ({ auctionId, watched, className = "" }) => {
  const { t } = useLocalization();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthHook();
  const [busy, setBusy] = useState(false);

  const toggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      showToast("error", t("toasts.signInWatchlist"));
      navigate("/login");
      return;
    }
    setBusy(true);
    try {
      if (watched) {
        await dispatch(removeFromWatchlist(auctionId)).unwrap();
      } else {
        await dispatch(addToWatchlist(auctionId)).unwrap();
      }
    } catch {
      // The slice already toasts the backend error.
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-label={watched ? t("watchlist.remove") : t("watchlist.add")}
      title={watched ? t("watchlist.remove") : t("watchlist.add")}
      className={`flex items-center justify-center w-9 h-9 rounded-full bg-white shadow hover:scale-105 transition disabled:opacity-50 ${className}`}
    >
      {watched ? (
        <FaHeart className="text-red-500" />
      ) : (
        <FaRegHeart className="text-gray-600" />
      )}
    </button>
  );
};

export default WatchButton;
