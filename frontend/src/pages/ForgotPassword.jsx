import { Link } from "react-router-dom"
import { useForm } from "react-hook-form"
import { useState } from "react"
import Input from "../components/ui/Input.jsx"
import Button from "../components/ui/Button.jsx"
import { forgotPasswordApi } from "../api/auth.api.js"

// ─────────────────────────────────────────
// ForgotPassword Page
//
// FLOW:
// 1. User email daalta hai
// 2. Backend "reset link" wale email bhejta hai (agar email exist karta hai)
// 3. Backend HAMESHA success bolta hai (security reason — email exist
//    karta hai ya nahi, ye reveal nahi karte, brute force se bachne ke liye)
// 4. User apna inbox check karta hai, reset link click karta hai
//    → wo link /reset-password/:token pe le jaata hai
// ─────────────────────────────────────────
const ForgotPassword = () => {
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState("")

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm()

  const onSubmit = async (data) => {
    setServerError("")
    try {
      console.log("[ForgotPassword] sending reset request for:", data.email)
      await forgotPasswordApi(data.email)
      // backend hamesha 200 deta hai (security) — isliye seedha success state pe jao
      setSubmitted(true)
    } catch (err) {
      // ye tab hi aayega jab request khud fail ho (network/500)
      // "email not found" wala error yahan kabhi nahi aayega — backend design se
      console.log("[ForgotPassword] error:", err.response?.data)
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

          {submitted ? (
            // ─────────────────────────────────────────
            // SUCCESS STATE — email bhej diya
            // ─────────────────────────────────────────
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Check your email
              </h1>
              <p className="text-sm text-gray-400 mb-6">
                If an account exists with that email, we've sent a password reset link. It expires in 15 minutes.
              </p>
              <Link to="/login" className="text-sm text-indigo-600 font-medium hover:underline">
                Back to sign in
              </Link>
            </div>
          ) : (
            // ─────────────────────────────────────────
            // FORM STATE
            // ─────────────────────────────────────────
            <>
              <h1 className="text-lg font-semibold text-center text-gray-900 dark:text-white">
                Forgot password?
              </h1>
              <p className="text-sm text-center text-gray-400 mb-6">
                Enter your email and we'll send you a reset link
              </p>

              {serverError && (
                <div className="mb-4 p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@email.com"
                  error={errors.email?.message}
                  {...register("email", {
                    required: "Email is required",
                    pattern: { value: /^\S+@\S+$/i, message: "Enter a valid email" },
                  })}
                />

                <Button type="submit" loading={isSubmitting} className="w-full mt-1">
                  Send reset link
                </Button>
              </form>

              <p className="text-center text-xs text-gray-400 mt-5">
                Remember your password?{" "}
                <Link to="/login" className="text-indigo-600 font-medium hover:underline">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
