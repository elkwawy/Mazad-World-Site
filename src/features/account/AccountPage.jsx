import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  fetchMyProfile,
  updateMyProfile,
  fetchAutoBids,
  cancelAutoBid,
  fetchPriceAlerts,
  createPriceAlert,
  deletePriceAlert,
} from "./accountSlice";
import { fetchMyBids, fetchMyOrders } from "./accountSlice";
import RequireLogin from "./RequireLogin";
import PageLoader from "@/components/PageLoader";
import useAuthHook from "@/features/auth/hooks/useAuthHook";
import { formatPrice, formatDate } from "@/utils/formatters";
import { useFormik } from "formik";
import * as Yup from "yup";
import InputForm from "@/components/helpers/InputForm";
import ButtonForm from "@/components/helpers/ButtonForm";

// "My account": profile (GET/PATCH /site/me — name only; the
// email is the login identity and cannot be changed here),
// plus the client's auto-bids and price alerts.
const AccountPage = () => {
  const { isAuthenticated, user } = useAuthHook();
  const dispatch = useDispatch();
  const { profile, profileStatus, autoBids, priceAlerts } = useSelector(
    (state) => state.account
  );
  const { categories } = useSelector((state) => state.categories);
  const [alertForm, setAlertForm] = useState({
    category_id: "",
    keyword: "",
    max_price: "",
  });

  useEffect(() => {
    if (!isAuthenticated) return;
    dispatch(fetchMyProfile());
    dispatch(fetchAutoBids());
    dispatch(fetchPriceAlerts());
    dispatch(fetchMyBids());
    dispatch(fetchMyOrders());
  }, [dispatch, isAuthenticated]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: { name: profile?.name || user?.name || "" },
    validationSchema: Yup.object({
      name: Yup.string().required("Name is required"),
    }),
    onSubmit: async (values) => {
      await dispatch(updateMyProfile(values));
    },
  });

  if (!isAuthenticated) return <RequireLogin title="My Account" />;

  const createAlert = async (e) => {
    e.preventDefault();
    const max = Number(alertForm.max_price);
    if (!max || max <= 0) return;
    const payload = { max_price: max };
    if (alertForm.category_id) payload.category_id = Number(alertForm.category_id);
    if (alertForm.keyword.trim()) payload.keyword = alertForm.keyword.trim();
    if (!payload.category_id && !payload.keyword) return;
    await dispatch(createPriceAlert(payload));
    setAlertForm({ category_id: "", keyword: "", max_price: "" });
  };

  return (
    <div className="containerAK py-7 min-h-screen">
      <h1 className="text-4xl font-bold text-center mb-7">My Account</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Profile</h2>
          {profileStatus === "loading" || profileStatus === "idle" ? (
            <PageLoader text="Loading your profile…" />
          ) : (
            <form
              onSubmit={formik.handleSubmit}
              className="flex flex-col gap-3"
            >
              <InputForm
                labelName="Name"
                type="text"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                condition={formik.errors.name && formik.touched.name}
                errorMessage={formik.errors.name}
                placeholder="Your name"
              />
              <p className="text-sm text-gray-600">
                Email: <span className="font-medium">{profile?.email || user?.email}</span>
              </p>
              <p className="text-sm text-gray-600">
                Account:{" "}
                {profile?.is_verified ?? user?.is_verified ? (
                  <span className="text-green-600 font-medium">Verified</span>
                ) : (
                  <span className="text-amber-600 font-medium">
                    Not verified —{" "}
                    <Link
                      to={`/verify-otp?email=${encodeURIComponent(profile?.email || user?.email || "")}`}
                      className="underline"
                    >
                      verify now
                    </Link>
                  </span>
                )}
              </p>
              <p className="text-sm text-gray-600">
                Member since: {formatDate(profile?.created_at)}
              </p>
              <ButtonForm title="Save" type="submit" />
            </form>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/my-bids"
              className="bg-secondary/10 text-secondary px-4 py-2 rounded-full text-sm hover:bg-secondary hover:text-white transition-colors"
            >
              My Bids
            </Link>
            <Link
              to="/my-orders"
              className="bg-secondary/10 text-secondary px-4 py-2 rounded-full text-sm hover:bg-secondary hover:text-white transition-colors"
            >
              My Orders
            </Link>
            <Link
              to="/watchlist"
              className="bg-secondary/10 text-secondary px-4 py-2 rounded-full text-sm hover:bg-secondary hover:text-white transition-colors"
            >
              Watchlist
            </Link>
            <Link
              to="/notifications"
              className="bg-secondary/10 text-secondary px-4 py-2 rounded-full text-sm hover:bg-secondary hover:text-white transition-colors"
            >
              Notifications
            </Link>
          </div>
        </div>

        <div className="bg-white border rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">My Auto-bids</h2>
          {(autoBids ?? []).length === 0 ? (
            <p className="text-gray-500 text-sm">
              No auto-bids yet. Set one from an active auction page.
            </p>
          ) : (
            <ul className="space-y-3">
              {(autoBids ?? []).map((bid) => (
                <li
                  key={bid.id}
                  className="flex items-center justify-between gap-3 border-b pb-2"
                >
                  <div>
                    <Link
                      to={`/auction/${bid.auction_id}`}
                      className="font-medium hover:underline"
                    >
                      {bid.auction?.title || `Auction #${bid.auction_id}`}
                    </Link>
                    <p className="text-sm text-gray-600">
                      Max: {formatPrice(bid.max_amount)}
                    </p>
                  </div>
                  <button
                    onClick={() => dispatch(cancelAutoBid(bid.auction_id))}
                    className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded-full hover:bg-red-200"
                  >
                    Cancel
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="bg-white border rounded-lg shadow p-6 mt-6">
        <h2 className="text-xl font-semibold mb-4">My Price Alerts</h2>
        <form onSubmit={createAlert} className="grid md:grid-cols-4 gap-3 mb-5">
          <select
            value={alertForm.category_id}
            onChange={(e) =>
              setAlertForm((p) => ({ ...p, category_id: e.target.value }))
            }
            aria-label="Alert category"
            className="inputD"
          >
            <option value="">Any category</option>
            {(categories ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={alertForm.keyword}
            onChange={(e) =>
              setAlertForm((p) => ({ ...p, keyword: e.target.value }))
            }
            placeholder="Keyword (optional)"
            aria-label="Alert keyword"
            className="inputD"
          />
          <input
            type="number"
            min="0"
            value={alertForm.max_price}
            onChange={(e) =>
              setAlertForm((p) => ({ ...p, max_price: e.target.value }))
            }
            placeholder="Max price"
            aria-label="Alert maximum price"
            className="inputD"
            required
          />
          <button
            type="submit"
            className="bg-secondary text-white rounded-md hover:bg-secondary/90"
          >
            Create alert
          </button>
        </form>
        {(priceAlerts ?? []).length === 0 ? (
          <p className="text-gray-500 text-sm">No price alerts yet.</p>
        ) : (
          <ul className="space-y-3">
            {(priceAlerts ?? []).map((alert) => (
              <li
                key={alert.id}
                className="flex items-center justify-between gap-3 border-b pb-2"
              >
                <div>
                  <p className="font-medium">
                    {alert.category?.name || alert.keyword || "Any auction"}
                  </p>
                  <p className="text-sm text-gray-600">
                    Below {formatPrice(alert.max_price)}
                  </p>
                </div>
                <button
                  onClick={() => dispatch(deletePriceAlert(alert.id))}
                  className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded-full hover:bg-red-200"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AccountPage;
