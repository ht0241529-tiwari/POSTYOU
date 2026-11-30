import api from "./axios.js"
import { VIDEO_ROUTES } from "../constants/index.js"

// FIX (Bug 1): FormData ke saath manual Content-Type header hata diya
// Video upload jaisi bhaari file ke liye ye galti aksar silent 400/500
// error deti hai backend pe — isliye ye sabse important fix hai
export const uploadVideoApi = (formData) => {
  console.log("[uploadVideoApi] sending FormData with keys:", [...formData.keys()])
  console.log("[uploadVideoApi] NOTE: video upload can take time, Cloudinary processing ho raha hoga")
  return api.post(VIDEO_ROUTES.UPLOAD, formData)
}

export const getGlobalVideosApi = (page = 1, limit = 10) => {
  return api.get(VIDEO_ROUTES.GLOBAL, { params: { page, limit } })
}

export const getFollowingVideosApi = (page = 1, limit = 10) => {
  return api.get(VIDEO_ROUTES.FEED, { params: { page, limit } })
}

export const getPrivateVideosApi = () => {
  return api.get(VIDEO_ROUTES.PRIVATE)
}

export const getVideoByIdApi = (id) => {
  if (!id) console.log("[getVideoByIdApi] WARNING: id is missing/undefined")
  return api.get(VIDEO_ROUTES.BY_ID(id))
}

export const getUserVideosApi = (userId) => {
  return api.get(VIDEO_ROUTES.BY_USER(userId))
}

export const incrementViewApi = (id) => {
  // ye baar baar call ho sakta hai (video.play() pe) — heavy logging avoid karo
  return api.patch(VIDEO_ROUTES.VIEW(id))
}

export const updateVideoApi = (id, formData) => {
  console.log("[updateVideoApi] updating video:", id)
  return api.patch(VIDEO_ROUTES.UPDATE(id), formData)
}

export const deleteVideoApi = (id) => {
  console.log("[deleteVideoApi] deleting video:", id)
  return api.delete(VIDEO_ROUTES.DELETE(id))
}
