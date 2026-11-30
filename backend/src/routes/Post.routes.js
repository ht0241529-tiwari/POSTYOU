// import { Router } from "express"
// import {
//   createPost,
//   getGlobalFeed,
//   getFollowingFeed,
//   getPrivatePosts,
//   getPostById,
//   getUserPosts,
//   updatePost,
//   deletePost,
// } from "../controllers/post.controller.js"
// import { verifyJWT } from "../middleware/auth.middleware.js"
// import { uploadPostImage } from "../middleware/multer.middleware.js"
// import { isPostOwner } from "../middleware/privateRoom.middleware.js"
// import { uploadLimiter } from "../middleware/rateLimit.middleware.js"

// const router = Router()

// // ─────────────────────────────────────────
// // IMPORTANT: Specific routes hamesha UPAR
// // Dynamic routes (:postId wale) hamesha SABSE NEECHE
// // ─────────────────────────────────────────

// router.get("/global", getGlobalFeed)

// // PROTECTED — specific routes pehle
// router.post("/", verifyJWT, uploadLimiter, uploadPostImage, createPost)
// router.get("/feed", verifyJWT, getFollowingFeed)          // ← YE UPAR AA GAYA
// router.get("/private/all", verifyJWT, getPrivatePosts)     // ← YE BHI UPAR

// router.get("/user/:userId", getUserPosts)

// router.patch("/edit/:postId", verifyJWT, isPostOwner, uploadPostImage, updatePost)
// router.delete("/:postId", verifyJWT, isPostOwner, deletePost)

// // ← YE SABSE LAST — dynamic wala catch-all jaisa hai
// router.get("/:postId", getPostById)

// export default router
import { Router } from "express"
import {
  createPost,
  getGlobalFeed,
  getFollowingFeed,
  getPrivatePosts,
  getPostById,
  getUserPosts,
  updatePost,
  deletePost,
} from "../controllers/post.controller.js"
import { verifyJWT, optionalAuth } from "../middleware/auth.middleware.js"
import { uploadPostImage } from "../middleware/multer.middleware.js"
import { isPostOwner } from "../middleware/privateRoom.middleware.js"
import { uploadLimiter } from "../middleware/rateLimit.middleware.js"

const router = Router()

// PUBLIC ROUTES — fixed-word routes upar
router.get("/global", getGlobalFeed)
router.get("/user/:userId", getUserPosts)

// PROTECTED ROUTES
router.post("/", verifyJWT, uploadLimiter, uploadPostImage, createPost)
router.get("/feed", verifyJWT, getFollowingFeed)
router.get("/private/all", verifyJWT, getPrivatePosts)

router.patch("/edit/:postId", verifyJWT, isPostOwner, uploadPostImage, updatePost)
router.delete("/:postId", verifyJWT, isPostOwner, deletePost)

// SABSE LAST — optionalAuth taaki private post ka owner khud access kar sake
router.get("/:postId", optionalAuth, getPostById)

export default router