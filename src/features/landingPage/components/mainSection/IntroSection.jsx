import useLocalization from "@/hooks/useLocalization";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FiPhone } from "react-icons/fi";

// The Hero section comes from GET v1/hero-section/show (managed
// from the admin dashboard): best auctions, navbar links and
// contact numbers. The Hero API carries no title/description, so
// the welcome copy stays the site's own text — but the featured
// auction and the contact numbers are real API data. The old
// generic social links (facebook.com, twitter.com, ...) pointed
// at the platforms' home pages, not the platform's pages, so they
// were removed rather than kept as fake contact data.
const IntroSection = () => {
  const { t } = useLocalization();
  const { hero } = useSelector((state) => state.hero);
  const contactNumbers = hero?.contact_numbers ?? [];
  const bestAuctionId = (hero?.best_auctions ?? [])[0];

  return (
    <div className="bg-gray-100 py-7 px-12 max-lg:px-7 max-sm:px-4 rounded-lg relative overflow-hidden text-center">
      <h2 className="text-[29px] font-bold text-primary mb-4">
        {t("hero.welcomeTitle")}
      </h2>
      <p className="text-gray-700 max-w-2xl mx-auto leading-relaxed">
        {t("about_us.heroDescription")}
      </p>

      {bestAuctionId ? (
        <div className="mt-5">
          <Link
            to={`/auction/${bestAuctionId}`}
            className="inline-block bg-secondary text-white px-6 py-2 rounded-full hover:bg-secondary/90 transition-colors"
          >
            {t("hero.viewFeatured")}
          </Link>
        </div>
      ) : null}

      {contactNumbers.length > 0 ? (
        <div className="mt-5 flex flex-wrap justify-center gap-4 text-gray-700">
          {contactNumbers.map((number) => (
            <span key={number} className="flex items-center gap-1.5">
              <FiPhone className="text-secondary" aria-hidden="true" />
              <a href={`tel:${number}`} className="hover:underline">
                {number}
              </a>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default IntroSection;
