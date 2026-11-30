import { Router } from "express"
import {
  toggleFollow,
  getFollowers,
  getFollowing,
  checkIsFollowing,
} from "../controllers/follow.controller.js"
import { verifyJWT } from "../middleware/auth.middleware.js"

const router = Router()

// ─────────────────────────────────────────
// PUBLIC ROUTES
// profile page pe followers/following list sabko dikh sakti hai
// ─────────────────────────────────────────
router.get("/:userId/followers",  getFollowers)
router.get("/:userId/following",  getFollowing)

// ─────────────────────────────────────────
// PROTECTED ROUTES
// ─────────────────────────────────────────
router.post("/:userId",          verifyJWT, toggleFollow)       // follow/unfollow toggle
router.get ("/:userId/status",   verifyJWT, checkIsFollowing)   // follow button state check

export default router
