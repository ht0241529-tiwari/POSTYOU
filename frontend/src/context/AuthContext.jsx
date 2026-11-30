import { createContext, useState, useEffect, useCallback } from "react"
import api from "../api/axios.js"

// ─────────────────────────────────────────
// Context banao
// Ye ek "global box" hai jisme user data rakha hai
// Koi bhi component is box se data le sakta hai
// Bina prop drilling ke (parent → child → child → child)
// ─────────────────────────────────────────
export const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {

  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)
  // loading: true → app start hone pe check kar raha hai user logged in hai ya nahi
  // loading: false → check complete, ab UI show karo

  // ─────────────────────────────────────────
  // PAGE REFRESH PE CURRENT USER CHECK KARO
  // Jab bhi app load ho → backend se check karo
  // ki koi user already logged in hai ya nahi
  // (cookie se pata chalta hai — httpOnly cookie browser mein hoti hai)
  // ─────────────────────────────────────────
  // const fetchCurrentUser = useCallback(async () => {
  //   try {
  //     const res = await api.get("/auth/me")
  //     setUser(res.data.data)
  //   } catch {
  //     // 401 aaya → koi user nahi logged in → null set karo
  //     setUser(null)
  //   } finally {
  //     setLoading(false)
  //   }
  // }, [])

  // useEffect(() => {
  //   fetchCurrentUser()
  // }, [fetchCurrentUser])
  const fetchCurrentUser = useCallback(async () => {
  console.log("fetchCurrentUser started")

  try {
    const res = await api.get("/auth/me")

    console.log("/auth/me success")
    console.log("Response:", res.data)

    setUser(res.data.data)
  } catch (err) {
    console.log("/auth/me failed")
    console.log("Status:", err.response?.status)
    console.log("Response:", err.response?.data)

    // 401 aaya → koi user nahi logged in → null set karo
    setUser(null)
  } finally {
    console.log("loading false")
    setLoading(false)
  }
}, [])
 useEffect(() => {
    fetchCurrentUser()
  }, [fetchCurrentUser])
  // ─────────────────────────────────────────
  // AXIOS INTERCEPTOR SE LOGOUT EVENT SUNO
  // Jab axios interceptor refresh fail kare →
  // wo window event fire karta hai →
  // hum yahan sun ke logout kar dete hain
  // (circular import avoid karna tha isliye event use kiya)
  // ─────────────────────────────────────────
  useEffect(() => {
    const handleForceLogout = () => {
      setUser(null)
    }
    window.addEventListener("auth:logout", handleForceLogout)
    return () => window.removeEventListener("auth:logout", handleForceLogout)
    // cleanup: component unmount pe listener hata do
    // warna memory leak hoga
  }, [])

  // ─────────────────────────────────────────
  // REGISTER
  // FormData isliye use ki hai kyunki
  // avatar file bhi upload ho sakti hai
  // ─────────────────────────────────────────
  const register = async (formData) => {
    const res = await api.post("/auth/register", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    setUser(res.data.data)
    return res.data
  }

  // ─────────────────────────────────────────
  // LOGIN
  // ─────────────────────────────────────────
  const login = async ({ email, password }) => {
    const res = await api.post("/auth/login", { email, password })
    setUser(res.data.data.user)
    return res.data
  }

  // ─────────────────────────────────────────
  // GOOGLE LOGIN
  // Frontend Google se code lata hai
  // Us code ko backend ko deta hai
  // Backend Google se user info leta hai → token deta hai
  // ─────────────────────────────────────────
  const googleLogin = async (code) => {
    const res = await api.post("/auth/google", { code })
    setUser(res.data.data.user)
    return res.data
  }

  // ─────────────────────────────────────────
  // LOGOUT
  // ─────────────────────────────────────────
  const logout = async () => {
    try {
      await api.post("/auth/logout")
    } finally {
      setUser(null)    // chahe backend fail ho — frontend se logout karo
    }
  }

  // ─────────────────────────────────────────
  // UPDATE USER — profile update ke baad
  // UI mein latest user data dikhane ke liye
  // ─────────────────────────────────────────
  const updateUser = (updatedData) => {
    setUser((prev) => ({ ...prev, ...updatedData }))
  }

  // ye sab values/functions poori app mein available honge
  const value = {
    user,
    loading,
    register,
    login,
    googleLogin,
    logout,
    updateUser,
    isLoggedIn: !!user,   // user hai → true, null → false
  }
console.log("Auth State")
console.log("User:", user)
console.log("Loading:", loading)

  return (
    
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
