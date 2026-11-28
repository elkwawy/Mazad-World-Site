import { FiPhone } from "react-icons/fi";
import logo from "@/assets/logo2.png";
import useLocalization from "@/hooks/useLocalization";
import { useSelector } from "react-redux";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Link } from "react-router-dom";

// Contact data comes from the Hero API (contact_numbers) where
// available. The old hard-coded phone (+20 123 456 789), email
// (mazadWorld@info.com) and generic social links (facebook.com,
// twitter.com, ...) were fake, so they were removed — no business
// contact details are invented here.
function Footer() {
  const { t, dir } = useLocalization();

  const links = [
    { name: t("links.home"), to: "/" },
    { name: t("links.categories"), to: "/categories" },
    { name: t("links.auctions"), to: "/auctions" },
    { name: t("links.aboutUs"), to: "/aboutUs" },
    { name: t("links.contactUs"), to: "/contactUs" },
  ];

  const { categories, status } = useSelector((state) => state.categories);
  const { hero } = useSelector((state) => state.hero);
  const contactNumbers = hero?.contact_numbers ?? [];

  return (
    <footer className="bg-[#191c1f]">
      <div className="containerAK mx-auto px-4 py-12 text-gray-300">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Logo & Contact Info */}
          <div>
            <div className="inline-flex items-center justify-center gap-1">
              <img src={logo} alt="Mazad World logo" className="w-[40px]" />
              <h3 className="text-xl font-bold text-white -mb-2">
                {t("footer.title")}
              </h3>
            </div>
            <p className="text-sm mb-4">{t("footer.address")}</p>
            {contactNumbers.length > 0 ? (
              <div className="space-y-2">
                {contactNumbers.map((number) => (
                  <div key={number} className="flex items-center">
                    <FiPhone
                      className={`${dir === "rtl" ? "ml-2" : "mr-2"}`}
                    />
                    <a href={`tel:${number}`} className="hover:text-secondary">
                      {t("footer.phone")}: {number}
                    </a>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">
              {t("footer.quickLinks")}
            </h4>
            <ul className="space-y-2">
              {links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="hover:text-secondary text-gray-300"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Top Categories with Skeleton */}
          <div>
            <h4 className="text-white font-semibold mb-4">
              {t("footer.topCategory")}
            </h4>
            <ul className="space-y-2">
              {status === "loading" || status === "idle"
                ? Array.from({ length: 6 }).map((_, index) => (
                    <li key={index}>
                      <Skeleton width="80%" height={16} />
                    </li>
                  ))
                : (categories ?? []).slice(0, 5).map((category) => (
                    <li key={category.id}>
                      <Link
                        to={`/categories/${category.id}`}
                        className="hover:text-secondary text-gray-300"
                      >
                        {category.name}
                      </Link>
                    </li>
                  ))}
            </ul>
          </div>
        </div>

        {/* Footer Rights */}
        <div className="border-t border-gray-800 mt-12 pt-8 text-center">
          <p>{t("footer.rights")}</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
