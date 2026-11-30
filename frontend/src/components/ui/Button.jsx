// ─────────────────────────────────────────
// Button — Base UI Component
// variant: primary, secondary, outline, danger, ghost
// size: sm, md, lg
// ─────────────────────────────────────────
const variants = {
  primary:   "bg-indigo-600 text-white hover:bg-indigo-700 border-transparent",
  secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200 border-transparent dark:bg-gray-800 dark:text-gray-200",
  outline:   "bg-transparent text-indigo-600 border-indigo-600 hover:bg-indigo-50",
  danger:    "bg-red-600 text-white hover:bg-red-700 border-transparent",
  ghost:     "bg-transparent text-gray-600 hover:bg-gray-100 border-transparent",
}
const sizes = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-2.5 text-base",
}

const Button = ({
  children,
  variant = "primary",
  size = "md",
  className = "",
  loading = false,
  disabled = false,
  type = "button",   // FIX: default "button" — HTML default is "submit",
                      // jo agar ye button kabhi galti se kisi <form> ke
                      // andar aa jaaye (jaise delete/like icon), toh galti
                      // se poora form submit ho sakta tha. Ab explicit
                      // "button" default hai — sirf jahan chaho type="submit" do
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-2 font-medium
        rounded-lg border transition-all duration-150
        active:scale-[0.97]
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      {...props}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </button>
  )
}

export default Button
