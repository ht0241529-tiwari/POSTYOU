import api from "./axios.js"
import { SEARCH_ROUTES } from "../constants/index.js"

export const globalSearchApi = (q) => {
  if (!q?.trim()) console.log("[globalSearchApi] WARNING: empty search query")
  return api.get(SEARCH_ROUTES.GLOBAL, { params: { q } })
}

export const searchPostsApi = (q, page = 1) => {
  return api.get(SEARCH_ROUTES.POSTS, { params: { q, page } })
}

export const searchVideosApi = (q, page = 1) => {
  return api.get(SEARCH_ROUTES.VIDEOS, { params: { q, page } })
}
