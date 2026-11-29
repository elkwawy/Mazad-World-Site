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
import useLocalization from "@/hooks/useLocalization";
import { formatPrice, formatDate } from "@/utils/formatters";
import { useFormik } from "formik";
import * as Yup from "yup";
import InputForm from "@/components/helpers/InputForm";
import ButtonForm from "@/components/helpers/ButtonForm";

// "My account": profile (GET/PATCH /site/me — name only; the
// email is the login identity and cannot be changed here),
// plus the client's auto-bids and price alerts.
const AccountPage = () => {
  const { t } = useLocalization();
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
      name: Yup.string().required(t("validation.nameRequired")),
    }),
    onSubmit: async (values) => {
      await dispatch(updateMyProfile(values));
    },
  });

  if (!isAuthenticated) return <RequireLogin title={t("account.myAccount")} />;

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
      <h1 className="text-4xl font-bold text-center mb-7">{t("account.myAccount")}</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">{t("account.profile")}</h2>
          {profileStatus === "loading" || profileStatus === "idle" ? (
            <PageLoader text={t("account.loadingProfile")} />
          ) : (
            <form
              onSubmit={formik.handleSubmit}
              className="flex flex-col gap-3"
            >
              <InputForm
                labelName={t("auth.name")}
                type="text"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                condition={formik.errors.name && formik.touched.name}
                errorMessage={formik.errors.name}
                placeholder={t("account.namePlaceholder")}
              />
              <p className="text-sm text-gray-600">
                {t("account.emailLabel")} <span className="font-medium">{profile?.email || user?.email}</span>
              </p>
              <p className="text-sm text-gray-600">
                {t("account.accountLabel")}{" "}
                {profile?.is_verified ?? user?.is_verified ? (
                  <span className="text-green-600 font-medium">{t("account.verified")}</span>
                ) : (
                  <span className="text-amber-600 font-medium">
                    {t("account.notVerified")}{" "}
                    <Link
                      to={`/verify-otp?email=${encodeURIComponent(profile?.email || user?.email || "")}`}
                      className="underline"
                    >
                      {t("account.verifyNow")}
                    </Link>
                  </span>
                )}
              </p>
              <p className="text-sm text-gray-600">
                {t("account.memberSince")} {formatDate(profile?.created_at)}
              </p>
              <ButtonForm title={t("account.save")} type="submit" />
            </form>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/my-bids"
              className="bg-secondary/10 text-secondary px-4 py-2 rounded-full text-sm hover:bg-secondary hover:text-white transition-colors"
            >
              {t("account.myBids")}
            </Link>
            <Link
              to="/my-orders"
              className="bg-secondary/10 text-secondary px-4 py-2 rounded-full text-sm hover:bg-secondary hover:text-white transition-colors"
            >
              {t("account.myOrders")}
            </Link>
            <Link
              to="/watchlist"
              className="bg-secondary/10 text-secondary px-4 py-2 rounded-full text-sm hover:bg-secondary hover:text-white transition-colors"
            >
              {t("account.myWatchlist")}
            </Link>
            <Link
              to="/notifications"
              className="bg-secondary/10 text-secondary px-4 py-2 rounded-full text-sm hover:bg-secondary hover:text-white transition-colors"
            >
              {t("account.notifications")}
            </Link>
          </div>
        </div>

        <div className="bg-white border rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">{t("account.myAutoBids")}</h2>
          {(autoBids ?? []).length === 0 ? (
            <p className="text-gray-500 text-sm">
              {t("account.noAutoBids")}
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
                      {bid.auction?.title || t("account.auctionHash", { id: bid.auction_id })}
                    </Link>
                    <p className="text-sm text-gray-600">
                      {t("account.maxLabel")} {formatPrice(bid.max_amount)}
                    </p>
                  </div>
                  <button
                    onClick={() => dispatch(cancelAutoBid(bid.auction_id))}
                    className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded-full hover:bg-red-200"
                  >
                    {t("account.cancel")}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="bg-white border rounded-lg shadow p-6 mt-6">
        <h2 className="text-xl font-semibold mb-4">{t("account.myPriceAlerts")}</h2>
        <form onSubmit={createAlert} className="grid md:grid-cols-4 gap-3 mb-5">
          <select
            value={alertForm.category_id}
            onChange={(e) =>
              setAlertForm((p) => ({ ...p, category_id: e.target.value }))
            }
            aria-label={t("account.anyCategory")}
            className="inputD"
          >
            <option value="">{t("account.anyCategory")}</option>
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
            placeholder={t("account.keywordPlaceholder")}
            aria-label={t("account.keywordPlaceholder")}
            className="inputD"
          />
          <input
            type="number"
            min="0"
            value={alertForm.max_price}
            onChange={(e) =>
              setAlertForm((p) => ({ ...p, max_price: e.target.value }))
            }
            placeholder={t("account.maxPricePlaceholder")}
            aria-label={t("account.maxPricePlaceholder")}
            className="inputD"
            required
          />
          <button
            type="submit"
            className="bg-secondary text-white rounded-md hover:bg-secondary/90"
          >
            {t("account.createAlert")}
          </button>
        </form>
        {(priceAlerts ?? []).length === 0 ? (
          <p className="text-gray-500 text-sm">{t("account.noPriceAlerts")}</p>
        ) : (
          <ul className="space-y-3">
            {(priceAlerts ?? []).map((alert) => (
              <li
                key={alert.id}
                className="flex items-center justify-between gap-3 border-b pb-2"
              >
                <div>
                  <p className="font-medium">
                    {alert.category?.name || alert.keyword || t("account.anyAuction")}
                  </p>
                  <p className="text-sm text-gray-600">
                    {t("account.below")} {formatPrice(alert.max_price)}
                  </p>
                </div>
                <button
                  onClick={() => dispatch(deletePriceAlert(alert.id))}
                  className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded-full hover:bg-red-200"
                >
                  {t("account.delete")}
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
