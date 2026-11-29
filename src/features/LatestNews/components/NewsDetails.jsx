import { useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchSingleNews } from "../latestNewsSlice";
import { formatDate } from "@/utils/formatters";
import useLocalization from "@/hooks/useLocalization";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

// News details are fetched from GET v1/LatestNews/show/{id} —
// the old version only worked when navigated to from the list
// (location.state) and crashed on a direct link or refresh.
// Titles/descriptions are rendered as-is (never passed through
// t() as translation keys), and a null date renders nothing
// instead of crashing on date.slice().
const NewsDetails = () => {
  const { t } = useLocalization();
  const { id } = useParams();
  const location = useLocation();
  const dispatch = useDispatch();
  const { singleNews, singleStatus, singleError } = useSelector(
    (state) => state.latestNews
  );

  useEffect(() => {
    dispatch(fetchSingleNews(id));
  }, [dispatch, id]);

  // Prefer the fresh API data; fall back to the list-passed item
  // while it loads so navigation from the list stays instant.
  const newsData = singleNews || location.state?.news || null;

  if (singleStatus === "loading" && !newsData) {
    return (
      <div className="container mx-auto px-4 py-10 min-h-screen">
        <Skeleton height={40} width="60%" className="mb-6" />
        <Skeleton height={300} className="mb-4" />
        <Skeleton height={20} count={3} />
      </div>
    );
  }

  if (singleStatus === "failed" && !newsData) {
    return (
      <div className="container mx-auto px-4 py-10 min-h-screen">
        <p className="text-center text-red-600">{singleError}</p>
      </div>
    );
  }

  if (!newsData) {
    return (
      <div className="container mx-auto px-4 py-10 min-h-screen">
        <p className="text-center text-gray-500">{t("misc.newsNotFound")}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 min-h-screen">
      <h1 className="text-4xl font-bold text-gray-900 mb-6">
        {newsData.title}
      </h1>

      {newsData.image ? (
        <div className="w-full h-full overflow-hidden rounded-lg shadow-md">
          <img
            src={newsData.image}
            alt={newsData.title || "News image"}
            className="w-full h-full object-cover"
          />
        </div>
      ) : null}

      <p className="text-gray-500 text-sm mt-4">
        {newsData.date ? `📅 ${formatDate(newsData.date)}` : ""}
      </p>

      <p className="text-lg text-gray-700 mt-4 leading-relaxed">
        {newsData.description}
      </p>

      <div className="mt-8">
        <button
          onClick={() => window.history.back()}
          className="px-6 py-2 bg-primary text-white rounded-md shadow-md hover:bg-secondary transition-all"
        >
          Back
        </button>
      </div>
    </div>
  );
};

export default NewsDetails;
