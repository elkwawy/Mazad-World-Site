import useLocalization from "@/hooks/useLocalization";
import AuctionCard from "@/features/auctions/components/AuctionCard";
import { useEffect, useState } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useDispatch, useSelector } from "react-redux";
import { fetchAuctions } from "./auctionsSlice";
import EmptyPage from "@/staticPages/EmptyPage";

const AuctionsPage = () => {
  const { t } = useLocalization();

  const dispatch = useDispatch();
  const { auctions, meta, status, error } = useSelector(
    (state) => state.auctions
  );
  const { categories } = useSelector((state) => state.categories);

  const [filters, setFilters] = useState({
    q: "",
    min_price: "",
    max_price: "",
    categoryId: "",
    status: "",
    sort: "latest",
    ending_soon: false,
  });
  const [applied, setApplied] = useState({});

  useEffect(() => {
    dispatch(fetchAuctions(applied));
  }, [dispatch, applied]);

  const applyFilters = (e) => {
    e.preventDefault();
    const query = {};
    if (filters.q.trim()) query.q = filters.q.trim();
    if (filters.min_price !== "") query.min_price = filters.min_price;
    if (filters.max_price !== "") query.max_price = filters.max_price;
    if (filters.categoryId) query.categoryId = filters.categoryId;
    if (filters.status) query.status = filters.status;
    if (filters.sort) query.sort = filters.sort;
    if (filters.ending_soon) query.ending_soon = 1;
    setApplied(query);
  };

  const loadMore = () => {
    if (!meta || meta.current_page >= meta.last_page) return;
    dispatch(
      fetchAuctions({ ...applied, page: meta.current_page + 1, append: true })
    );
  };

  const update = (key, value) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  // Round-2 fix: a no-results search used to replace the whole
  // page (filters included) with the empty state, so the user
  // could not refine without going back. The form now always
  // renders; only the list area shows the empty state.
  const noResults = status === "succeeded" && (auctions ?? []).length === 0;

  return (
    <div className="containerAK py-7 min-h-screen">
      <h1 className="text-4xl font-bold text-center mb-7">
        {t("links.auctions")}
      </h1>

      <form
        onSubmit={applyFilters}
        className="bg-gray-50 border rounded-lg p-4 mb-7 grid grid-cols-2 md:grid-cols-4 gap-3"
      >
        <input
          type="search"
          value={filters.q}
          onChange={(e) => update("q", e.target.value)}
          placeholder={t("filters.searchPlaceholder")}
          aria-label={t("filters.searchPlaceholder")}
          className="inputD col-span-2"
        />
        <select
          value={filters.categoryId}
          onChange={(e) => update("categoryId", e.target.value)}
          aria-label={t("filters.allCategories")}
          className="inputD"
        >
          <option value="">{t("filters.allCategories")}</option>
          {(categories ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={filters.status}
          onChange={(e) => update("status", e.target.value)}
          aria-label={t("filters.anyStatus")}
          className="inputD"
        >
          <option value="">{t("filters.anyStatus")}</option>
          <option value="active">{t("filters.statusActive")}</option>
          <option value="ended">{t("filters.statusEnded")}</option>
          <option value="awaiting_payment">{t("filters.statusAwaitingPayment")}</option>
          <option value="completed">{t("filters.statusCompleted")}</option>
        </select>
        <input
          type="number"
          min="0"
          value={filters.min_price}
          onChange={(e) => update("min_price", e.target.value)}
          placeholder={t("filters.minPrice")}
          aria-label={t("filters.minPrice")}
          className="inputD"
        />
        <input
          type="number"
          min="0"
          value={filters.max_price}
          onChange={(e) => update("max_price", e.target.value)}
          placeholder={t("filters.maxPrice")}
          aria-label={t("filters.maxPrice")}
          className="inputD"
        />
        <select
          value={filters.sort}
          onChange={(e) => update("sort", e.target.value)}
          aria-label={t("filters.searchButton")}
          className="inputD"
        >
          <option value="latest">{t("filters.sortNewest")}</option>
          <option value="ending_soonest">{t("filters.sortEndingSoonest")}</option>
          <option value="price_asc">{t("filters.sortPriceAsc")}</option>
          <option value="price_desc">{t("filters.sortPriceDesc")}</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={filters.ending_soon}
            onChange={(e) => update("ending_soon", e.target.checked)}
          />
          {t("filters.endingSoon24h")}
        </label>
        <button
          type="submit"
          className="bg-secondary text-white rounded-md hover:bg-secondary/90 transition"
        >
          {t("filters.searchButton")}
        </button>
      </form>

      {/* While a (re)fetch is in flight, keep the already-loaded
        cards visible and show skeletons only when there is nothing
        to show yet — a filter/search used to swap the whole grid
        for skeletons on every keystroke-free refetch. */}
      {status === "loading" && (auctions ?? []).length > 0 ? (
        <p className="text-center text-sm text-gray-500 mb-4">
          {t("filters.updatingResults")}
        </p>
      ) : null}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {(status === "idle" || status === "loading") &&
        (auctions ?? []).length === 0
          ? Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="p-4 border rounded-lg shadow-md">
                <Skeleton height={200} className="mb-4" />
                <Skeleton height={20} width="80%" className="mb-2" />
                <Skeleton height={20} width="60%" />
              </div>
            ))
          : noResults
            ? <EmptyPage name={"Auctions"} />
            : (auctions ?? []).map((auction) => (
                <AuctionCard key={auction.id} auction={auction} />
              ))}
      </div>
      {status === "failed" && (
        <p className="text-center text-red-500 font-semibold mt-10">{error}</p>
      )}
      {meta && meta.current_page < meta.last_page ? (
        <div className="flex justify-center mt-8">
          <button
            onClick={loadMore}
            disabled={status === "loading"}
            className="bg-secondary text-white px-8 py-2 rounded-full hover:bg-secondary/90 transition disabled:opacity-50"
          >
            {t("filters.loadMore")}
          </button>
        </div>
      ) : null}
    </div>
  );
};

export default AuctionsPage;
