import { Router } from "express"
import {
  updateAccountDetails,
  updateUserAvatar,
  getUserProfile,
  getSuggestedUsers,
  searchUsers,
  getMyStats,
  deleteAccount,
} from "../controllers/user.controller.js"
import { verifyJWT }     from "../middleware/auth.middleware.js"
import { uploadSingle }  from "../middleware/multer.middleware.js"

const router = Router()

// ─────────────────────────────────────────
// PUBLIC ROUTES
// ─────────────────────────────────────────
router.get("/profile/:username", getUserProfile)
router.get("/search",            searchUsers)

// ─────────────────────────────────────────
// PROTECTED ROUTES — verifyJWT required
// ─────────────────────────────────────────
router.patch ("/update-account",  verifyJWT,                              updateAccountDetails)
router.patch ("/avatar",          verifyJWT, uploadSingle("avatar"),      updateUserAvatar)
router.get   ("/suggested",       verifyJWT,                              getSuggestedUsers)
router.get   ("/stats",           verifyJWT,                              getMyStats)
router.delete("/delete-account",  verifyJWT,                              deleteAccount)

export default router
