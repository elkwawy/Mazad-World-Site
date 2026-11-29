import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "./accountSlice";
import RequireLogin from "./RequireLogin";
import PageLoader from "@/components/PageLoader";
import useAuthHook from "@/features/auth/hooks/useAuthHook";
import useLocalization from "@/hooks/useLocalization";
import { formatPrice, formatDate } from "@/utils/formatters";

const NotificationsPage = () => {
  const { t } = useLocalization();
  const { isAuthenticated } = useAuthHook();
  const dispatch = useDispatch();
  const { notifications, notificationsStatus } = useSelector(
    (state) => state.account
  );

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchNotifications());
  }, [dispatch, isAuthenticated]);

  if (!isAuthenticated) return <RequireLogin title={t("account.notifications")} />;

  const unread = (notifications ?? []).filter((n) => !n.read_at).length;

  return (
    <div className="containerAK py-7 min-h-screen">
      <h1 className="text-4xl font-bold text-center mb-2">{t("account.notifications")}</h1>
      {notificationsStatus === "loading" ||
      notificationsStatus === "idle" ? null : (
        <p className="text-center text-gray-600 mb-6">
          {unread === 0
            ? t("account.allCaughtUp")
            : unread === 1
              ? t("account.unreadOne")
              : t("account.unreadMany", { count: unread })}
        </p>
      )}
      {unread > 0 ? (
        <div className="flex justify-center mb-6">
          <button
            onClick={() => dispatch(markAllNotificationsRead())}
            className="bg-secondary text-white px-5 py-2 rounded-full text-sm hover:bg-secondary/90"
          >
            {t("account.markAllRead")}
          </button>
        </div>
      ) : null}

      {notificationsStatus === "loading" ||
      notificationsStatus === "idle" ? (
        <PageLoader text={t("account.loadingNotifications")} />
      ) : (notifications ?? []).length === 0 ? (
        <p className="text-center text-gray-500">
          {t("account.noNotifications")}
        </p>
      ) : (
        <ul className="space-y-3 max-w-3xl mx-auto">
          {(notifications ?? []).map((n) => (
            <li
              key={n.id}
              className={`bg-white border rounded-lg shadow p-4 flex items-start justify-between gap-3 ${
                n.read_at ? "opacity-70" : ""
              }`}
            >
              <div>
                <p className="font-medium capitalize">
                  {n.type?.replace(/_/g, " ") || t("account.notificationFallback")}
                </p>
                <p className="text-sm text-gray-600">
                  {n.data?.auction_title
                    ? `${n.data.auction_title}`
                    : ""}
                  {n.data?.bid_amount
                    ? ` — ${t("account.notificationBid", { amount: formatPrice(n.data.bid_amount) })}`
                    : ""}
                  {n.data?.end_time
                    ? ` — ${t("account.notificationEnds", { date: formatDate(n.data.end_time) })}`
                    : ""}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {formatDate(n.created_at)}
                </p>
                {n.data?.auction_id ? (
                  <Link
                    to={`/auction/${n.data.auction_id}`}
                    className="text-sm text-secondary hover:underline"
                  >
                    {t("account.viewAuction")}
                  </Link>
                ) : null}
              </div>
              {!n.read_at ? (
                <button
                  onClick={() => dispatch(markNotificationRead(n.id))}
                  className="text-sm bg-secondary/10 text-secondary px-3 py-1 rounded-full hover:bg-secondary hover:text-white transition-colors whitespace-nowrap"
                >
                  {t("account.markAsRead")}
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default NotificationsPage;
