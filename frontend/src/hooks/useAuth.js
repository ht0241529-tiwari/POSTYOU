import { useContext } from "react"
import { AuthContext } from "../context/AuthContext.jsx"

// ─────────────────────────────────────────
// useAuth — Custom Hook
//
// BINA IS HOOK KE:
// import { useContext } from "react"
// import { AuthContext } from "../context/AuthContext.jsx"
// const { user, login, logout } = useContext(AuthContext)
// → ye 3 lines har component mein likhni padti
//
// IS HOOK KE SAATH:
// import { useAuth } from "../hooks/useAuth.js"
// const { user, login, logout } = useAuth()
// → sirf ek line — clean aur simple
//
// BONUS: agar AuthProvider ke bahar use karo
// to clear error milega "useAuth must be used within AuthProvider"
// ─────────────────────────────────────────
export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
    // ye error tab aata hai jab koi component
    // AuthProvider ke bahar useAuth call kare
    // debug mein bahut helpful hota hai
  }

  return context
}
