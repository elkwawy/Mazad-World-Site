import { Link } from "react-router-dom";
import useLocalization from "@/hooks/useLocalization";

// Shown on account pages when nobody is signed in.
const RequireLogin = ({ title }) => {
  const { t } = useLocalization();
  return (
    <div className="containerAK py-16 min-h-[60vh] text-center">
      <h1 className="text-3xl font-bold mb-4">{title}</h1>
      <p className="text-gray-600 mb-6">{t("account.pleaseSignIn")}</p>
    <Link
      to="/login"
      className="bg-secondary text-white px-6 py-2 rounded-full hover:bg-secondary/90"
    >
      {t("auth.signIn")}
    </Link>
    </div>
  );
};

export default RequireLogin;
