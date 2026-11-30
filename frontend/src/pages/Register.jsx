import { Link, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { useState } from "react"
import { useAuth } from "../hooks/useAuth.js"
import Input from "../components/ui/Input.jsx"
import Button from "../components/ui/Button.jsx"

const Register = () => {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState("")
  const [avatarFile, setAvatarFile]   = useState(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm()

  const onSubmit = async (data) => {
    setServerError("")
    try {
      // FormData zaroori hai kyunki avatar file bhi bhej rahe hain
      const formData = new FormData()
      formData.append("fullName", data.fullName)
      formData.append("username", data.username)
      formData.append("email", data.email)
      formData.append("password", data.password)
      if (avatarFile) formData.append("avatar", avatarFile)

      await registerUser(formData)
      navigate("/home")
    } catch (err) {
      setServerError(err.response?.data?.message || "Registration failed. Try again.")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8">

          <h1 className="text-lg font-semibold text-center text-gray-900 dark:text-white">
            Create account
          </h1>
          <p className="text-sm text-center text-gray-400 mb-6">
            Join PostYou today
          </p>

          {serverError && (
            <div className="mb-4 p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <Input
              label="Full name"
              placeholder="Harsh Tiwari"
              error={errors.fullName?.message}
              {...register("fullName", { required: "Full name is required" })}
            />

            <Input
              label="Username"
              placeholder="harshtiwari"
              error={errors.username?.message}
              {...register("username", {
                required: "Username is required",
                minLength: { value: 3, message: "Minimum 3 characters" },
              })}
            />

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

            <Input
              label="Password"
              type="password"
              placeholder="Min 6 characters"
              error={errors.password?.message}
              {...register("password", {
                required: "Password is required",
                minLength: { value: 6, message: "Minimum 6 characters" },
              })}
            />

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
                Avatar (optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setAvatarFile(e.target.files[0])}
                className="w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-gray-100 dark:file:bg-gray-800 file:text-gray-700 dark:file:text-gray-300 file:text-xs"
              />
            </div>

            <Button type="submit" loading={isSubmitting} className="w-full mt-1">
              Create account
            </Button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-5">
            Already have an account?{" "}
            <Link to="/login" className="text-indigo-600 font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register
