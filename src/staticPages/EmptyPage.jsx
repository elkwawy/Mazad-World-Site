import { useNavigate } from "react-router-dom";
import { IoClose } from "react-icons/io5";
import useLocalization from "@/hooks/useLocalization";

// The `name` prop is the English section name ("Auctions" /
// "Categories") — it picks the translated title/text, and falls
// back to the raw name for anything unexpected.
const EmptyPage = ({ name }) => {
  const { t } = useLocalization();
  const navigate = useNavigate();
  const titleKey =
    name === "Auctions"
      ? "misc.noAuctionsTitle"
      : name === "Categories"
        ? "misc.noCategoriesTitle"
        : null;
  const textKey =
    name === "Auctions"
      ? "misc.noAuctionsText"
      : name === "Categories"
        ? "misc.noCategoriesText"
        : null;
  return (
    <div className="col-span-full flex flex-col items-center -mt-6 justify-center h-[89vh] text-gray-600">
      <IoClose className="w-20 h-20 text-gray-800" />

      <h2 className="text-2xl font-semibold mt-3">
        {titleKey ? t(titleKey) : `No ${name} Available`}
      </h2>

      <p className="text-md text-gray-500 mt-2">
        {textKey
          ? t(textKey)
          : `Sorry, there are no ${name.toLowerCase()} available at the moment. Please check back later.`}
      </p>

      <button
        onClick={() => navigate("/")}
        className="mt-5 px-6 py-3 bg-sec-color text-white font-medium rounded-lg shadow-md 
                 hover:ml-2 transition-all duration-300 ease-in-out"
      >
        {t("misc.backToHome")}
      </button>
    </div>
  );
};

export default EmptyPage;
