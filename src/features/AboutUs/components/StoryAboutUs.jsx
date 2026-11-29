import useLocalization from "@/hooks/useLocalization";

const StoryAboutUs = () => {
  const { t } = useLocalization();
  return (
    <div className="bg-white py-10">
      <div className="containerAK">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center">{t("about_us.ourStoryTitle")}</h2>
          <p className="text-gray-600 mb-6">
            {t("about_us.ourStoryDescription1")}
          </p>
          <p className="text-gray-600">
            {t("about_us.ourStoryDescription2")}
          </p>
        </div>
      </div>
    </div>
  );
};

export default StoryAboutUs;
