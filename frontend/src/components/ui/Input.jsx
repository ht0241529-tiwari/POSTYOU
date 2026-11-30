import { useId } from "react"

// ─────────────────────────────────────────
// Input — Base UI Component
// react-hook-form ke saath compatible hai
// {...register("fieldName")} directly pass karo
// ─────────────────────────────────────────
const Input = ({
  label,
  error,
  className = "",
  type = "text",
  id,
  ...props
}) => {
  // FIX (a11y): label aur input ko link karne ke liye id chahiye
  // agar id explicitly nahi diya, useId() se auto-generate karo
  // taaki label click karne pe input focus ho (accessibility + UX)
  const generatedId = useId()
  const inputId = id || generatedId

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        className={`
          w-full px-3 py-2 text-sm rounded-lg border
          bg-white dark:bg-gray-900
          text-gray-900 dark:text-gray-100
          border-gray-300 dark:border-gray-600
          focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
          placeholder:text-gray-400
          disabled:opacity-50 disabled:cursor-not-allowed
          transition-shadow duration-150
          ${error ? "border-red-500 focus:ring-red-500" : ""}
          ${className}
        `}
        aria-invalid={!!error}
        {...props}
      />
      {error && (
        <span className="text-xs text-red-500">{error}</span>
      )}
    </div>
  )
}

export default Input
