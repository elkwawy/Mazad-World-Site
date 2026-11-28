export const formatPrice = (price) => {
  const value = Number(price);
  if (Number.isNaN(value)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
};

// The price actually in force: the current price once bids exist,
// otherwise the starting price (current_price is null pre-bid).
export const effectivePrice = (auction) => {
  if (!auction) return null;
  const current = Number(auction.current_price);
  if (!Number.isNaN(current) && auction.current_price !== null) {
    return current;
  }
  const starting = Number(auction.starting_price);
  return Number.isNaN(starting) ? null : starting;
};

export const formatDate = (date) => {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

// Short date (YYYY-MM-DD) for compact displays; "" when null.
export const formatShortDate = (date) => {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
};
