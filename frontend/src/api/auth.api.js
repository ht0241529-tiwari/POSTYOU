import api from "./axios.js"
import { AUTH_ROUTES } from "../constants/index.js"

// ─────────────────────────────────────────
// AUTH API — sab auth calls yahan
// ─────────────────────────────────────────

// FIX (Bug 1): "Content-Type" header manually MAT set karo FormData ke saath
// Browser khud sahi header + boundary set kar deta hai jab tum sirf
// FormData object pass karte ho — agar manually likhoge toh boundary miss
// ho jaata hai aur backend ko khali/corrupt body milta hai
export const registerApi = (formData) => {
  console.log("[registerApi] sending FormData with keys:", [...formData.keys()])
  return api.post(AUTH_ROUTES.REGISTER, formData)
  // ❌ headers: { "Content-Type": "multipart/form-data" }  ← ye line hata di
}

export const loginApi = (data) => {
  console.log("[loginApi] email being sent:", data.email)
  return api.post(AUTH_ROUTES.LOGIN, data)
}

export const logoutApi = () => {
  console.log("[logoutApi] logging out current user")
  return api.post(AUTH_ROUTES.LOGOUT)
}

export const getMeApi = () => {
  return api.get(AUTH_ROUTES.ME)
}

export const googleAuthApi = (code) => {
  console.log("[googleAuthApi] code received from Google:", code ? "present" : "MISSING")
  return api.post(AUTH_ROUTES.GOOGLE, { code })
}

export const forgotPasswordApi = (email) => {
  console.log("[forgotPasswordApi] sending reset link to:", email)
  return api.post(AUTH_ROUTES.FORGOT, { email })
}

export const resetPasswordApi = (token, data) => {
  if (!token) console.log("[resetPasswordApi] WARNING: token is missing/undefined")
  return api.post(AUTH_ROUTES.RESET(token), data)
}

export const changePasswordApi = (data) => {
  return api.post(AUTH_ROUTES.CHANGE_PASS, data)
}
