import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchMyOrders, confirmOrderPayment } from "./accountSlice";
import RequireLogin from "./RequireLogin";
import PageLoader from "@/components/PageLoader";
import useAuthHook from "@/features/auth/hooks/useAuthHook";
import useLocalization from "@/hooks/useLocalization";
import { formatPrice, formatDate } from "@/utils/formatters";

// My orders + manual payment confirmation. A winner has 24
// hours (payment_deadline) to confirm with a payment reference;
// an admin then verifies it and marks the order paid.
const MyOrdersPage = () => {
  const { t } = useLocalization();
  const { isAuthenticated } = useAuthHook();
  // Backend order statuses mapped to translated labels.
  const ORDER_STATUS_LABELS = {
    pending_payment: t("account.orderPendingPayment"),
    paid: t("account.orderPaid"),
    expired: t("account.orderExpired"),
    cancelled: t("account.orderCancelled"),
    completed: t("account.orderCompleted"),
  };
  const dispatch = useDispatch();
  const { myOrders, myOrdersStatus } = useSelector((state) => state.account);
  const [references, setReferences] = useState({});

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchMyOrders());
  }, [dispatch, isAuthenticated]);

  if (!isAuthenticated) return <RequireLogin title={t("account.myOrders")} />;

  const confirm = (order) => {
    const reference = (references[order.id] || "").trim();
    if (!reference) return;
    dispatch(confirmOrderPayment({ id: order.id, payment_reference: reference }));
  };

  return (
    <div className="containerAK py-7 min-h-screen">
      <h1 className="text-4xl font-bold text-center mb-7">{t("account.myOrders")}</h1>

      {myOrdersStatus === "loading" || myOrdersStatus === "idle" ? (
        <PageLoader text={t("account.loadingOrders")} />
      ) : (myOrders ?? []).length === 0 ? (
        <p className="text-center text-gray-500">
          {t("account.noOrdersYet")}
        </p>
      ) : (
        <ul className="space-y-4 max-w-3xl mx-auto">
          {(myOrders ?? []).map((order) => (
            <li key={order.id} className="bg-white border rounded-lg shadow p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Link
                    to={`/auction/${order.auction_id}`}
                    className="font-semibold hover:underline"
                  >
                    {order.auction?.title || t("account.auctionHash", { id: order.auction_id })}
                  </Link>
                  <p className="text-sm text-gray-600">
                    {t("account.total")} {formatPrice(order.amount)} · {t("account.statusLabel")}{" "}
                    <span className="font-medium">{ORDER_STATUS_LABELS[order.status] || order.status}</span>
                  </p>
                  <p className="text-sm text-gray-600">
                    {t("account.commission")} {formatPrice(order.commission_total)} (
                    {formatPrice(order.commission_buyer)} {t("account.buyer")} /{" "}
                    {formatPrice(order.commission_seller)} {t("account.seller")})
                  </p>
                  {order.payment_deadline ? (
                    <p className="text-sm text-gray-600">
                      {t("account.paymentDeadline")} {formatDate(order.payment_deadline)}
                    </p>
                  ) : null}
                  {order.payment_reference ? (
                    <p className="text-sm text-gray-600">
                      {t("account.reference")} {order.payment_reference}
                      {order.proof_submitted ? ` (${t("account.submitted")})` : ""}
                    </p>
                  ) : null}
                </div>
                {order.status === "pending_payment" ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={references[order.id] || ""}
                      onChange={(e) =>
                        setReferences((p) => ({
                          ...p,
                          [order.id]: e.target.value,
                        }))
                      }
                      placeholder={t("account.paymentRefPlaceholder")}
                      aria-label={t("account.paymentRefPlaceholder")}
                      className="inputD w-48"
                    />
                    <button
                      onClick={() => confirm(order)}
                      disabled={!(references[order.id] || "").trim()}
                      className="bg-secondary text-white px-4 py-2 rounded-md hover:bg-secondary/90 disabled:opacity-50"
                    >
                      {t("account.confirmPayment")}
                    </button>
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MyOrdersPage;
