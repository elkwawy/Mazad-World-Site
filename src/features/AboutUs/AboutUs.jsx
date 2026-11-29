import useLocalization from "@/hooks/useLocalization";
import StatusAboutUs from "./components/StatusAboutUs";
import StoryAboutUs from "./components/StoryAboutUs";
import FeaturesAboutUs from "./components/FeaturesAboutUs";

export default function AboutUs() {
  const { t } = useLocalization();
  return (
    <div className="bg-gray-50 shadow-md">
      {/* About Mazad World */}
      <div className="bg-white text-black mt-10 pb-10">
        <div className="containerAK text-center">
          <h1 className="text-4xl font-bold mb-4">{t("about_us.heroTitle")}</h1>
          <p className="max-w-2xl mx-auto text-lg text-gray-500">
            {t("about_us.heroDescription")}
          </p>
        </div>
      </div>

      <StatusAboutUs />

      <StoryAboutUs />

      <FeaturesAboutUs />
    </div>
  );
}
