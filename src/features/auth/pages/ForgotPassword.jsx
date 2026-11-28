import { useFormik } from "formik";
import * as Yup from "yup";
import useAuthHook from "../hooks/useAuthHook";
import Navgit from "../components/Navgit";
import InputForm from "@/components/helpers/InputForm";
import ButtonForm from "@/components/helpers/ButtonForm";

// Forgot password for clients: POST /site/forgot-password.
// The backend always answers with the same generic message, so
// this page never reveals whether the email is registered.
function ForgotPassword() {
  const { handleForgotPassword, loading } = useAuthHook();

  const formik = useFormik({
    initialValues: { email: "" },
    validationSchema: Yup.object({
      email: Yup.string()
        .email("Invalid email address")
        .required("Email is Required"),
    }),
    onSubmit: async (values) => {
      await handleForgotPassword(values.email);
    },
  });

  return (
    <div className="h-[90vh]">
      <Navgit />
      <div className="max-w-3xl mx-auto flex items-center justify-center mt-2 mb-9">
        <div className="w-[90%] sm:w-[70%] rounded-lg border border-gray-200 shadow-2xl p-6">
          <h1 className="text-xl font-semibold text-center mb-2">
            Forgot Password
          </h1>
          <p className="text-gray-600 text-center text-sm mb-6">
            Enter your email and we will send you a password reset link.
          </p>
          <form
            className="flex flex-col justify-center items-center gap-3"
            onSubmit={formik.handleSubmit}
          >
            <InputForm
              labelName="Email"
              type="text"
              name="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              condition={formik.errors.email && formik.touched.email}
              placeholder="Enter your email"
              errorMessage={formik.errors.email}
            />
            <ButtonForm title="Send Reset Link" loading={loading} type="submit" />
          </form>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
