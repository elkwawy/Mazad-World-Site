import { FaRegEye } from "react-icons/fa";
import { FiClock } from "react-icons/fi";
import { IoLockClosedOutline } from "react-icons/io5";
import { AiOutlineCloseCircle } from "react-icons/ai";
import { formatPrice, formatDate, effectivePrice } from "@/utils/formatters";
import { useNavigate } from "react-router-dom";
import { useAuctionStatus } from "@/utils/getAuctionStatus";
import useLocalization from "@/hooks/useLocalization";
import WatchButton from "@/components/WatchButton";

export default function AuctionCard({ auction }) {
  const { t } = useLocalization();
  const navigate = useNavigate();
  const {
    title,
    images,
    start_time,
    end_time,
    status,
    bids_count,
    reserve_met,
    anti_sniping_enabled,
    is_watched,
  } = auction;

  const {
    timeRemaining,
    timeToStart,
    isAuctionActive,
    hasAuctionStarted,
    isAuctionEnded,
    formatTime,
  } = useAuctionStatus(start_time, end_time, status);

  const price = effectivePrice(auction);
  const image = (images ?? [])[0];

  const handleShowDeal = () => {
    navigate(`/auction/${auction.id}`, { state: { auction } });
  };

  return (
    <div
      className={`bg-[#f3f4f6] rounded-lg overflow-hidden shadow group ${
        isAuctionActive || hasAuctionStarted
          ? ""
          : "cursor-not-allowed opacity-65"
      }`}
    >
      <div onClick={handleShowDeal} className="relative cursor-pointer">
        {image ? (
          <img
            src={image}
            alt={title || t("auctionCard.auctionImage")}
            className="w-full h-48 object-fill"
          />
        ) : (
          <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-400">
            {t("auctionCard.noImage")}
          </div>
        )}

        <div className="absolute top-3 right-3">
          <WatchButton auctionId={auction.id} watched={Boolean(is_watched)} />
        </div>

        {isAuctionActive && (
          <div className="absolute bottom-4 left-4 bg-white px-3 py-1 rounded-full text-sm font-medium flex items-center">
            <FiClock className="mr-1 text-gray-600" />
            {formatTime(timeRemaining)}
          </div>
        )}

        {!isAuctionActive && !hasAuctionStarted && (
          <div className="absolute bottom-4 left-4 bg-white px-3 py-1 rounded-full text-sm font-medium flex items-center">
            <IoLockClosedOutline className="mr-1 text-gray-600" />
            {t("auctionCard.startsIn", { time: formatTime(timeToStart) })}
          </div>
        )}

        {isAuctionEnded && (
          <div className="absolute bottom-4 left-4 px-3 py-1 rounded-full text-sm font-medium flex items-center bg-red-600 text-white">
            <AiOutlineCloseCircle className="mr-1" />
            {t("auctionCard.auctionEnded")}
          </div>
        )}
      </div>

      <div className="p-3">
        <h3 className="font-medium truncate">{title}</h3>

        <div className="flex justify-between items-center mt-1.5">
          <p className="text-base font-bold text-green-700">
            {price === null ? "—" : formatPrice(price)}
          </p>
          <p className="text-sm text-gray-500">
            {bids_count ?? 0}{" "}
            {(bids_count ?? 0) === 1 ? t("auctionCard.bid") : t("auctionCard.bids")}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-2">
          {reserve_met === false ? (
            <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
              {t("auctionCard.reserveNotMet")}
            </span>
          ) : (
            <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
              {t("auctionCard.reserveMet")}
            </span>
          )}
          {anti_sniping_enabled ? (
            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
              {t("auctionCard.antiSnipingOn")}
            </span>
          ) : null}
        </div>

        <div className="flex justify-between items-center mt-2">
          <p className="text-sm text-gray-500">{formatDate(end_time)}</p>
          {!isAuctionEnded && (
            <button
              onClick={handleShowDeal}
              aria-label={t("auctionCard.viewAuction", { title: title || "" })}
              className="bg-secondary/10 text-secondary px-4 py-1 rounded-full text-sm hover:bg-secondary hover:text-white transition-colors flex items-center gap-1"
            >
              <FaRegEye /> {t("auctionCard.showMore")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
