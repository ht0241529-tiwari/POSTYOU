import api from "./axios.js"
import { USER_ROUTES } from "../constants/index.js"

export const getUserProfileApi = (username) => {
  if (!username) console.log("[getUserProfileApi] WARNING: username is missing/undefined")
  return api.get(USER_ROUTES.PROFILE(username))
}

export const updateAccountApi = (data) => {
  console.log("[updateAccountApi] updating fields:", Object.keys(data))
  return api.patch(USER_ROUTES.UPDATE, data)
}

// FIX (Bug 1): FormData ke saath manual Content-Type header hata diya
export const updateAvatarApi = (formData) => {
  console.log("[updateAvatarApi] sending FormData with keys:", [...formData.keys()])
  return api.patch(USER_ROUTES.AVATAR, formData)
}

export const getSuggestedUsersApi = () => {
  return api.get(USER_ROUTES.SUGGESTED)
}

export const getMyStatsApi = () => {
  return api.get(USER_ROUTES.STATS)
}

export const searchUsersApi = (q) => {
  return api.get(USER_ROUTES.SEARCH, { params: { q } })
}

export const deleteAccountApi = () => {
  console.log("[deleteAccountApi] deleting current user account — irreversible!")
  return api.delete(USER_ROUTES.DELETE)
}
