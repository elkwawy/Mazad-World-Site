import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useFormik } from "formik";
import * as Yup from "yup";
import InputForm from "@/components/helpers/InputForm";
import { auctionNow } from "@/features/auctions/auctionsSlice";
import { formatPrice, effectivePrice } from "@/utils/formatters";

// The real bidding modal: one field (the amount) placed through
// POST v1/auctions/Bidding/{id}/place-bid. The old modal posted
// name/email/phone/payment details to POST v1/bids — a route that
// no longer exists — and opened a payment link / WhatsApp number.
// None of that exists in the new flow: payment happens only after
// winning, from the orders page.
const AuctionModal = ({ isOpen, onClose, id, auctionData }) => {
  const dispatch = useDispatch();
  const { bidStatus, bidError } = useSelector((state) => state.auctions);
  const [submitted, setSubmitted] = useState(false);

  const price = effectivePrice(auctionData);

  const formik = useFormik({
    initialValues: { bidValue: "" },
    validationSchema: Yup.object({
      bidValue: Yup.number()
        .typeError("Bid value must be a number")
        .positive("Bid must be a positive number")
        .required("Bid value is required")
        .test(
          "greater-than-current",
          "Bid must be greater than the current price",
          (value) => price === null || !value || Number(value) > Number(price)
        ),
    }),
    onSubmit: async (values, { resetForm }) => {
      setSubmitted(true);
      const result = await dispatch(
        auctionNow({ id, bid_amount: Number(values.bidValue) })
      );
      if (auctionNow.fulfilled.match(result)) {
        resetForm();
        onClose();
      }
    },
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-md p-6 rounded-md shadow-lg relative">
        <button
          onClick={onClose}
          aria-label="Close bidding dialog"
          className="absolute top-2 right-3 text-gray-500 hover:text-red-600 text-xl"
        >
          ×
        </button>

        <h2 className="text-xl font-bold text-gray-800 mb-1 text-center">
          Place a Bid
        </h2>
        <p className="text-center text-gray-600 text-sm mb-4">
          {auctionData?.title}
        </p>
        <p className="text-center text-gray-700 mb-4">
          Current price:{" "}
          <span className="font-bold text-green-600">
            {price === null ? "—" : formatPrice(price)}
          </span>
        </p>

        <form onSubmit={formik.handleSubmit} className="flex flex-col gap-3">
          <InputForm
            labelName="Bid Value"
            type="number"
            name="bidValue"
            value={formik.values.bidValue}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            condition={formik.touched.bidValue && formik.errors.bidValue}
            errorMessage={formik.errors.bidValue}
            placeholder={`More than ${price === null ? "the starting price" : formatPrice(price)}`}
          />

          {submitted && bidStatus === "failed" && bidError ? (
            <p className="text-sm text-red-600 bg-red-100 px-3 py-2 rounded">
              {bidError}
            </p>
          ) : null}

          <p className="text-xs text-gray-500">
            Your bid is binding. If you win, you will have 24 hours to
            confirm payment from your orders page.
          </p>

          <button
            type="submit"
            className="bg-primary text-white py-2 rounded-md hover:bg-secondary transition disabled:opacity-50"
            disabled={bidStatus === "loading"}
          >
            {bidStatus === "loading" ? "Placing bid..." : "Place Bid"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuctionModal;
