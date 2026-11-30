import { Link, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { useState } from "react"
import { useAuth } from "../hooks/useAuth.js"
import Input from "../components/ui/Input.jsx"
import Button from "../components/ui/Button.jsx"

// ─────────────────────────────────────────
// Login Page
// react-hook-form handles form state + validation
// useAuth().login() backend ko call karta hai
// ─────────────────────────────────────────
const Login = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState("")

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm()

  const onSubmit = async (data) => {
    setServerError("")
    try {
      await login(data)
      navigate("/home")
    } catch (err) {
      setServerError(err.response?.data?.message || "Login failed. Try again.")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <div className="w-full max-w-sm">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8">

          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-xs font-semibold">PY</span>
          </div>

          <h1 className="text-lg font-semibold text-center text-gray-900 dark:text-white">
            Sign in
          </h1>
          <p className="text-sm text-center text-gray-400 mb-6">
            Welcome back to PostYou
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

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                <Link to="/forgot-password" className="text-xs text-indigo-600 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <Input
                type="password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register("password", { required: "Password is required" })}
              />
            </div>

            <Button type="submit" loading={isSubmitting} className="w-full mt-1">
              Sign in
            </Button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-5">
            Don't have an account?{" "}
            <Link to="/register" className="text-indigo-600 font-medium hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
