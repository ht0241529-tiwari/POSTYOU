import { Navigate } from "react-router-dom"
import { useAuth } from "../hooks/useAuth.js"

// ─────────────────────────────────────────
// ProtectedRoute
//
// KAAM:
// Agar user logged in nahi hai aur
// /home ya /profile jaisi protected page
// access karne ki koshish kare →
// automatically /login pe redirect kar do
// ─────────────────────────────────────────
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()

  // DEBUG: state track karne ke liye — agar page stuck lage
  // (spinner hamesha ghoomta rahe) toh console mein "loading: true"
  // hi dikhega hamesha, matlab AuthContext ka loading kabhi false
  // nahi ho raha — check fetchCurrentUser() finally block
  console.log("[ProtectedRoute]", { loading, user: user?.username || null })

  // App abhi check kar raha hai user logged in hai ya nahi
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // User nahi hai → login page pe bhejo
  if (!user) {
    console.log("[ProtectedRoute] no user found, redirecting to /login")
    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute
