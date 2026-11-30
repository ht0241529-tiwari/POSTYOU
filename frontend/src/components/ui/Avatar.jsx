import { useState } from "react"

// ─────────────────────────────────────────
// Avatar — Base UI Component
// src: image URL (optional)
// name: user ka naam (initials ke liye)
// size: sm(24), md(32), lg(40), xl(56)
// ─────────────────────────────────────────
const sizes = {
  sm: "w-6 h-6 text-xs",
  md: "w-8 h-8 text-xs",
  lg: "w-10 h-10 text-sm",
  xl: "w-14 h-14 text-lg",
}

// FIX (Bug): agar name null/undefined dono aaye toh crash na ho
// default param sirf undefined pe kaam karta hai, null pe nahi
const getInitials = (name) => {
  const safeName = (name || "").trim()
  if (!safeName) return "?"

  return safeName
    .split(" ")
    .filter(Boolean)          // double space se empty string na aaye
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

const Avatar = ({ src, name, size = "md", className = "" }) => {
  // FIX: agar image URL broken ho (404, deleted cloudinary asset)
  // toh initials fallback pe switch karo, broken image icon na dikhe
  const [imgError, setImgError] = useState(false)

  const showImage = src && !imgError

  return showImage ? (
    <img
      src={src}
      alt={name || "User avatar"}
      className={`rounded-full object-cover flex-shrink-0 ${sizes[size]} ${className}`}
      onError={() => {
        console.log("[Avatar] image failed to load, falling back to initials:", src)
        setImgError(true)
      }}
    />
  ) : (
    <div
      className={`
        rounded-full flex-shrink-0 flex items-center justify-center
        font-medium bg-indigo-100 text-indigo-700
        dark:bg-indigo-900 dark:text-indigo-300
        ${sizes[size]} ${className}
      `}
    >
      {getInitials(name)}
    </div>
  )
}

export default Avatar
