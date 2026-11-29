import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCategories } from "@/features/categories/categoriesSlice";
import { fetchAuctions } from "@/features/auctions/auctionsSlice";
import { fetchSellers } from "@/features/sellers/sellersSlice";
import Skeleton from "react-loading-skeleton";
import useLocalization from "@/hooks/useLocalization";

// The "Customers" card was removed with the customersSlice: the
// Customer entity was deleted on the backend (migration 000021)
// and GET v1/customers returns 404, so the count was always 0.
const StatusAboutUs = () => {
  const { t } = useLocalization();
  const dispatch = useDispatch();
  const { auctions, status: statusAuctions } = useSelector(
    (state) => state.auctions
  );
  const { sellers, status: statusSellers } = useSelector(
    (state) => state.sellers
  );
  const { categories, status: statusCategories } = useSelector(
    (state) => state.categories
  );

  useEffect(() => {
    if (statusAuctions === "idle") dispatch(fetchAuctions());
    if (statusSellers === "idle") dispatch(fetchSellers());
    if (statusCategories === "idle") dispatch(fetchCategories());
  }, [dispatch, statusAuctions, statusSellers, statusCategories]);

  const stats = [
    {
      label: t("links.auctions"),
      count: (auctions ?? []).length,
      status: statusAuctions,
    },
    {
      label: t("links.categories"),
      count: (categories ?? []).length,
      status: statusCategories,
    },
    {
      label: t("misc.sellers"),
      count: (sellers ?? []).length,
      status: statusSellers,
    },
  ];

  return (
    <div className="containerAK py-10">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
        {stats.map(({ label, count, status }) => (
          <div key={label} className="text-center">
            <div className="text-4xl font-bold text-secondary mb-2">
              {status === "loading" || status === "idle" ? (
                <Skeleton width={38} height={38} />
              ) : (
                count
              )}
            </div>
            <div className="text-gray-600">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StatusAboutUs;
