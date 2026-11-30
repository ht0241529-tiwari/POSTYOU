import api from "./axios.js"
import { SAVE_ROUTES } from "../constants/index.js"

// targetType = "Post" ya "Video" — same warning jaisa like.api.js mein
export const toggleSaveApi = (targetId, targetType) => {
  if (!["Post", "Video"].includes(targetType)) {
    console.log(`[toggleSaveApi] WARNING: targetType "${targetType}" galat hai — "Post" ya "Video" hona chahiye`)
  }
  return api.post(SAVE_ROUTES.TOGGLE, { targetId, targetType })
}

export const getSavedItemsApi = (targetType, page = 1) => {
  return api.get(SAVE_ROUTES.GET_SAVED, { params: { targetType, page } })
}
