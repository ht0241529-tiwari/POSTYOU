import { Router } from "express"
import {
  addCommentToPost,
  addCommentToVideo,
  getPostComments,
  getVideoComments,
  deleteComment,
} from "../controllers/comment.controller.js"
import { verifyJWT } from "../middleware/auth.middleware.js"

const router = Router()

// ─────────────────────────────────────────
// PUBLIC ROUTES — comments read karna free
// ─────────────────────────────────────────
router.get("/post/:postId",    getPostComments)
router.get("/video/:videoId",  getVideoComments)

// ─────────────────────────────────────────
// PROTECTED ROUTES — comment karne ke liye login chahiye
// ─────────────────────────────────────────
router.post  ("/post/:postId",      verifyJWT, addCommentToPost)
router.post  ("/video/:videoId",    verifyJWT, addCommentToVideo)
router.delete("/:commentId",        verifyJWT, deleteComment)

export default router
