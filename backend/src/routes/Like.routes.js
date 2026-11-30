import { Router } from "express"
import {
  toggleLike,
  getLikedItems,
  checkIsLiked,
} from "../controllers/like.controller.js"
import { verifyJWT } from "../middleware/auth.middleware.js"

const router = Router()

// ─────────────────────────────────────────────────────────
// ALL LIKE ROUTES PROTECTED
// ─────────────────────────────────────────────────────────
router.use(verifyJWT)   // gatekeeper — niche ke saare routes protected

// POST /api/v1/likes   body: { targetId, targetType }
router.post("/", toggleLike)

// GET /api/v1/likes?targetType=Post&page=1
router.get("/", getLikedItems)

// GET /api/v1/likes/status?targetId=...&targetType=Post
router.get("/status", checkIsLiked)

export default router
