import { FaEye } from "react-icons/fa";
import { ImHammer2 } from "react-icons/im";
import { Link } from "react-router-dom";
import { IoLockClosedOutline } from "react-icons/io5";
import { AiOutlineCloseCircle } from "react-icons/ai";
import { useAuctionStatus } from "@/utils/getAuctionStatus";
import useLocalization from "@/hooks/useLocalization";
import { formatPrice, effectivePrice } from "@/utils/formatters";

const AuctionCardHome = ({ auction }) => {
  const { t } = useLocalization();
  const {
    timeRemaining,
    timeToStart,
    isAuctionActive,
    hasAuctionStarted,
    isAuctionEnded,
    formatTime,
  } = useAuctionStatus(auction?.start_time, auction?.end_time, auction?.status);

  const price = effectivePrice(auction);
  const image = (auction?.images ?? [])[0];

  return (
    <div className="bg-gray-100 mt-1 p-8  pb-6 rounded-lg relative overflow-hidden">
      {!isAuctionActive && !hasAuctionStarted && (
        <div className="absolute top-0 left-1 px-3 py-1 rounded-full text-sm text-white font-medium shadow-md bg-gray-600">
          <IoLockClosedOutline className="mr-1 inline" />
          {t("auctionCard.startsIn", { time: formatTime(timeToStart) })}
        </div>
      )}

      {isAuctionActive && (
        <div className="absolute top-0 left-1 px-3 py-1 rounded-full text-sm text-white font-medium shadow-md bg-main-color">
          {formatTime(timeRemaining)}
        </div>
      )}

      {isAuctionEnded && (
        <div className="absolute top-0 left-1 px-3 py-1 rounded-full text-sm text-white font-medium shadow-md bg-red-700">
          <AiOutlineCloseCircle className="mr-1 inline" />
          {t("auctionCard.auctionEnded")}
        </div>
      )}

      <div className="absolute top-0 right-1 bg-secondary text-white px-3 py-1 rounded-full text-sm">
        {price === null ? "—" : formatPrice(price)}
      </div>
      <h2 className="sm:text-2xl  xl:text-3xl text-xl font-bold mt-3 mb-4">
        {(auction?.title ?? "").slice(0, 64)}
      </h2>
      <p className="text-gray-600 max-sm:text-sm  mb-6 max-w-md">
        {(auction?.description ?? "").slice(0, 106)}...
      </p>
      <Link
        to={`/auction/${auction?.id}`}
        className={`${
          isAuctionActive
            ? "bg-secondary hover:bg-secondary/90"
            : "bg-gray-600 hover:bg-gray-600/90"
        } text-white text-sm  px-6 py-3 rounded-full transition-colors`}
      >
        {isAuctionActive ? t("auctionDetail.auctionNow") : t("auctionDetail.showAuction")}
        {isAuctionActive ? (
          <ImHammer2 className="inline-block ml-1.5 rotate-90" />
        ) : (
          <FaEye className="inline-block ml-1.5 " />
        )}
      </Link>
      <div className="pt-12">
        {image ? (
          <img
            src={image}
            alt={auction?.title || t("auctionCard.auctionImage")}
            className="max-w-full rounded-2xl -m-4 float-end w-[260px] h-[210px] object-fill"
          />
        ) : null}
      </div>
    </div>
  );
};

export default AuctionCardHome;
