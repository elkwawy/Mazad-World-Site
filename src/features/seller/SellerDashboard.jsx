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
import PageLoader from "@/components/PageLoader";
import { formatPrice, formatDate } from "@/utils/formatters";

// Seller dashboard: account status (pending/approved/...), own
// auctions, own orders, and creating an auction as a draft
// (an admin approves it before it can go live). Pending sellers
// see their status and cannot create yet — the backend answers
// 403 on create until approval.
const SellerDashboard = () => {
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

  useEffect(() => {
    if (!isSellerAuthenticated) return;
    dispatch(fetchSellerMe());
    dispatch(fetchSellerAuctions());
    dispatch(fetchSellerOrders());
  }, [dispatch, isSellerAuthenticated]);

  if (!isSellerAuthenticated) {
    return (
      <div className="containerAK py-16 min-h-[60vh] text-center">
        <h1 className="text-3xl font-bold mb-4">Seller Dashboard</h1>
        <p className="text-gray-600 mb-6">
          Please sign in with your seller account.
        </p>
        <Link
          to="/seller/login"
          className="bg-secondary text-white px-6 py-2 rounded-full hover:bg-secondary/90"
        >
          Seller Sign In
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

  const submitAuction = async (e) => {
    e.preventDefault();
    setFormError("");
    if (images.length === 0) {
      setFormError("Please add at least one image.");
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
      dispatch(resetCreateStatus());
    }
  };

  const update = (key, value) => setForm((p) => ({ ...p, [key]: value }));

  return (
    <div className="containerAK py-7 min-h-screen">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
        <h1 className="text-4xl font-bold">Seller Dashboard</h1>
        <button
          onClick={handleSellerLogout}
          className="bg-sec-color text-white px-4 py-2 rounded-md"
        >
          Logout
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
              {currentSeller.business_name || currentSeller.name} — status:{" "}
              <span className="capitalize">{currentSeller.status}</span>
            </p>
          </div>
        ) : (
          <PageLoader text="Loading seller dashboard…" />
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
            {currentSeller.business_name || currentSeller.name} — status:{" "}
            <span className="capitalize">{currentSeller.status}</span>
          </p>
          {currentSeller.status === "pending" ? (
            <p className="text-sm text-gray-700 mt-1">
              Your account is pending admin approval. You can view your
              profile and auctions, but you cannot create auctions yet.
            </p>
          ) : currentSeller.status === "approved" ? (
            <p className="text-sm text-gray-700 mt-1">
              Your account is approved. New auctions are created as drafts
              and go live after an admin approves them.
            </p>
          ) : (
            <p className="text-sm text-gray-700 mt-1">
              Your account is {currentSeller.status}. Please contact the
              platform administration.
            </p>
          )}
        </div>
      ) : null}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Create Auction (Draft)</h2>
          {currentSeller?.status !== "approved" ? (
            <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded p-3">
              Auction creation is available once your account is approved.
            </p>
          ) : (
            <form onSubmit={submitAuction} className="flex flex-col gap-3">
              <input
                type="text"
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                placeholder="Title"
                aria-label="Auction title"
                className="inputD"
                required
              />
              <textarea
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="Description"
                aria-label="Auction description"
                className="inputD h-auto min-h-[80px] py-2"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min="0"
                  value={form.starting_price}
                  onChange={(e) => update("starting_price", e.target.value)}
                  placeholder="Starting price"
                  aria-label="Starting price"
                  className="inputD"
                  required
                />
                <input
                  type="number"
                  min="0"
                  value={form.reserve_price}
                  onChange={(e) => update("reserve_price", e.target.value)}
                  placeholder="Reserve price (optional)"
                  aria-label="Reserve price"
                  className="inputD"
                />
              </div>
              <select
                value={form.category_id}
                onChange={(e) => update("category_id", e.target.value)}
                aria-label="Category"
                className="inputD"
                required
              >
                <option value="">Select category</option>
                {(categories ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm text-gray-700">
                  Start time
                  <input
                    type="datetime-local"
                    value={form.start_time}
                    onChange={(e) => update("start_time", e.target.value)}
                    aria-label="Start time"
                    className="inputD mt-1"
                    required
                  />
                </label>
                <label className="text-sm text-gray-700">
                  End time
                  <input
                    type="datetime-local"
                    value={form.end_time}
                    onChange={(e) => update("end_time", e.target.value)}
                    aria-label="End time"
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
                Enable anti-sniping
              </label>
              <label className="text-sm text-gray-700">
                Images (at least one)
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setImages(Array.from(e.target.files || []))}
                  aria-label="Auction images"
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
                Create draft auction
              </button>
            </form>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white border rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">My Auctions</h2>
            {(auctions ?? []).length === 0 ? (
              <p className="text-gray-500 text-sm">No auctions yet.</p>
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
                        {formatPrice(a.starting_price)} · {a.status} ·{" "}
                        {formatDate(a.end_time)}
                      </p>
                    </div>
                    <span className="text-sm bg-gray-100 px-2 py-1 rounded-full capitalize">
                      {a.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white border rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">My Orders</h2>
            {(orders ?? []).length === 0 ? (
              <p className="text-gray-500 text-sm">No orders yet.</p>
            ) : (
              <ul className="space-y-3">
                {(orders ?? []).map((o) => (
                  <li key={o.id} className="border-b pb-2">
                    <p className="font-medium">
                      {o.auction?.title || `Auction #${o.auction_id}`}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatPrice(o.amount)} · {o.status}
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
