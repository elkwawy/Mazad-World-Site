import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchWatchlist, removeFromWatchlist } from "./accountSlice";
import RequireLogin from "./RequireLogin";
import PageLoader from "@/components/PageLoader";
import useAuthHook from "@/features/auth/hooks/useAuthHook";
import AuctionCard from "@/features/auctions/components/AuctionCard";

const WatchlistPage = () => {
  const { isAuthenticated } = useAuthHook();
  const dispatch = useDispatch();
  const { watchlist, watchlistStatus } = useSelector((state) => state.account);

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchWatchlist());
  }, [dispatch, isAuthenticated]);

  if (!isAuthenticated) return <RequireLogin title="Watchlist" />;

  return (
    <div className="containerAK py-7 min-h-screen">
      <h1 className="text-4xl font-bold text-center mb-7">My Watchlist</h1>

      {watchlistStatus === "loading" || watchlistStatus === "idle" ? (
        <PageLoader text="Loading your watchlist…" />
      ) : (watchlist ?? []).length === 0 ? (
        <p className="text-center text-gray-500">
          Your watchlist is empty. Tap the heart on any auction to follow
          it here.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(watchlist ?? []).map((auction) => (
            <div key={auction.id} className="relative">
              <AuctionCard auction={auction} />
              <button
                onClick={() => dispatch(removeFromWatchlist(auction.id))}
                className="absolute top-3 right-14 bg-white shadow rounded-full px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
                aria-label={`Remove ${auction.title || "auction"} from watchlist`}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WatchlistPage;
