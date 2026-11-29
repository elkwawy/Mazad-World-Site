import { useAuctionStatus } from "@/utils/getAuctionStatus";
import { useEffect, useState } from "react";
import { ImHammer2 } from "react-icons/im";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  showSingleAuction,
  fetchSimilarAuctions,
} from "../auctionsSlice";
import {
  fetchAutoBids,
  setAutoBid,
  cancelAutoBid,
  createPriceAlert,
} from "@/features/account/accountSlice";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import AuctionModal from "./AuctionModal";
import AuctionCard from "./AuctionCard";
import WatchButton from "@/components/WatchButton";
import { IoLockClosedOutline } from "react-icons/io5";
import { formatPrice, formatDate, effectivePrice } from "@/utils/formatters";
import { showToast } from "@/utils/showToast";
import useAuthHook from "@/features/auth/hooks/useAuthHook";
import useLocalization from "@/hooks/useLocalization";

// Live price updates: Reverb is OFF on the server (broadcast
// driver is `log`), so the detail page re-fetches the auction
// every 20 seconds instead — anti-sniping extensions and new
// bids show up without a page reload.
const POLL_MS = 20000;

const AuctionDetails = () => {
  const { t } = useLocalization();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const auctionId = location.pathname.split("/")[2];
  const [showModal, setShowModal] = useState(false);
  const { isAuthenticated, user } = useAuthHook();

  const {
    singleAuction: auctionData,
    singleStatus,
    singleError,
    similarAuctions,
  } = useSelector((state) => state.auctions);
  const { autoBids } = useSelector((state) => state.account);

  useEffect(() => {
    dispatch(showSingleAuction(auctionId));
    dispatch(fetchSimilarAuctions(auctionId));
  }, [dispatch, auctionId]);

  // Smart polling for the live price.
  useEffect(() => {
    const interval = setInterval(() => {
      dispatch(showSingleAuction(auctionId));
    }, POLL_MS);
    return () => clearInterval(interval);
  }, [dispatch, auctionId]);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchAutoBids());
    }
  }, [dispatch, isAuthenticated]);

  const {
    timeRemaining,
    formatTime,
    timeToStart,
    isAuctionEnded,
    isAuctionActive,
    hasAuctionStarted,
  } = useAuctionStatus(
    auctionData?.start_time,
    auctionData?.end_time,
    auctionData?.status
  );

  const [mainImage, setMainImage] = useState(null);
  const [autoBidMax, setAutoBidMax] = useState("");
  const [alertPrice, setAlertPrice] = useState("");

  useEffect(() => {
    if (auctionData?.images) {
      setMainImage(auctionData.images[0]);
    }
  }, [auctionData]);

  const myAutoBid = (autoBids ?? []).find(
    (a) => Number(a.auction_id) === Number(auctionId)
  );
  const price = effectivePrice(auctionData);
  // Raw status codes from the API ("active", "ended", …) are mapped
  // to translated labels; an unknown code falls back to the raw value.
  const statusLabelKey = {
    active: "auctionDetail.statusActive",
    ended: "auctionDetail.statusEnded",
    upcoming: "auctionDetail.statusUpcoming",
    draft: "auctionDetail.statusDraft",
    awaiting_payment: "auctionDetail.statusAwaitingPayment",
    completed: "auctionDetail.statusCompleted",
    cancelled: "auctionDetail.statusCancelled",
  }[auctionData?.status];
  // The loaded auction for THIS id. A refetch (the 20s live-price
  // poll, or navigating to another auction) sets singleStatus to
  // "loading" — but as long as this auction is loaded, its content
  // stays visible instead of being swapped for a skeleton. The
  // skeleton above only shows when there is nothing to show yet.
  const isCurrentAuction =
    auctionData != null && Number(auctionData.id) === Number(auctionId);
  const isRefetching = singleStatus === "loading" && isCurrentAuction;

  const openBidModal = () => {
    if (!isAuthenticated) {
      showToast("error", t("toasts.signInToBid"));
      navigate("/login");
      return;
    }
    if (user && user.is_verified === false) {
      showToast("error", t("toasts.verifyBeforeBid"));
      navigate(`/verify-otp?email=${encodeURIComponent(user.email)}`);
      return;
    }
    setShowModal(true);
  };

  const handleSetAutoBid = async () => {
    const max = Number(autoBidMax);
    if (!max || max <= 0) {
      showToast("error", t("toasts.enterMaxAutoBid"));
      return;
    }
    await dispatch(
      setAutoBid({ auction_id: Number(auctionId), max_amount: max })
    );
    setAutoBidMax("");
  };

  const handleCreateAlert = async () => {
    const max = Number(alertPrice);
    if (!max || max <= 0) {
      showToast("error", t("toasts.enterMaxAlert"));
      return;
    }
    await dispatch(
      createPriceAlert({
        category_id: auctionData?.category_id ?? null,
        keyword: auctionData?.title ?? null,
        max_price: max,
      })
    );
    setAlertPrice("");
  };

  if (singleStatus === "loading" && !isCurrentAuction) {
    return (
      <div className="containerAK py-9">
        <div className="bg-white min-h-[75vh] max-w-4xl mx-auto">
          <Skeleton height={280} className="w-full rounded-lg" />
          <Skeleton height={30} width={200} className="mt-5" />
          <Skeleton height={25} className="mt-2 mb-3" width={250} />
          <Skeleton height={20} className="mt-2" count={3} />
          <Skeleton height={40} width={150} className="mt-6" />
        </div>
      </div>
    );
  }

  if (singleStatus === "failed" && !isCurrentAuction) {
    return (
      <div className="containerAK py-9">
        <p className="text-center min-h-[75vh]  text-red-600">{singleError}</p>
      </div>
    );
  }

  return (
    <>
      <div className="containerAK py-9">
        <div className="bg-white max-w-4xl mx-auto">
          <div className="flex gap-4">
            <div className="w-3/4">
              {mainImage ? (
                <img
                  src={mainImage}
                  alt={auctionData?.title || t("auctionCard.auctionImage")}
                  className="w-full h-[270px] object-fill rounded-lg shadow-md"
                />
              ) : (
                <div className="w-full h-[270px] bg-gray-200 rounded-lg flex items-center justify-center text-gray-400">
                  {t("auctionCard.noImage")}
                </div>
              )}
            </div>
            <div className="w-1/4 flex flex-col gap-2">
              {(auctionData?.images ?? [])
                .slice(0, 3)
                .map(
                  (img, index) =>
                    img !== mainImage && (
                      <img
                        key={index}
                        src={img}
                        alt={`${auctionData?.title || "Auction"} image ${index + 1}`}
                        className="w-full h-[88px] object-cover rounded-lg cursor-pointer hover:opacity-80 transition"
                        onClick={() => setMainImage(img)}
                      />
                    )
                )}
              <WatchButton
                auctionId={auctionData?.id}
                watched={Boolean(auctionData?.is_watched)}
                className="self-start mt-1"
              />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mt-4">
            {auctionData?.title}
          </h1>
          {isRefetching ? (
            <p className="text-sm text-gray-500 mt-1">{t("auctionDetail.updatingPrice")}</p>
          ) : null}
          <p className="text-gray-600 mt-2">{auctionData?.description}</p>

          <div className="mt-4">
            <h2 className="text-lg font-semibold">{t("auctionDetail.moreDetails")}</h2>
            <div className="mt-2 flex justify-between sm:items-center max-sm:flex-col">
              <p className="text-gray-700">
                - {t("auctionDetail.startPrice")}{" "}
                <span className="font-bold text-gray-900">
                  {auctionData?.starting_price == null
                    ? "—"
                    : formatPrice(auctionData.starting_price)}
                </span>
              </p>
              <p className="text-gray-700">
                - {t("auctionDetail.startTime")}{" "}
                <span className="font-bold text-gray-900">
                  {formatDate(auctionData?.start_time)}
                </span>
              </p>
            </div>
            <div className="mt-2 flex justify-between sm:items-center max-sm:flex-col">
              <p className="text-gray-700">
                - {t("auctionDetail.currentPrice")}{" "}
                <span className="font-bold text-green-600">
                  {price === null ? "—" : formatPrice(price)}
                </span>
              </p>
              <p className="text-gray-700">
                - {t("auctionDetail.endTime")}{" "}
                <span className="font-bold text-gray-900">
                  {formatDate(auctionData?.end_time)}
                </span>
              </p>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="text-sm bg-gray-100 px-3 py-1 rounded-full">
                {auctionData?.bids_count ?? 0}{" "}
                {(auctionData?.bids_count ?? 0) === 1 ? t("auctionCard.bid") : t("auctionCard.bids")}
              </span>
              <span
                className={`text-sm px-3 py-1 rounded-full ${
                  auctionData?.reserve_met
                    ? "bg-green-100 text-green-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {auctionData?.reserve_met
                  ? t("auctionDetail.reservePriceMet")
                  : t("auctionDetail.reservePriceNotMet")}
              </span>
              {auctionData?.anti_sniping_enabled ? (
                <span className="text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                  {t("auctionDetail.antiSnipingNote", {
                    minutes: auctionData?.extend_minutes ?? 5,
                  })}
                </span>
              ) : null}
              {auctionData?.seller ? (
                <span className="text-sm bg-gray-100 px-3 py-1 rounded-full">
                  {t("auctionDetail.sellerLabel")}{" "}
                  {auctionData.seller.business_name || auctionData.seller.name}
                </span>
              ) : null}
              {auctionData?.category ? (
                <span className="text-sm bg-gray-100 px-3 py-1 rounded-full">
                  {auctionData.category.name}
                </span>
              ) : null}
              <span className="text-sm bg-gray-100 px-3 py-1 rounded-full">
                {t("auctionDetail.statusLabel")}{" "}
                {statusLabelKey ? t(statusLabelKey) : (auctionData?.status ?? "—")}
              </span>
            </div>
          </div>

          <div className="flex sm:items-center justify-between max-sm:flex-col-reverse gap-3 mt-6">
            {isAuctionActive ? (
              <button
                onClick={openBidModal}
                className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-md shadow-md hover:bg-secondary transition"
              >
                {t("auctionDetail.auctionNow")} <ImHammer2 />
              </button>
            ) : isAuctionEnded ? (
              <p className="text-xl font-bold text-red-600">
                {t("auctionDetail.auctionEndedTitle")}
              </p>
            ) : (
              <p className="text-xl font-bold text-gray-600">
                {t("auctionDetail.auctionNotStarted")}
              </p>
            )}
            {isAuctionActive ? (
              <span className="text-lg font-bold text-gray-900">
                {formatTime(timeRemaining)}
              </span>
            ) : !isAuctionActive && !hasAuctionStarted ? (
              <div className="text-lg font-bold text-gray-900 flex items-center">
                <IoLockClosedOutline className="mr-1 text-gray-600" />
                {t("auctionCard.startsIn", { time: formatTime(timeToStart) })}
              </div>
            ) : null}
          </div>

          {/* Auto-bidding + price alert (verified clients only) */}
          {isAuthenticated && isAuctionActive ? (
            <div className="grid md:grid-cols-2 gap-4 mt-8">
              <div className="bg-gray-50 border rounded-lg p-4">
                <h3 className="font-semibold mb-2">{t("auctionDetail.autoBidding")}</h3>
                {myAutoBid ? (
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-gray-700">
                      {t("auctionDetail.yourMaximum")}{" "}
                      <span className="font-bold">
                        {formatPrice(myAutoBid.max_amount)}
                      </span>
                    </p>
                    <button
                      onClick={() =>
                        dispatch(cancelAutoBid(Number(auctionId)))
                      }
                      className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded-full hover:bg-red-200"
                    >
                      {t("auctionDetail.cancelAutoBid")}
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="0"
                      value={autoBidMax}
                      onChange={(e) => setAutoBidMax(e.target.value)}
                      placeholder={t("auctionDetail.maxAmountPlaceholder")}
                      aria-label={t("auctionDetail.maxAmountPlaceholder")}
                      className="inputD flex-1"
                    />
                    <button
                      onClick={handleSetAutoBid}
                      className="bg-secondary text-white px-4 py-2 rounded-md hover:bg-secondary/90"
                    >
                      {t("auctionDetail.setAutoBid")}
                    </button>
                  </div>
                )}
                <p className="text-xs text-gray-500 mt-2">
                  {t("auctionDetail.autoBidHint")}
                </p>
              </div>
              <div className="bg-gray-50 border rounded-lg p-4">
                <h3 className="font-semibold mb-2">{t("auctionDetail.priceAlertTitle")}</h3>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    value={alertPrice}
                    onChange={(e) => setAlertPrice(e.target.value)}
                    placeholder={t("auctionDetail.alertPlaceholder")}
                    aria-label={t("auctionDetail.alertPlaceholder")}
                    className="inputD flex-1"
                  />
                  <button
                    onClick={handleCreateAlert}
                    className="bg-secondary text-white px-4 py-2 rounded-md hover:bg-secondary/90"
                  >
                    {t("auctionDetail.createAlert")}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {t("auctionDetail.priceAlertHint")}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {/* Similar auctions */}
        {(similarAuctions ?? []).length > 0 ? (
          <div className="max-w-4xl mx-auto mt-12">
            <h2 className="text-2xl font-bold mb-4">{t("auctionDetail.similarAuctions")}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {(similarAuctions ?? []).slice(0, 3).map((auction) => (
                <AuctionCard key={auction.id} auction={auction} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
      <AuctionModal
        id={auctionId}
        auctionData={auctionData}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      />
    </>
  );
};

export default AuctionDetails;
