import { useSearchParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import useSellerAuth from "./useSellerAuth";
import Navgit from "@/features/auth/components/Navgit";
import InputForm from "@/components/helpers/InputForm";
import PasswordForm from "@/components/helpers/PasswordForm";
import ButtonForm from "@/components/helpers/ButtonForm";
import useLocalization from "@/hooks/useLocalization";

// Reset password for sellers: POST /seller/reset-password. The
// token is carried in a masked field, never shown in plain text.
function SellerResetPassword() {
  const { t } = useLocalization();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const emailParam = searchParams.get("email") || "";
  const { handleSellerResetPassword, loading } = useSellerAuth();

  const formik = useFormik({
    initialValues: {
      token,
      email: emailParam,
      password: "",
      password_confirmation: "",
    },
    validationSchema: Yup.object({
      token: Yup.string().required(t("validation.tokenRequired")),
      email: Yup.string()
        .email(t("validation.emailInvalid"))
        .required(t("validation.emailRequired")),
      password: Yup.string()
        .min(8, t("validation.passwordMin"))
        .required(t("validation.passwordRequired")),
      password_confirmation: Yup.string()
        .oneOf([Yup.ref("password"), null], t("validation.passwordsMustMatch"))
        .required(t("validation.confirmPasswordRequired")),
    }),
    onSubmit: async (values) => {
      await handleSellerResetPassword(values);
    },
  });

  return (
    <div className="h-[90vh]">
      <Navgit />
      <div className="max-w-3xl mx-auto flex items-center justify-center mt-2 mb-9">
        <div className="w-[90%] sm:w-[70%] rounded-lg border border-gray-200 shadow-2xl p-6">
          <h1 className="text-xl font-semibold text-center mb-2">
            {t("seller.resetTitle")}
          </h1>
          <form
            className="flex flex-col justify-center items-center gap-3"
            onSubmit={formik.handleSubmit}
          >
            <InputForm
              labelName={t("auth.resetToken")}
              type="password"
              name="token"
              value={formik.values.token}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              condition={formik.errors.token && formik.touched.token}
              placeholder={t("auth.resetTokenPlaceholder")}
              errorMessage={formik.errors.token}
            />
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
              labelName={t("auth.newPassword")}
              type="password"
              name="password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              condition={formik.errors.password && formik.touched.password}
              errorMessage={formik.errors.password}
              PasswordLight={formik.values.password.length}
            />
            <PasswordForm
              labelName={t("auth.confirmNewPassword")}
              type="password"
              name="password_confirmation"
              value={formik.values.password_confirmation}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              condition={
                formik.errors.password_confirmation &&
                formik.touched.password_confirmation
              }
              errorMessage={formik.errors.password_confirmation}
              PasswordLight={formik.values.password_confirmation.length}
            />
            <ButtonForm title={t("auth.resetPassword")} loading={loading} type="submit" />
          </form>
        </div>
      </div>
    </div>
  );
}

export default SellerResetPassword;
