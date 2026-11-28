import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import useAuthHook from "../hooks/useAuthHook";
import Navgit from "../components/Navgit";
import InputForm from "@/components/helpers/InputForm";
import ButtonForm from "@/components/helpers/ButtonForm";

// OTP verification after registration (POST /site/verify-otp),
// plus resend (POST /site/resend-otp) with a 60-second countdown
// — the backend enforces the same 60s cooldown server-side.
const RESEND_COOLDOWN = 60;

function VerifyOtp() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email") || "";
  const { handleVerifyOtp, handleResendOtp, loading } = useAuthHook();
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const formik = useFormik({
    initialValues: { otp: "" },
    validationSchema: Yup.object({
      otp: Yup.string()
        .matches(/^\d{6}$/, "The code is 6 digits")
        .required("Verification code is required"),
    }),
    onSubmit: async (values) => {
      await handleVerifyOtp({ email, otp: values.otp });
    },
  });

  const resend = async () => {
    if (!email || countdown > 0) return;
    const ok = await handleResendOtp(email);
    if (ok) setCountdown(RESEND_COOLDOWN);
  };

  return (
    <div className="h-[90vh]">
      <Navgit />
      <div className="max-w-3xl mx-auto flex items-center justify-center mt-2 mb-9">
        <div className="w-[90%] sm:w-[70%] rounded-lg border border-gray-200 shadow-2xl p-6">
          <h1 className="text-xl font-semibold text-center mb-2">
            Verify your account
          </h1>
          <p className="text-gray-600 text-center text-sm mb-6">
            We sent a 6-digit code to{" "}
            <span className="font-medium">{email || "your email"}</span>.
            Enter it below to activate your account.
          </p>
          <form
            className="flex flex-col justify-center items-center gap-3"
            onSubmit={formik.handleSubmit}
          >
            <InputForm
              labelName="Verification code"
              type="text"
              name="otp"
              value={formik.values.otp}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              condition={formik.errors.otp && formik.touched.otp}
              placeholder="123456"
              errorMessage={formik.errors.otp}
            />
            <ButtonForm title="Verify" loading={loading} type="submit" />
          </form>
          <div className="text-center mt-4">
            <button
              onClick={resend}
              disabled={countdown > 0 || !email}
              className="text-[#2DA5F3] font-medium text-sm disabled:text-gray-400"
            >
              {countdown > 0
                ? `Resend code in ${countdown}s`
                : "Resend code"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VerifyOtp;
