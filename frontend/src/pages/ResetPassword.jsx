import { Link, useNavigate, useParams } from "react-router-dom"
import { useForm, useWatch } from "react-hook-form"
import { useState } from "react"
import Input from "../components/ui/Input.jsx"
import Button from "../components/ui/Button.jsx"
import { resetPasswordApi } from "../api/auth.api.js"

// ─────────────────────────────────────────
// ResetPassword Page
//
// URL: /reset-password/:token
// token URL params se aata hai (email ke link se click hua)
//
// FLOW:
// 1. User naya password + confirm password bharta hai
// 2. resetPasswordApi(token, data) call hota hai
// 3. Backend token verify karta hai (hash match + expiry check)
// 4. Success → login page pe bhej do
// 5. Fail (token invalid/expired) → error dikhao, dobara forgot-password
//    bhejne ka option do
// ─────────────────────────────────────────
const ResetPassword = () => {
  const { token } = useParams()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState("")
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm()

  // password field ki live value chahiye confirmPassword validate karne ke liye
  const password = useWatch({ control, name: "password" })

  // DEBUG: agar token URL mein hi nahi mila (galat link click hua)
  if (!token) {
    console.log("[ResetPassword] WARNING: token missing from URL params")
  }

  const onSubmit = async (data) => {
    setServerError("")
    try {
      console.log("[ResetPassword] submitting reset with token:", token ? "present" : "MISSING")
      await resetPasswordApi(token, {
        password: data.password,
        confirmPassword: data.confirmPassword,
      })
      setSuccess(true)

      // 2 second baad login page pe bhej do
      setTimeout(() => navigate("/login"), 2000)
    } catch (err) {
      console.log("[ResetPassword] error:", err.response?.data)
      // backend expiry/invalid token pe yehi message deta hai:
      // "Reset link is invalid or has expired"
      setServerError(err.response?.data?.message || "Something went wrong. Try again.")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <div className="w-full max-w-sm">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8">

          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-xs font-semibold">PY</span>
          </div>

          {success ? (
            // ─────────────────────────────────────────
            // SUCCESS STATE
            // ─────────────────────────────────────────
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Password reset!
              </h1>
              <p className="text-sm text-gray-400">
                Redirecting you to sign in...
              </p>
            </div>
          ) : (
            // ─────────────────────────────────────────
            // FORM STATE
            // ─────────────────────────────────────────
            <>
              <h1 className="text-lg font-semibold text-center text-gray-900 dark:text-white">
                Reset password
              </h1>
              <p className="text-sm text-center text-gray-400 mb-6">
                Enter your new password below
              </p>

              {serverError && (
                <div className="mb-4 p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  {serverError}
                  {serverError.toLowerCase().includes("expired") && (
                    <>
                      {" "}
                      <Link to="/forgot-password" className="underline font-medium">
                        Request a new link
                      </Link>
                    </>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <Input
                  label="New password"
                  type="password"
                  placeholder="Min 6 characters"
                  error={errors.password?.message}
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 6, message: "Minimum 6 characters" },
                  })}
                />

                <Input
                  label="Confirm new password"
                  type="password"
                  placeholder="Re-enter your password"
                  error={errors.confirmPassword?.message}
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    validate: (value) =>
                      value === password || "Passwords do not match",
                  })}
                />

                <Button type="submit" loading={isSubmitting} className="w-full mt-1">
                  Reset password
                </Button>
              </form>

              <p className="text-center text-xs text-gray-400 mt-5">
                <Link to="/login" className="text-indigo-600 font-medium hover:underline">
                  Back to sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ResetPassword
