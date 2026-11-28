import { Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import useSellerAuth from "./useSellerAuth";
import Navgit from "@/features/auth/components/Navgit";
import InputForm from "@/components/helpers/InputForm";
import PasswordForm from "@/components/helpers/PasswordForm";
import ButtonForm from "@/components/helpers/ButtonForm";

// Seller registration: POST /seller/register. The account is
// created as PENDING — an admin must approve it before the seller
// can create auctions.
function SellerRegister() {
  const { handleSellerRegister, loading } = useSellerAuth();

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      phone: "",
      business_name: "",
      password: "",
      password_confirmation: "",
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Name is required"),
      email: Yup.string()
        .email("Invalid email address")
        .required("Email is required"),
      phone: Yup.string(),
      business_name: Yup.string(),
      password: Yup.string()
        .min(8, "Must be at least 8 characters")
        .required("Password is required"),
      password_confirmation: Yup.string()
        .oneOf([Yup.ref("password"), null], "Passwords must match")
        .required("Confirm password is required"),
    }),
    onSubmit: async (values) => {
      await handleSellerRegister(values);
    },
  });

  return (
    <div className="min-h-[90vh]">
      <Navgit />
      <div className="max-w-3xl mx-auto flex items-center justify-center mt-2 mb-9">
        <div className="w-[90%] sm:w-[70%] rounded-lg border border-gray-200 shadow-2xl">
          <div className="flex items-center text-xl font-semibold">
            <Link
              to="/seller/login"
              className="w-[50%] h-[60px] flex items-center justify-center"
            >
              Seller Sign In
            </Link>
            <button className="w-[50%] h-[60px] border-b-4 border-secondary">
              Seller Sign Up
            </button>
          </div>

          <form
            className="flex flex-col justify-center items-center gap-3 p-4 mt-3"
            onSubmit={formik.handleSubmit}
          >
            <InputForm
              labelName="Name"
              type="text"
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              condition={formik.errors.name && formik.touched.name}
              placeholder="Your name"
              errorMessage={formik.errors.name}
            />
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
            <InputForm
              labelName="Phone"
              type="text"
              name="phone"
              value={formik.values.phone}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              condition={formik.errors.phone && formik.touched.phone}
              placeholder="Phone (optional)"
              errorMessage={formik.errors.phone}
            />
            <InputForm
              labelName="Business name"
              type="text"
              name="business_name"
              value={formik.values.business_name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              condition={
                formik.errors.business_name && formik.touched.business_name
              }
              placeholder="Business name (optional)"
              errorMessage={formik.errors.business_name}
            />
            <PasswordForm
              labelName="Password"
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
              labelName="Confirm Password"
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
            <ButtonForm title="Register as Seller" loading={loading} type="submit" />
            <p className="text-sm text-gray-500 text-center">
              Your account will be pending until an admin approves it.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default SellerRegister;
