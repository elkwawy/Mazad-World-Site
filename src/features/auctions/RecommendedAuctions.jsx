import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchRecommendedAuctions } from "./auctionsSlice";
import AuctionCard from "./components/AuctionCard";
import SectionTitle from "@/components/ui/SectionTitle";
import useAuthHook from "@/features/auth/hooks/useAuthHook";
import useLocalization from "@/hooks/useLocalization";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

// "Recommended for you" — only for signed-in clients, from
// GET /site/recommended (based on their watchlist + bid history).
// Guests and clients without history see nothing here.
const RecommendedAuctions = () => {
  const { t } = useLocalization();
  const dispatch = useDispatch();
  const { isAuthenticated } = useAuthHook();
  const { recommendedAuctions, recommendedStatus } = useSelector(
    (state) => state.auctions
  );

  useEffect(() => {
    if (isAuthenticated && recommendedStatus === "idle") {
      dispatch(fetchRecommendedAuctions());
    }
  }, [dispatch, isAuthenticated, recommendedStatus]);

  if (!isAuthenticated) return null;
  if (recommendedStatus === "succeeded" && (recommendedAuctions ?? []).length === 0) {
    return null;
  }

  // While the recommendations load (idle: fetch not dispatched
  // yet; loading: in flight) show skeleton cards, never an empty
  // grid — the section used to render blank on home navigation.
  if (
    (recommendedStatus === "loading" || recommendedStatus === "idle") &&
    (recommendedAuctions ?? []).length === 0
  ) {
    return (
      <div className="containerAK">
        <SectionTitle title={t("misc.recommendedTitle")} to={"/auctions"} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mt-6">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="p-4 border rounded-lg shadow-md">
              <Skeleton height={200} className="mb-4" />
              <Skeleton height={20} width="80%" className="mb-2" />
              <Skeleton height={20} width="60%" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="containerAK">
      <SectionTitle title={t("misc.recommendedTitle")} to={"/auctions"} />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mt-6">
        {(recommendedAuctions ?? []).slice(0, 4).map((auction) => (
          <AuctionCard key={auction.id} auction={auction} />
        ))}
      </div>
    </div>
  );
};

export default RecommendedAuctions;
