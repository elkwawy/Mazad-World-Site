import { useFormik } from "formik";
import * as Yup from "yup";
import useSellerAuth from "./useSellerAuth";
import Navgit from "@/features/auth/components/Navgit";
import InputForm from "@/components/helpers/InputForm";
import ButtonForm from "@/components/helpers/ButtonForm";
import useLocalization from "@/hooks/useLocalization";

// Forgot password for sellers: POST /seller/forgot-password.
function SellerForgotPassword() {
  const { t } = useLocalization();
  const { handleSellerForgotPassword, loading } = useSellerAuth();

  const formik = useFormik({
    initialValues: { email: "" },
    validationSchema: Yup.object({
      email: Yup.string()
        .email(t("validation.emailInvalid"))
        .required(t("validation.emailRequired")),
    }),
    onSubmit: async (values) => {
      await handleSellerForgotPassword(values.email);
    },
  });

  return (
    <div className="h-[90vh]">
      <Navgit />
      <div className="max-w-3xl mx-auto flex items-center justify-center mt-2 mb-9">
        <div className="w-[90%] sm:w-[70%] rounded-lg border border-gray-200 shadow-2xl p-6">
          <h1 className="text-xl font-semibold text-center mb-2">
            {t("seller.forgotTitle")}
          </h1>
          <p className="text-gray-600 text-center text-sm mb-6">
            {t("auth.forgotPasswordHint")}
          </p>
          <form
            className="flex flex-col justify-center items-center gap-3"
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
            <ButtonForm title={t("auth.sendResetLink")} loading={loading} type="submit" />
          </form>
        </div>
      </div>
    </div>
  );
}

export default SellerForgotPassword;
