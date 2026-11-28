import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchMyOrders, confirmOrderPayment } from "./accountSlice";
import RequireLogin from "./RequireLogin";
import PageLoader from "@/components/PageLoader";
import useAuthHook from "@/features/auth/hooks/useAuthHook";
import { formatPrice, formatDate } from "@/utils/formatters";

// My orders + manual payment confirmation. A winner has 24
// hours (payment_deadline) to confirm with a payment reference;
// an admin then verifies it and marks the order paid.
const MyOrdersPage = () => {
  const { isAuthenticated } = useAuthHook();
  const dispatch = useDispatch();
  const { myOrders, myOrdersStatus } = useSelector((state) => state.account);
  const [references, setReferences] = useState({});

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchMyOrders());
  }, [dispatch, isAuthenticated]);

  if (!isAuthenticated) return <RequireLogin title="My Orders" />;

  const confirm = (order) => {
    const reference = (references[order.id] || "").trim();
    if (!reference) return;
    dispatch(confirmOrderPayment({ id: order.id, payment_reference: reference }));
  };

  return (
    <div className="containerAK py-7 min-h-screen">
      <h1 className="text-4xl font-bold text-center mb-7">My Orders</h1>

      {myOrdersStatus === "loading" || myOrdersStatus === "idle" ? (
        <PageLoader text="Loading your orders…" />
      ) : (myOrders ?? []).length === 0 ? (
        <p className="text-center text-gray-500">
          No orders yet. Orders appear here when you win an auction.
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
                    {order.auction?.title || `Auction #${order.auction_id}`}
                  </Link>
                  <p className="text-sm text-gray-600">
                    Total: {formatPrice(order.amount)} · Status:{" "}
                    <span className="font-medium">{order.status}</span>
                  </p>
                  <p className="text-sm text-gray-600">
                    Commission: {formatPrice(order.commission_total)} (
                    {formatPrice(order.commission_buyer)} buyer /{" "}
                    {formatPrice(order.commission_seller)} seller)
                  </p>
                  {order.payment_deadline ? (
                    <p className="text-sm text-gray-600">
                      Payment deadline: {formatDate(order.payment_deadline)}
                    </p>
                  ) : null}
                  {order.payment_reference ? (
                    <p className="text-sm text-gray-600">
                      Reference: {order.payment_reference}
                      {order.proof_submitted ? " (submitted)" : ""}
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
                      placeholder="Payment reference"
                      aria-label={`Payment reference for order ${order.id}`}
                      className="inputD w-48"
                    />
                    <button
                      onClick={() => confirm(order)}
                      disabled={!(references[order.id] || "").trim()}
                      className="bg-secondary text-white px-4 py-2 rounded-md hover:bg-secondary/90 disabled:opacity-50"
                    >
                      Confirm payment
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
