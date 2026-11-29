import { Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import useSellerAuth from "./useSellerAuth";
import Navgit from "@/features/auth/components/Navgit";
import InputForm from "@/components/helpers/InputForm";
import PasswordForm from "@/components/helpers/PasswordForm";
import ButtonForm from "@/components/helpers/ButtonForm";
import useLocalization from "@/hooks/useLocalization";

function SellerLogin() {
  const { t } = useLocalization();
  const { handleSellerLogin, loading } = useSellerAuth();

  const formik = useFormik({
    initialValues: { email: "", password: "" },
    validationSchema: Yup.object({
      email: Yup.string()
        .email(t("validation.emailInvalid"))
        .required(t("validation.emailRequired")),
      password: Yup.string()
        .min(8, t("validation.passwordMin"))
        .required(t("validation.passwordRequired")),
    }),
    onSubmit: async (values) => {
      await handleSellerLogin(values);
    },
  });

  return (
    <div className="h-[90vh]">
      <Navgit />
      <div className="max-w-3xl mx-auto flex items-center justify-center mt-2 mb-9">
        <div className="w-[90%] sm:w-[70%] rounded-lg border border-gray-200 shadow-2xl">
          <div className="flex items-center text-xl font-semibold">
            <button className="w-[50%] h-[60px] border-b-4 border-secondary">
              {t("seller.sellerSignIn")}
            </button>
            <Link
              to="/seller/register"
              className="w-[50%] h-[60px] flex items-center justify-center"
            >
              {t("seller.sellerSignUp")}
            </Link>
          </div>

          <form
            className="flex flex-col justify-center items-end gap-3 p-4 mt-3"
            onSubmit={formik.handleSubmit}
          >
            <InputForm
              labelName={t("auth.email")}
              type="text"
              name="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              condition={formik.errors.email && formik.touched.email}
              placeholder={t("auth.emailPlaceholder")}
              errorMessage={formik.errors.email}
            />
            <PasswordForm
              labelName={t("auth.password")}
              type="password"
              name="password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              condition={formik.errors.password && formik.touched.password}
              errorMessage={formik.errors.password}
              PasswordLight={formik.values.password.length}
            />
            <Link
              to="/seller/forgot-password"
              className="text-[#2DA5F3] font-medium -ml-3 text-sm max-md:ml-10"
            >
              {t("auth.forgotPassword")}
            </Link>
            <ButtonForm title={t("auth.signIn")} loading={loading} type="submit" />
          </form>
        </div>
      </div>
    </div>
  );
}

export default SellerLogin;
