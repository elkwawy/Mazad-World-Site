import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchMyBids } from "./accountSlice";
import RequireLogin from "./RequireLogin";
import PageLoader from "@/components/PageLoader";
import useAuthHook from "@/features/auth/hooks/useAuthHook";
import useLocalization from "@/hooks/useLocalization";
import { formatPrice, formatDate } from "@/utils/formatters";

const STATUS_STYLES = {
  won: "bg-green-100 text-green-800",
  awaiting_payment: "bg-amber-100 text-amber-800",
  lost: "bg-gray-100 text-gray-700",
  leading: "bg-blue-100 text-blue-800",
  outbid: "bg-red-100 text-red-700",
};

// My bids with all five backend statuses.
const MyBidsPage = () => {
  const { t } = useLocalization();
  const { isAuthenticated } = useAuthHook();
  // Backend status codes mapped to translated labels.
  const STATUS_LABELS = {
    won: t("account.bidWon"),
    awaiting_payment: t("account.bidAwaitingPayment"),
    lost: t("account.bidLost"),
    leading: t("account.bidLeading"),
    outbid: t("account.bidOutbid"),
  };
  const dispatch = useDispatch();
  const { myBids, myBidsStatus } = useSelector((state) => state.account);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchMyBids());
  }, [dispatch, isAuthenticated]);

  if (!isAuthenticated) return <RequireLogin title={t("account.myBids")} />;

  const bids = (myBids ?? []).filter(
    (b) => filter === "all" || b.status === filter
  );

  return (
    <div className="containerAK py-7 min-h-screen">
      <h1 className="text-4xl font-bold text-center mb-7">{t("account.myBids")}</h1>

      <div className="flex flex-wrap gap-2 justify-center mb-6">
        {["all", "leading", "outbid", "won", "awaiting_payment", "lost"].map(
          (s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-1.5 rounded-full text-sm ${
                filter === s
                  ? "bg-secondary text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {s === "all" ? t("account.all") : STATUS_LABELS[s]}
            </button>
          )
        )}
      </div>

      {/* idle counts as loading: the fetch is dispatched in
        useEffect, after the first paint — "idle"-only rendered the
        "No bids yet" empty state for one paint. */}
      {myBidsStatus === "loading" || myBidsStatus === "idle" ? (
        <PageLoader text={t("account.loadingBids")} />
      ) : bids.length === 0 ? (
        <p className="text-center text-gray-500">
          {t("account.noBidsYet")}
        </p>
      ) : (
        <ul className="space-y-4 max-w-3xl mx-auto">
          {bids.map((bid) => (
            <li
              key={bid.id}
              className="bg-white border rounded-lg shadow p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <Link
                  to={`/auction/${bid.auction_id}`}
                  className="font-semibold hover:underline"
                >
                  {bid.auction?.title || bid.product_title || t("account.auctionHash", { id: bid.auction_id })}
                </Link>
                <p className="text-sm text-gray-600">
                  {t("account.yourBid")} {formatPrice(bid.bid_value)} ·{" "}
                  {formatDate(bid.created_at)}
                  {bid.is_auto_bid ? ` · ${t("account.autoBidTag")}` : ""}
                </p>
              </div>
              <span
                className={`text-sm px-3 py-1 rounded-full ${STATUS_STYLES[bid.status] || "bg-gray-100 text-gray-700"}`}
              >
                {STATUS_LABELS[bid.status] || bid.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MyBidsPage;
