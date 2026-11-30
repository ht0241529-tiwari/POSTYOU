import api from "./axios.js"
import { FOLLOW_ROUTES } from "../constants/index.js"

export const toggleFollowApi = (userId) => {
  if (!userId) console.log("[toggleFollowApi] WARNING: userId is missing/undefined")
  return api.post(FOLLOW_ROUTES.TOGGLE(userId))
}

export const getFollowersApi = (userId) => {
  return api.get(FOLLOW_ROUTES.FOLLOWERS(userId))
}

export const getFollowingApi = (userId) => {
  return api.get(FOLLOW_ROUTES.FOLLOWING(userId))
}

export const checkIsFollowingApi = (userId) => {
  return api.get(FOLLOW_ROUTES.STATUS(userId))
}
