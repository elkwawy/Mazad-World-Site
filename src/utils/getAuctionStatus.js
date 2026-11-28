import { useEffect, useState } from "react";

// Countdown / status for one auction. The backend `status` wins
// over the local clock: an auction the backend reports as ended /
// awaiting_payment / completed is ended even if its end_time has
// not passed locally (and vice versa for drafts/scheduled).
// The clock ticks once per second (the old code used a 0ms
// interval — a busy loop that re-rendered continuously).
export function useAuctionStatus(start_time, end_time, backendStatus) {
  const calculateTimeRemaining = () => {
    const now = Date.now();
    const endTime = new Date(end_time).getTime();
    return Number.isNaN(endTime) ? 0 : Math.max(endTime - now, 0);
  };

  const calculateTimeToStart = () => {
    const now = Date.now();
    const startTime = new Date(start_time).getTime();
    return Number.isNaN(startTime) ? 0 : Math.max(startTime - now, 0);
  };

  const isAuctionActiveNow = () => {
    if (backendStatus) {
      return backendStatus === "active";
    }
    const now = Date.now();
    const startTime = new Date(start_time).getTime();
    const endTime = new Date(end_time).getTime();
    return now >= startTime && now <= endTime;
  };

  const auctionEnded = () => {
    if (backendStatus) {
      return ["ended", "awaiting_payment", "completed"].includes(
        backendStatus
      );
    }
    const now = Date.now();
    const endTime = new Date(end_time).getTime();
    return now > endTime;
  };

  const [timeRemaining, setTimeRemaining] = useState(calculateTimeRemaining());
  const [timeToStart, setTimeToStart] = useState(calculateTimeToStart());
  const [isAuctionActive, setIsAuctionActive] = useState(isAuctionActiveNow());
  const [hasAuctionStarted, setHasAuctionStarted] = useState(
    () => Date.now() >= new Date(start_time).getTime()
  );
  const [isAuctionEnded, setIsAuctionEnded] = useState(auctionEnded());

  useEffect(() => {
    const tick = () => {
      setTimeRemaining(calculateTimeRemaining());
      setTimeToStart(calculateTimeToStart());
      setIsAuctionActive(isAuctionActiveNow());
      setHasAuctionStarted(Date.now() >= new Date(start_time).getTime());
      setIsAuctionEnded(auctionEnded());
    };
    tick();
    const interval = setInterval(tick, 1000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start_time, end_time, backendStatus]);

  const formatTime = (time) => {
    if (!time || time <= 0) return "00:00:00";
    const days = Math.floor(time / (1000 * 60 * 60 * 24));
    const hours = Math.floor((time % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((time % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((time % (1000 * 60)) / 1000);

    return `${days > 0 ? `${days}d ` : ""}${String(hours).padStart(
      2,
      "0"
    )}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  return {
    timeRemaining,
    timeToStart,
    isAuctionActive,
    hasAuctionStarted,
    isAuctionEnded,
    formatTime,
  };
}
