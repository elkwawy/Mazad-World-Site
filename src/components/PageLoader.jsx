import logo from "@/assets/logo.png";

// Branded full-page loader — the single loading state every
// data-loading page uses while its first fetch is pending, so a
// navigation never lands on a bare white page with just a
// "Loading..." line (or nothing at all). Logo + spinner + text on
// a light background, inside the normal header/footer shell.
const PageLoader = ({ text = "Loading…" }) => (
  <div
    role="status"
    aria-live="polite"
    className="min-h-[60vh] flex flex-col items-center justify-center gap-4 py-16 text-center"
  >
    <img src={logo} alt="Mazad World logo" className="w-14 h-14" />
    <span
      aria-hidden="true"
      className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-secondary animate-spin"
    />
    <p className="text-gray-600 font-medium">{text}</p>
  </div>
);

export default PageLoader;
