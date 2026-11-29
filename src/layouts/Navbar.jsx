import { useEffect, useState } from "react";
import LoginFlot from "@/features/auth/components/loginflot";
import { Link, useLocation } from "react-router-dom";
import { FiMenu, FiBell } from "react-icons/fi";
import useLocalization from "@/hooks/useLocalization";
import { BsFillTelephoneForwardFill } from "react-icons/bs";
import logo from "@/assets/logo.png";
import useAuthHook from "@/features/auth/hooks/useAuthHook";
import { useDispatch, useSelector } from "react-redux";
import { fetchNotifications } from "@/features/account/accountSlice";

const Navbar = () => {
  const location = useLocation();
  const { t, i18n } = useLocalization();
  const [isOpen, setIsOpen] = useState(false);

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  const toggleDrawer = () => {
    setIsOpen(!isOpen);
  };

  const category = [
    { name: t("links.home"), to: "/" },
    { name: t("links.categories"), to: "/categories" },
    { name: t("links.auctions"), to: "/auctions" },
    { name: t("links.aboutUs"), to: "/aboutUs" },
  ];

  const accountLinks = [
    { name: t("nav.myAccount"), to: "/account" },
    { name: t("nav.myBids"), to: "/my-bids" },
    { name: t("nav.myOrders"), to: "/my-orders" },
    { name: t("nav.watchlist"), to: "/watchlist" },
    { name: t("nav.notifications"), to: "/notifications" },
  ];

  const { handleLogout, handleLogoutAll, user, isAuthenticated } =
    useAuthHook();
  const [isOpenLogout, setIsOpenLogout] = useState(false);
  const dispatch = useDispatch();
  const { notifications } = useSelector((state) => state.account);
  const unreadCount = (notifications ?? []).filter((n) => !n.read_at).length;

  // Unread notification badge for signed-in clients.
  useEffect(() => {
    if (!isAuthenticated) return;
    dispatch(fetchNotifications());
    const interval = setInterval(() => dispatch(fetchNotifications()), 60000);
    return () => clearInterval(interval);
  }, [dispatch, isAuthenticated]);

  const initials = (user?.name || "?")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const userMenu = (
    <>
      <div
        onClick={() => setIsOpenLogout(!isOpenLogout)}
        className="flex items-center gap-3 cursor-pointer group"
      >
        <h3 className="text-white">{user?.name}</h3>
        <span
          className="w-10 h-10 rounded-full bg-sec-color text-white flex items-center justify-center font-bold cursor-pointer"
          aria-label={t("nav.profileOf", { name: user?.name || "User" })}
        >
          {initials}
        </span>
      </div>

      {isOpenLogout ? (
        <div className="bg-white text-black z-40 w-[220px] px-2 py-2 rounded-md absolute top-[71.8px] right-[6.5%] shadow-lg flex flex-col">
          {accountLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setIsOpenLogout(false)}
              className="px-3 py-2 rounded hover:bg-gray-100 text-sm"
            >
              {link.name}
            </Link>
          ))}
          <button
            onClick={() => {
              handleLogout();
              setIsOpenLogout(false);
            }}
            className="bg-sec-color text-white px-3.5 py-1.5 rounded-md mt-1"
          >
            {t("logout")}
          </button>
          <button
            onClick={() => {
              handleLogoutAll();
              setIsOpenLogout(false);
            }}
            className="text-gray-600 px-3.5 py-1.5 rounded-md mt-1 text-sm hover:bg-gray-100"
          >
            {t("nav.logoutAll")}
          </button>
        </div>
      ) : null}
    </>
  );

  return (
    <>
      <div className="bg-main-color h-[70px] flex justify-center items-center">
        <div className="flex justify-between items-center gap-6 max-sm:gap-3 containerAK">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="Mazad World logo" className="w-[38px] mb-1" />
            <h2 className="text-2xl font-bold text-white">{t("siteName")}</h2>
          </Link>

          <div className="flex justify-center text-white items-center gap-3">
            <select
              className="bg-transparent cursor-pointer"
              onChange={(e) => changeLanguage(e.target.value)}
              value={i18n.language}
              aria-label={t("nav.changeLanguage")}
            >
              <option className="bg-[#1B6392]" value="en">
                {t("languages.english")}
              </option>
              <option className="bg-[#1B6392]" value="ar">
                {t("languages.arabic")}
              </option>
              <option className="bg-[#1B6392]" value="de">
                {t("languages.german")}
              </option>
            </select>
            <div className="flex items-center gap-3 max-md:hidden relative">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/notifications"
                    className="relative"
                    aria-label={
                      unreadCount > 0
                        ? t("nav.notificationsUnread", { count: unreadCount })
                        : t("nav.notifications")
                    }
                  >
                    <FiBell className="w-6 h-6 text-white" />
                    {unreadCount > 0 ? (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    ) : null}
                  </Link>
                  {userMenu}
                </>
              ) : (
                <>
                  <Link
                    to="/seller/login"
                    className="text-white text-sm hover:underline whitespace-nowrap"
                  >
                    {t("nav.sellWithUs")}
                  </Link>
                  <LoginFlot />
                </>
              )}
            </div>
            <button
              className="md:hidden mb-1"
              onClick={toggleDrawer}
              aria-label={isOpen ? t("nav.closeMenu") : t("nav.openMenu")}
            >
              <FiMenu className="w-8 h-8 text-white" />
            </button>
          </div>
        </div>
      </div>

      <nav className=" shadow max-md:hidden">
        <div className="containerAK flex items-center justify-between py-2">
          <div className="flex items-center justify-between gap-8">
            {category.map((item, index) => (
              <Link
                key={index}
                to={item.to}
                className={`hover:text-secondary ${
                  location.pathname === item.to ? "text-secondary" : ""
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>

          <Link
            to="/contactUs"
            className="flex items-center text-primary font-medium hover:text-secondary transition-colors"
          >
            <BsFillTelephoneForwardFill className="mr-2" />
            <span
              className={`relative hover:underline ${
                location.pathname === "/contactUs" && "underline"
              } `}
            >
              {t("contactUs")}
            </span>
          </Link>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="flex flex-col gap-5 p-6 md:hidden bg-[#1B6392] shadow-lg border-t border-[#427ea6]">
          <div className="flex mt-4 items-center justify-center gap-4">
            {isAuthenticated ? (
              <div className="flex flex-col items-center gap-3">
                <div className="flex items-center gap-4">
                  <h3 className="text-white">{user?.name}</h3>
                  <span className="w-10 h-10 rounded-full bg-sec-color text-white flex items-center justify-center font-bold">
                    {initials}
                  </span>
                </div>
                {accountLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={toggleDrawer}
                    className="text-white text-sm hover:underline"
                  >
                    {link.name}
                  </Link>
                ))}
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpenLogout(false);
                  }}
                  className="bg-sec-color text-white px-3.5 py-1.5 rounded-md"
                >
                  {t("logout")}
                </button>
              </div>
            ) : (
              <LoginFlot />
            )}
          </div>

          <div className="flex flex-col gap-2">
            {category.map((item, index) => (
              <Link
                key={index}
                to={item.to}
                onClick={toggleDrawer}
                className={`flex items-center gap-3 text-sm w-full md:w-[200px] bg-[#2A88B9] hover:bg-[#3b95bf] h-[40px] rounded-md px-4 text-white transition-all duration-200 ${
                  location.pathname === item.to ? "bg-[#1B6392]" : ""
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>

          <Link
            to="/contactUs"
            onClick={toggleDrawer}
            className="flex items-center -mt-3 text-sm w-full md:w-[200px] h-[40px] bg-[#2A88B9] hover:bg-[#3b95bf] rounded-md px-4 text-white transition-all duration-200"
          >
            {t("contactUs")}
          </Link>
        </div>
      )}
    </>
  );
};

export default Navbar;
