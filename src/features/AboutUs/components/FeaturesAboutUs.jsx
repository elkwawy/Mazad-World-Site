import { FiAward, FiUsers, FiShoppingBag, FiTruck } from "react-icons/fi";
import useLocalization from "@/hooks/useLocalization";
const FeaturesAboutUs = () => {
  const { t } = useLocalization();
  return (
    <div className="containerAK px-4 py-10">
      <h2 className="text-3xl font-bold mb-12 text-center">{t("about_us.whyChooseUsTitle")}</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="text-center">
          <div className="bg-secondary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiAward className="text-2xl text-secondary" />
          </div>
          <h3 className="font-semibold mb-2">{t("about_us.qualityGuarantee")}</h3>
          <p className="text-gray-600">
            {t("about_us.qualityGuaranteeDescription")}
          </p>
        </div>
        <div className="text-center">
          <div className="bg-secondary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiUsers className="text-2xl text-secondary" />
          </div>
          <h3 className="font-semibold mb-2">{t("about_us.trustedCommunity")}</h3>
          <p className="text-gray-600">
            {t("about_us.trustedCommunityDescription")}
          </p>
        </div>
        <div className="text-center">
          <div className="bg-secondary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiShoppingBag className="text-2xl text-secondary" />
          </div>
          <h3 className="font-semibold mb-2">{t("about_us.secureTransactions")}</h3>
          <p className="text-gray-600">{t("about_us.secureTransactionsDescription")}</p>
        </div>
        <div className="text-center">
          <div className="bg-secondary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiTruck className="text-2xl text-secondary" />
          </div>
          <h3 className="font-semibold mb-2">{t("about_us.fastShipping")}</h3>
          <p className="text-gray-600">{t("about_us.fastShippingDescription")}</p>
        </div>
      </div>
    </div>
  );
};

export default FeaturesAboutUs;
