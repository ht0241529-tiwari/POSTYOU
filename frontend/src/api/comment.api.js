import api from "./axios.js"
import { COMMENT_ROUTES } from "../constants/index.js"

export const addCommentToPostApi = (postId, content) => {
  if (!content?.trim()) {
    throw new Error("Comment content is required")
  }
  return api.post(COMMENT_ROUTES.ADD_ON_POST(postId), { content: content.trim() })
}

export const addCommentToVideoApi = (videoId, content) => {
  if (!content?.trim()) {
    throw new Error("Comment content is required")
  }
  return api.post(COMMENT_ROUTES.ADD_ON_VIDEO(videoId), { content: content.trim() })
}

export const getPostCommentsApi = (postId, page = 1, limit = 20) => {
  return api.get(COMMENT_ROUTES.GET_POST(postId), { params: { page, limit } })
}

export const getVideoCommentsApi = (videoId, page = 1, limit = 20) => {
  return api.get(COMMENT_ROUTES.GET_VIDEO(videoId), { params: { page, limit } })
}

export const deleteCommentApi = (id) => {
  console.log("[deleteCommentApi] deleting comment:", id)
  return api.delete(COMMENT_ROUTES.DELETE(id))
}
