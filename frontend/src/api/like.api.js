import api from "./axios.js"
import { LIKE_ROUTES } from "../constants/index.js"

// targetType = "Post" ya "Video" — YE EXACT CASE MEIN HONA CHAHIYE
// backend Model enum ["Post", "Video"] check karta hai — "post"/"video"
// lowercase bhejoge toh 400 "targetType must be Post or Video" milega
export const toggleLikeApi = (targetId, targetType) => {
  if (!["Post", "Video"].includes(targetType)) {
    console.log(`[toggleLikeApi] WARNING: targetType "${targetType}" galat hai — "Post" ya "Video" hona chahiye (capital letter se)`)
  }
  return api.post(LIKE_ROUTES.TOGGLE, { targetId, targetType })
}

export const getLikedItemsApi = (targetType, page = 1) => {
  return api.get(LIKE_ROUTES.GET_LIKED, { params: { targetType, page } })
}

export const checkIsLikedApi = (targetId, targetType) => {
  return api.get(LIKE_ROUTES.STATUS, { params: { targetId, targetType } })
}
