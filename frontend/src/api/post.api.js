import api from "./axios.js"
import { POST_ROUTES } from "../constants/index.js"

// FIX (Bug 1): FormData ke saath manual Content-Type header hata diya
export const createPostApi = (formData) => {
  console.log("[createPostApi] sending FormData with keys:", [...formData.keys()])
  return api.post(POST_ROUTES.CREATE, formData)
}

export const getGlobalFeedApi = (page = 1, limit = 10) => {
  return api.get(POST_ROUTES.GLOBAL, { params: { page, limit } })
}

export const getFollowingFeedApi = (page = 1, limit = 10) => {
  return api.get(POST_ROUTES.FEED, { params: { page, limit } })
}

export const getPrivatePostsApi = () => {
  return api.get(POST_ROUTES.PRIVATE)
}

export const getPostByIdApi = (id) => {
  if (!id) console.log("[getPostByIdApi] WARNING: id is missing/undefined")
  return api.get(POST_ROUTES.BY_ID(id))
}

export const getUserPostsApi = (userId) => {
  if (!userId) console.log("[getUserPostsApi] WARNING: userId is missing/undefined")
  return api.get(POST_ROUTES.BY_USER(userId))
}

export const updatePostApi = (id, formData) => {
  console.log("[updatePostApi] updating post:", id)
  return api.patch(POST_ROUTES.UPDATE(id), formData)
}

export const deletePostApi = (id) => {
  console.log("[deletePostApi] deleting post:", id)
  return api.delete(POST_ROUTES.DELETE(id))
}
