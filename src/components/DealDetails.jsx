import AuctionDetails from "@/features/auctions/components/AuctionDetails";

// /deal/:id used to show a hard-coded fake villa (Bing images,
// fixed prices, a dead button). The route is kept, but it now
// renders the real auction details for the id in the URL —
// AuctionDetails reads the id from the path, which works for
// both /auction/:id and /deal/:id.
const DealDetails = () => {
  return <AuctionDetails />;
};

export default DealDetails;
