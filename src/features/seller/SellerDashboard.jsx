import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Cookies from "js-cookie";
import { path } from "@/constant/paths";
import {
  fetchSellerMe,
  fetchSellerAuctions,
  fetchSellerOrders,
  createSellerAuction,
  resetCreateStatus,
} from "./sellerSlice";
import useSellerAuth from "./useSellerAuth";
import useLocalization from "@/hooks/useLocalization";
import PageLoader from "@/components/PageLoader";
import { formatPrice, formatDate } from "@/utils/formatters";

// Seller dashboard: account status (pending/approved/...), own
// auctions, own orders, and creating an auction as a draft
// (an admin approves it before it can go live). Pending sellers
// see their status and cannot create yet — the backend answers
// 403 on create until approval.
const SellerDashboard = () => {
  const { t } = useLocalization();
  const dispatch = useDispatch();
  const { isSellerAuthenticated, handleSellerLogout } = useSellerAuth();
  const { seller, sellerStatus, auctions, orders } = useSelector(
    (state) => state.seller
  );
  const { categories } = useSelector((state) => state.categories);
  const [form, setForm] = useState({
    title: "",
    description: "",
    starting_price: "",
    category_id: "",
    start_time: "",
    end_time: "",
    reserve_price: "",
    anti_sniping_enabled: true,
  });
  const [images, setImages] = useState([]);
  const [formError, setFormError] = useState("");
  // Round-2 fix: clearing `images` does not clear an uncontrolled
  // file input — it keeps showing the old file name. Bumping this
  // key remounts the input so it is empty again after a success.
  const [fileInputKey, setFileInputKey] = useState(0);

  useEffect(() => {
    if (!isSellerAuthenticated) return;
    dispatch(fetchSellerMe());
    dispatch(fetchSellerAuctions());
    dispatch(fetchSellerOrders());
  }, [dispatch, isSellerAuthenticated]);

  if (!isSellerAuthenticated) {
    return (
      <div className="containerAK py-16 min-h-[60vh] text-center">
        <h1 className="text-3xl font-bold mb-4">{t("seller.dashboard")}</h1>
        <p className="text-gray-600 mb-6">
          {t("seller.signInWithSeller")}
        </p>
        <Link
          to="/seller/login"
          className="bg-secondary text-white px-6 py-2 rounded-full hover:bg-secondary/90"
        >
          {t("seller.sellerSignIn")}
        </Link>
      </div>
    );
  }

  const storedSeller = (() => {
    try {
      return JSON.parse(Cookies.get(path.sellerUser) || "null");
    } catch {
      return null;
    }
  })();
  const currentSeller = seller || storedSeller;
  // Backend status codes mapped to translated labels.
  const sellerStatusKey = {
    pending: "seller.statusPending",
    approved: "seller.statusApproved",
    rejected: "seller.statusRejected",
    suspended: "seller.statusSuspended",
  }[currentSeller?.status];
  const auctionStatusLabel = (s) =>
    ({
      active: "auctionDetail.statusActive",
      ended: "auctionDetail.statusEnded",
      upcoming: "auctionDetail.statusUpcoming",
      draft: "auctionDetail.statusDraft",
      awaiting_payment: "auctionDetail.statusAwaitingPayment",
      completed: "auctionDetail.statusCompleted",
      cancelled: "auctionDetail.statusCancelled",
    })[s];
  const orderStatusLabel = (s) =>
    ({
      pending_payment: "account.orderPendingPayment",
      paid: "account.orderPaid",
      expired: "account.orderExpired",
      cancelled: "account.orderCancelled",
      completed: "account.orderCompleted",
    })[s];

  const submitAuction = async (e) => {
    e.preventDefault();
    setFormError("");
    if (images.length === 0) {
      setFormError(t("seller.addImageError"));
      return;
    }
    const data = new FormData();
    data.append("title", form.title);
    data.append("description", form.description);
    data.append("starting_price", form.starting_price);
    data.append("category_id", form.category_id);
    data.append("start_time", form.start_time.replace("T", " ") + ":00");
    data.append("end_time", form.end_time.replace("T", " ") + ":00");
    if (form.reserve_price) data.append("reserve_price", form.reserve_price);
    data.append("anti_sniping_enabled", form.anti_sniping_enabled ? "1" : "0");
    images.forEach((file) => data.append("images[]", file));
    const result = await dispatch(createSellerAuction(data));
    if (createSellerAuction.fulfilled.match(result)) {
      setForm({
        title: "",
        description: "",
        starting_price: "",
        category_id: "",
        start_time: "",
        end_time: "",
        reserve_price: "",
        anti_sniping_enabled: true,
      });
      setImages([]);
      setFileInputKey((k) => k + 1);
      dispatch(resetCreateStatus());
    }
  };

  const update = (key, value) => setForm((p) => ({ ...p, [key]: value }));

  return (
    <div className="containerAK py-7 min-h-screen">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
        <h1 className="text-4xl font-bold">{t("seller.dashboard")}</h1>
        <button
          onClick={handleSellerLogout}
          className="bg-sec-color text-white px-4 py-2 rounded-md"
        >
          {t("seller.logout")}
        </button>
      </div>

      {/* While the seller profile loads (idle: fetch not dispatched
        yet; loading: in flight) show the branded loader instead of
        a bare "Loading..." line — unless the cached seller from the
        cookie is already known, in which case its status card
        stays visible. */}
      {sellerStatus === "loading" || sellerStatus === "idle" ? (
        currentSeller ? (
          <div
            className={`border rounded-lg p-4 mb-6 ${
              currentSeller.status === "approved"
                ? "bg-green-50 border-green-200"
                : "bg-amber-50 border-amber-200"
            }`}
          >
            <p className="font-semibold">
              {currentSeller.business_name || currentSeller.name} — {t("seller.statusLabel")}{" "}
              <span>{sellerStatusKey ? t(sellerStatusKey) : currentSeller.status}</span>
            </p>
          </div>
        ) : (
          <PageLoader text={t("seller.loadingDashboard")} />
        )
      ) : currentSeller ? (
        <div
          className={`border rounded-lg p-4 mb-6 ${
            currentSeller.status === "approved"
              ? "bg-green-50 border-green-200"
              : "bg-amber-50 border-amber-200"
          }`}
        >
          <p className="font-semibold">
            {currentSeller.business_name || currentSeller.name} — {t("seller.statusLabel")}{" "}
            <span>{sellerStatusKey ? t(sellerStatusKey) : currentSeller.status}</span>
          </p>
          {currentSeller.status === "pending" ? (
            <p className="text-sm text-gray-700 mt-1">
              {t("seller.pendingNote")}
            </p>
          ) : currentSeller.status === "approved" ? (
            <p className="text-sm text-gray-700 mt-1">
              {t("seller.approvedNote")}
            </p>
          ) : (
            <p className="text-sm text-gray-700 mt-1">
              {t("seller.otherStatusNote", {
                status: sellerStatusKey ? t(sellerStatusKey) : currentSeller.status,
              })}
            </p>
          )}
        </div>
      ) : null}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">{t("seller.createAuctionDraft")}</h2>
          {currentSeller?.status !== "approved" ? (
            <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded p-3">
              {t("seller.creationLocked")}
            </p>
          ) : (
            <form onSubmit={submitAuction} className="flex flex-col gap-3">
              <input
                type="text"
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                placeholder={t("seller.titlePlaceholder")}
                aria-label={t("seller.titlePlaceholder")}
                className="inputD"
                required
              />
              <textarea
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder={t("seller.descriptionPlaceholder")}
                aria-label={t("seller.descriptionPlaceholder")}
                className="inputD h-auto min-h-[80px] py-2"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min="0"
                  value={form.starting_price}
                  onChange={(e) => update("starting_price", e.target.value)}
                  placeholder={t("seller.startingPricePlaceholder")}
                  aria-label={t("seller.startingPricePlaceholder")}
                  className="inputD"
                  required
                />
                <input
                  type="number"
                  min="0"
                  value={form.reserve_price}
                  onChange={(e) => update("reserve_price", e.target.value)}
                  placeholder={t("seller.reservePricePlaceholder")}
                  aria-label={t("seller.reservePricePlaceholder")}
                  className="inputD"
                />
              </div>
              <select
                value={form.category_id}
                onChange={(e) => update("category_id", e.target.value)}
                aria-label={t("seller.selectCategory")}
                className="inputD"
                required
              >
                <option value="">{t("seller.selectCategory")}</option>
                {(categories ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm text-gray-700">
                  {t("seller.startTimeLabel")}
                  <input
                    type="datetime-local"
                    value={form.start_time}
                    onChange={(e) => update("start_time", e.target.value)}
                    aria-label={t("seller.startTimeLabel")}
                    className="inputD mt-1"
                    required
                  />
                </label>
                <label className="text-sm text-gray-700">
                  {t("seller.endTimeLabel")}
                  <input
                    type="datetime-local"
                    value={form.end_time}
                    onChange={(e) => update("end_time", e.target.value)}
                    aria-label={t("seller.endTimeLabel")}
                    className="inputD mt-1"
                    required
                  />
                </label>
              </div>
              <label className="text-sm text-gray-700 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.anti_sniping_enabled}
                  onChange={(e) =>
                    update("anti_sniping_enabled", e.target.checked)
                  }
                />
                {t("seller.enableAntiSniping")}
              </label>
              <label className="text-sm text-gray-700">
                {t("seller.imagesLabel")}
                <input
                  type="file"
                  key={fileInputKey}
                  accept="image/*"
                  multiple
                  onChange={(e) => setImages(Array.from(e.target.files || []))}
                  aria-label={t("seller.imagesLabel")}
                  className="inputD mt-1 h-auto py-2"
                />
              </label>
              {formError ? (
                <p className="text-sm text-red-600">{formError}</p>
              ) : null}
              <button
                type="submit"
                className="bg-secondary text-white py-2 rounded-md hover:bg-secondary/90"
              >
                {t("seller.createDraft")}
              </button>
            </form>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white border rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">{t("seller.myAuctions")}</h2>
            {(auctions ?? []).length === 0 ? (
              <p className="text-gray-500 text-sm">{t("seller.noAuctionsYet")}</p>
            ) : (
              <ul className="space-y-3">
                {(auctions ?? []).map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between gap-3 border-b pb-2"
                  >
                    <div>
                      <Link
                        to={`/auction/${a.id}`}
                        className="font-medium hover:underline"
                      >
                        {a.title}
                      </Link>
                      <p className="text-sm text-gray-600">
                        {formatPrice(a.starting_price)} ·{" "}
                        {auctionStatusLabel(a.status) ? t(auctionStatusLabel(a.status)) : a.status} ·{" "}
                        {formatDate(a.end_time)}
                      </p>
                    </div>
                    <span className="text-sm bg-gray-100 px-2 py-1 rounded-full">
                      {auctionStatusLabel(a.status) ? t(auctionStatusLabel(a.status)) : a.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white border rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">{t("seller.myOrders")}</h2>
            {(orders ?? []).length === 0 ? (
              <p className="text-gray-500 text-sm">{t("seller.noOrdersYet")}</p>
            ) : (
              <ul className="space-y-3">
                {(orders ?? []).map((o) => (
                  <li key={o.id} className="border-b pb-2">
                    <p className="font-medium">
                      {o.auction?.title || t("account.auctionHash", { id: o.auction_id })}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatPrice(o.amount)} ·{" "}
                      {orderStatusLabel(o.status) ? t(orderStatusLabel(o.status)) : o.status}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
