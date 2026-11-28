import { useLocation } from "react-router-dom";

// Thin nprogress-style bar that plays on every route change.
// It remounts (key = pathname) when the route changes, so the
// animation replays for each navigation and then fades out —
// the top of the page is never bare white while the new route's
// data is still loading. No new dependency: pure CSS animation
// (see .route-progress-bar in index.css).
const RouteProgress = () => {
  const { pathname } = useLocation();
  return (
    <div
      key={pathname}
      aria-hidden="true"
      className="route-progress-bar fixed top-0 left-0 h-[3px] bg-sec-color z-50 pointer-events-none"
    />
  );
};

export default RouteProgress;
