// ─────────────────────────────────────────
// API ROUTES — ek jagah sab routes
//
// FAIDA:
// Agar backend /posts/global → /posts/all change kare
// Sirf yahan ek jagah change karo
// Saari api files automatically updated
// ─────────────────────────────────────────

export const AUTH_ROUTES = {
  REGISTER:       "/auth/register",
  LOGIN:          "/auth/login",
  LOGOUT:         "/auth/logout",
  REFRESH:        "/auth/refresh-token",
  ME:             "/auth/me",
  GOOGLE:         "/auth/google",
  FORGOT:         "/auth/forgot-password",
  RESET:          (token) => `/auth/reset-password/${token}`,
  CHANGE_PASS:    "/auth/change-password",
}

export const USER_ROUTES = {
  PROFILE:        (username) => `/users/profile/${username}`,
  UPDATE:         "/users/update-account",
  AVATAR:         "/users/avatar",
  SUGGESTED:      "/users/suggested",
  STATS:          "/users/stats",
  SEARCH:         "/users/search",
  DELETE:         "/users/delete-account",
}

export const POST_ROUTES = {
  CREATE:         "/posts",
  GLOBAL:         "/posts/global",
  FEED:           "/posts/feed",
  PRIVATE:        "/posts/private/all",
  BY_ID:          (id) => `/posts/${id}`,
  BY_USER:        (userId) => `/posts/user/${userId}`,
  UPDATE:         (id) => `/posts/edit/${id}`,
  DELETE:         (id) => `/posts/${id}`,
}

export const VIDEO_ROUTES = {
  UPLOAD:         "/videos",
  GLOBAL:         "/videos/global",
  FEED:           "/videos/feed",
  PRIVATE:        "/videos/private/all",
  BY_ID:          (id) => `/videos/${id}`,
  BY_USER:        (userId) => `/videos/user/${userId}`,
  VIEW:           (id) => `/videos/${id}/view`,
  UPDATE:         (id) => `/videos/${id}`,
  DELETE:         (id) => `/videos/${id}`,
}

export const FOLLOW_ROUTES = {
  TOGGLE:         (userId) => `/follows/${userId}`,
  FOLLOWERS:      (userId) => `/follows/${userId}/followers`,
  FOLLOWING:      (userId) => `/follows/${userId}/following`,
  STATUS:         (userId) => `/follows/${userId}/status`,
}

export const LIKE_ROUTES = {
  TOGGLE:         "/likes",
  GET_LIKED:      "/likes",
  STATUS:         "/likes/status",
}

export const COMMENT_ROUTES = {
  ADD_ON_POST:    (postId)  => `/comments/post/${postId}`,
  ADD_ON_VIDEO:   (videoId) => `/comments/video/${videoId}`,
  GET_POST:       (postId)  => `/comments/post/${postId}`,
  GET_VIDEO:      (videoId) => `/comments/video/${videoId}`,
  DELETE:         (id)      => `/comments/${id}`,
}

export const SAVE_ROUTES = {
  TOGGLE:         "/saves",
  GET_SAVED:      "/saves",
}

export const NOTIFICATION_ROUTES = {
  GET_ALL:        "/notifications",
  MARK_READ:      (id) => `/notifications/${id}/read`,
  MARK_ALL:       "/notifications/mark-all-read",
  DELETE:         (id) => `/notifications/${id}`,
}

export const SEARCH_ROUTES = {
  GLOBAL:         "/search",
  POSTS:          "/search/posts",
  VIDEOS:         "/search/videos",
}
